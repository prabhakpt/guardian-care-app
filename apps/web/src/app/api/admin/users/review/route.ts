import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import { sendUserApprovalEmail, sendUserRejectionEmail } from '@/lib/email/email-helpers';

const prisma = new PrismaClient();

interface ReviewUserRequest {
  userId: string;
  status: 'accept' | 'reject';
  reason?: string;
}

// POST: Accept or Reject user registration
export async function POST(request: NextRequest) {
  try {
    const body: ReviewUserRequest = await request.json();
    const { userId, status, reason } = body;

    // Validate input
    if (!userId || !status) {
      return NextResponse.json(
        { success: false, error: 'userId and status are required' },
        { status: 400 }
      );
    }

    if (!['accept', 'reject'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'status must be "accept" or "reject"' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Update user based on status
    let updateData: any;

    if (status === 'accept') {
      updateData = {
        is_active: true,
        accepted_at: new Date(),
        rejected_reason: null, // Clear any previous rejection reason
        updated_at: new Date(),
      };
    } else {
      updateData = {
        is_active: false,
        rejected_reason: reason || 'Rejected by administrator',
        updated_at: new Date(),
      };
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        is_active: true,
        created_at: true,
        rejected_reason: true,
        accepted_at: true,
      },
    });

    // Send notification email asynchronously
    try {
      if (status === 'accept') {
        const ninetyDaysFromNow = new Date();
        ninetyDaysFromNow.setDate(ninetyDaysFromNow.getDate() + 90);

        await sendUserApprovalEmail({
          name: updatedUser.name || 'User',
          email: updatedUser.email,
          approvalDate: new Date(),
          subscriptionEndDate: ninetyDaysFromNow,
        });
      } else {
        await sendUserRejectionEmail({
          name: updatedUser.name || 'User',
          email: updatedUser.email,
          rejectionDate: new Date(),
          reason: reason || 'Information provided was incomplete or did not meet our criteria.',
        });
      }
      console.log(`✅ Review email sent to ${updatedUser.email}`);
    } catch (emailError) {
      console.error('Failed to send review email:', emailError);
      // Don't fail the request if email fails
    }

    return NextResponse.json(
      {
        success: true,
        message: `User ${status === 'accept' ? 'approved' : 'rejected'} successfully`,
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error reviewing user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to review user' },
      { status: 500 }
    );
  }
}
