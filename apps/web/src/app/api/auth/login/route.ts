import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@golden-ages/db';
import { signToken } from '@/lib/auth';

// Initialize Prisma client (singleton pattern for optimal performance)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Validation helper
function validateLoginInput(body: any) {
  const errors: Record<string, string> = {};

  // Email or Phone validation
  if (!body.email_or_phone) {
    errors.email_or_phone = 'Email or phone number is required';
  } else {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email_or_phone);
    const isPhone = /^[0-9\s\-\+\(\)]{7,}$/.test(body.email_or_phone.replace(/\s/g, ''));

    if (!isEmail && !isPhone) {
      errors.email_or_phone = 'Enter a valid email address or phone number';
    }
  }

  // Password validation
  if (!body.password) {
    errors.password = 'Password is required';
  } else if (body.password.length < 1) {
    errors.password = 'Password is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = validateLoginInput(body);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    // Determine if input is email or phone
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email_or_phone);

    // Find user by email or phone
    let user;
    if (isEmail) {
      user = await prisma.user.findUnique({
        where: { email: body.email_or_phone.toLowerCase() },
      });
    } else {
      user = await prisma.user.findFirst({
        where: { phone: body.email_or_phone },
      });
    }

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email/phone or password',
          errors: { email_or_phone: 'User not found' },
        },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: 'Account is inactive. Please contact support.',
          errors: { submit: 'Account is inactive' },
        },
        { status: 403 }
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(body.password, user.password_hash);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email/phone or password',
          errors: { password: 'Incorrect password' },
        },
        { status: 401 }
      );
    }

    // Generate JWT token (short lived) for API authorization
    const token = await signToken({ userId: user.id, email: user.email, role: user.role });

    console.log(`Login success for user ${user.email} id=${user.id}`)
    return NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          is_active: user.is_active,
        },
        token,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Login failed. Please try again later.',
      },
      { status: 500 }
    );
  }
}
