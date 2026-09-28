import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';

// Initialize Prisma client
const globalForPrisma = global as unknown as { prisma: PrismaClient };

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * GET /api/user/profile
 * Fetch current user profile
 * Query param: userId
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'User ID is required',
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        avatar_url: true,
        preferences: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'User not found',
        },
        { status: 404 }
      );
    }

    // Ensure preferences is an object if it was stored as a string
    if (user.preferences && typeof user.preferences === 'string') {
      try {
        user.preferences = JSON.parse(user.preferences);
      } catch (e) {
        // Keep as is if parsing fails
      }
    }

    return NextResponse.json(
      {
        success: true,
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch user profile',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/user/profile
 * Update user profile including addresses and location
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, email, name, phone, address, addresses, locationPoint, avatar_url } = body;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'User ID is required',
        },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: any = {};

    if (email) updateData.email = email.toLowerCase();
    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (avatar_url) updateData.avatar_url = avatar_url;

    // Store addresses and location in preferences JSON field
    if (addresses || locationPoint) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { preferences: true },
      });

      let currentPreferences: any = {};

      if (user?.preferences) {
        if (typeof user.preferences === 'string') {
          try {
            currentPreferences = JSON.parse(user.preferences);
          } catch (e) {
            currentPreferences = {};
          }
        } else {
          currentPreferences = user.preferences;
        }
      }

      if (addresses) {
        currentPreferences.addresses = addresses;
      }
      if (locationPoint) {
        currentPreferences.locationPoint = locationPoint;
      }

      updateData.preferences = currentPreferences;
    }

    // Update user in database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        avatar_url: true,
        preferences: true,
        updated_at: true,
      },
    });

    // Ensure updatedUser preferences is object for response
    if (updatedUser.preferences && typeof updatedUser.preferences === 'string') {
      try {
        updatedUser.preferences = JSON.parse(updatedUser.preferences);
      } catch (e) { }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update user profile',
      },
      { status: 500 }
    );
  }
}
