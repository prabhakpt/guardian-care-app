import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';

// Initialize Prisma client (singleton pattern for optimal performance)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Get user statistics for admin dashboard
 * Returns counts of total, active, pending, and rejected users
 */
export async function GET(request: NextRequest) {
  try {
    // Get total user count
    const total = await prisma.user.count();

    // Get active users count (is_active = true)
    const active = await prisma.user.count({
      where: {
        is_active: true,
      },
    });

    // Get pending users count (is_active = false AND no rejection reason)
    const pending = await prisma.user.count({
      where: {
        is_active: false,
        rejected_reason: null,
      },
    });

    // Get rejected users count (has rejection reason)
    const rejected = await prisma.user.count({
      where: {
        rejected_reason: {
          not: null,
        },
      },
    });

    return NextResponse.json(
      {
        total,
        active,
        pending,
        rejected,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching user stats:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch user statistics',
      },
      { status: 500 }
    );
  }
}
