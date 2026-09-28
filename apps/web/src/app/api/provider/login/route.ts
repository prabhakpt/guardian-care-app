import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { identifier, password } = body; // identifier can be email or contact number

    if (!identifier || !password) {
      return NextResponse.json(
        { message: 'Email/contact and password are required' },
        { status: 400 }
      );
    }

    // Try to find provider by email first, then by contact number
    let provider = await prisma.serviceProvider.findUnique({
      where: { email: identifier }
    });

    if (!provider) {
      // Check if identifier is in contact numbers array
      const providers = await prisma.serviceProvider.findMany();
      const foundProvider = providers.find((p: any) => 
        p.contact_numbers.includes(identifier)
      );
      provider = foundProvider || null;
    }

    if (!provider) {
      return NextResponse.json(
        { message: 'Invalid email/contact or password' },
        { status: 401 }
      );
    }

    // Check password
    const passwordValid = await bcrypt.compare(password, provider.password_hash);
    if (!passwordValid) {
      return NextResponse.json(
        { message: 'Invalid email/contact or password' },
        { status: 401 }
      );
    }

    // Check if provider is approved (is_active)
    if (!provider.is_active) {
      return NextResponse.json(
        { 
          message: 'Your provider account is not yet approved. Please wait for admin verification.'
        },
        { status: 403 }
      );
    }

    // Create JWT token
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }
    const token = jwt.sign(
      {
        provider_id: provider.id,
        email: provider.email,
        type: 'provider'
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const response = NextResponse.json(
      {
        message: 'Login successful',
        provider: {
          id: provider.id,
          email: provider.email,
          company_name: provider.company_name,
        }
      },
      { status: 200 }
    );

    // Set authentication cookie
    response.cookies.set({
      name: 'provider_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 // 7 days
    });

    // Also set in localStorage via response for client-side
    response.cookies.set({
      name: 'provider_session',
      value: JSON.stringify({
        id: provider.id,
        email: provider.email,
        company_name: provider.company_name,
        token
      }),
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60
    });

    return response;
  } catch (error) {
    console.error('Provider login error:', error);
    return NextResponse.json(
      { message: 'An error occurred during login' },
      { status: 500 }
    );
  }
}
