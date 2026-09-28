import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@golden-ages/db';
import { sendUserRegistrationEmail } from '@/lib/email/email-helpers';

// Initialize Prisma client (singleton pattern for optimal performance)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Validation helper
function validateRegistrationInput(body: any) {
  const errors: Record<string, string> = {};

  // Email validation
  if (!body.email) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    errors.email = 'Invalid email format';
  }

  // Password validation
  if (!body.password) {
    errors.password = 'Password is required';
  } else if (body.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (!/[A-Z]/.test(body.password)) {
    errors.password = 'Password must contain at least one uppercase letter';
  } else if (!/[0-9]/.test(body.password)) {
    errors.password = 'Password must contain at least one number';
  } else if (!/[!@#$%^&*]/.test(body.password)) {
    errors.password = 'Password must contain at least one special character (!@#$%^&*)';
  }

  // Password confirmation
  if (!body.password_confirm) {
    errors.password_confirm = 'Password confirmation is required';
  } else if (body.password !== body.password_confirm) {
    errors.password_confirm = 'Passwords do not match';
  }

  // Name validation
  if (!body.name || body.name.trim() === '') {
    errors.name = 'Name is required';
  } else if (body.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }

  // Phone validation (optional but if provided, should be valid)
  if (body.phone && !/^[0-9\s\-\+\(\)]{7,}$/.test(body.phone.replace(/\s/g, ''))) {
    errors.phone = 'Invalid phone number format';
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
    const validation = validateRegistrationInput(body);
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

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: 'User with this email already exists',
          errors: { email: 'Email is already registered' },
        },
        { status: 409 }
      );
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(body.password, saltRounds);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        password_hash,
        name: body.name.trim(),
        phone: body.phone || null,
        role: 'user', // Default role is user
        is_active: false, // New users start as inactive - require admin approval
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        created_at: true,
      },
    });

    // Send registration confirmation email
    try {
      await sendUserRegistrationEmail({
        name: user.name,
        email: user.email,
        createdAt: new Date(user.created_at),
      });

      console.log(`✅ Registration email sent to ${user.email}`);
    } catch (emailError) {
      // Log email error but don't fail registration
      console.error('Failed to send registration email:', emailError);
      // Registration still successful even if email fails
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Registration successful! Please check your email for next steps.',
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);

    // Handle specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint failed')) {
        return NextResponse.json(
          {
            success: false,
            message: 'User with this email already exists',
          },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Registration failed. Please try again later.',
      },
      { status: 500 }
    );
  }
}
