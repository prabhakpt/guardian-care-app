import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';

const prisma = new PrismaClient();

// GET: Fetch all users with filtering options
export async function GET(request: NextRequest) {
  try {
    // Get query parameters for filtering
    const searchParams = request.nextUrl.searchParams;
    const role = searchParams.get('role'); // 'user', 'admin', or null for all
    const status = searchParams.get('status'); // 'active', 'pending', 'rejected', or null for all
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build filter conditions
    interface WhereCondition {
      role?: string;
      is_active?: boolean;
      rejected_reason?: { not: null } | null;
    }

    const where: WhereCondition = {};

    if (role) {
      where.role = role;
    }

    if (status === 'active') {
      where.is_active = true;
    } else if (status === 'pending') {
      where.is_active = false;
      where.rejected_reason = null;
    } else if (status === 'rejected') {
      where.is_active = false;
      where.rejected_reason = { not: null };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch users
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          is_active: true,
          created_at: true,
          updated_at: true,
          rejected_reason: true,
          accepted_at: true,
          preferences: true,
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: users,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}
