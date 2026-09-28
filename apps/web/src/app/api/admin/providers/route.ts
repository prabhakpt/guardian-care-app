import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get all pending providers (is_active = false and no rejected_reason)
    const pendingProviders = await prisma.serviceProvider.findMany({
      where: {
        is_active: false,
        rejected_reason: null
      },
      include: {
        services: {
          include: {
            service: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Get all active providers
    const activeProviders = await prisma.serviceProvider.findMany({
      where: {
        is_active: true
      },
      include: {
        services: {
          include: {
            service: true
          }
        }
      },
      orderBy: {
        approved_at: 'desc'
      }
    });

    // Get all rejected providers
    const rejectedProviders = await prisma.serviceProvider.findMany({
      where: {
        is_active: false,
        rejected_reason: {
          not: null
        }
      },
      include: {
        services: {
          include: {
            service: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return NextResponse.json(
      {
        pending: pendingProviders,
        active: activeProviders,
        rejected: rejectedProviders,
        stats: {
          total: pendingProviders.length + activeProviders.length + rejectedProviders.length,
          pending: pendingProviders.length,
          active: activeProviders.length,
          rejected: rejectedProviders.length
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching providers:', error);
    return NextResponse.json(
      { message: 'An error occurred while fetching providers' },
      { status: 500 }
    );
  }
}
