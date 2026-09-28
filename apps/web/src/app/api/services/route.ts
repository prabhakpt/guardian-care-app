import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';

export async function GET(request: NextRequest) {
  try {
    const services = await prisma.service.findMany({
      select: {
        id: true,
        title: true,
        short_description: true,
        category: true,
      },
      orderBy: {
        title: 'asc',
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: services,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch services' },
      { status: 500 }
    );
  }
}
