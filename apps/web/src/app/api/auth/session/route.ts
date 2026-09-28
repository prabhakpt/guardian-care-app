import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import { verifyToken } from '@/lib/auth';

// Initialize Prisma client (singleton pattern for optimal performance)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Session validation endpoint
 * 
 * This endpoint validates the user's session by:
 * 1. Checking if the user ID from localStorage exists in the database
 * 2. Verifying the user is still active
 * 3. Returning the current user data
 * 
 * This prevents localStorage tampering and ensures each tab
 * gets the correct user data from the source of truth (database)
 */
export async function POST(request: NextRequest) {
  try {
    // Prefer Authorization header token; fall back to body with userId/email
    const authHeader = request.headers.get('authorization')
    let token = null
    if (authHeader) {
      token = authHeader.split(' ')[1]
    }

    let userId: string | undefined
    let email: string | undefined

    if (token) {
      try {
        const verified = await verifyToken(token) as any
        userId = verified.userId
        email = verified.email
      } catch (err: any) {
        console.error('Token verification failed in /api/auth/session:', err && err.stack ? err.stack : err)
        return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 })
      }
    } else {
      const body = await request.json();
      userId = body.userId
      email = body.email
      if (!userId || !email) {
        return NextResponse.json({ success: false, message: 'User ID and email are required' }, { status: 400 })
      }
    }

    // Fetch fresh user data from database
    // This is the source of truth, not the localStorage data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        is_active: true,
      },
    });

    // User not found or deleted
    if (!user) {
      console.error(`[Session API] User not found for ID: ${userId}`);
      return NextResponse.json(
        {
          success: false,
          message: 'User session is invalid. Please login again.',
        },
        { status: 401 }
      );
    }

    // User is inactive (rejected/deactivated)
    if (!user.is_active) {
      console.error(`[Session API] User is inactive. ID: ${userId}`);
      return NextResponse.json(
        {
          success: false,
          message: 'User account is no longer active.',
        },
        { status: 403 }
      );
    }

    // Email mismatch (potential security issue - localStorage was tampered with)
    if (!email || user.email.toLowerCase() !== email.toLowerCase()) {
      console.error(`[Session API] Email mismatch. Token: ${email}, DB: ${user.email}`);
      return NextResponse.json(
        {
          success: false,
          message: 'Session validation failed. Please login again.',
        },
        { status: 401 }
      );
    }

    // Return fresh user data from database
    return NextResponse.json(
      {
        success: true,
        message: 'Session is valid',
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Session validation error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Session validation failed',
      },
      { status: 500 }
    );
  }
}
