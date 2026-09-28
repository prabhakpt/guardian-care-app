import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';
import { sendProviderRejectionEmail } from '@/lib/email/email-helpers';

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { provider_id, reason } = body;

    if (!provider_id || !reason) {
      return NextResponse.json(
        { message: 'Provider ID and reason are required' },
        { status: 400 }
      );
    }

    // Find the provider
    const provider = await prisma.serviceProvider.findUnique({
      where: { id: provider_id }
    });

    if (!provider) {
      return NextResponse.json(
        { message: 'Provider not found' },
        { status: 404 }
      );
    }

    // Update provider status
    const updatedProvider = await prisma.serviceProvider.update({
      where: { id: provider_id },
      data: {
        is_active: false,
        rejected_reason: reason
      }
    });

    // Send rejection email to provider
    try {
      await sendProviderRejectionEmail({
        companyName: updatedProvider.company_name,
        email: updatedProvider.email,
        rejectionDate: new Date(),
        reason: reason || 'Information provided was incomplete or did not meet our criteria.'
      });
      console.log(`✅ Provider rejection email sent to ${updatedProvider.email}`);
    } catch (emailError) {
      console.error('Failed to send provider rejection email:', emailError);
      // Non-critical
    }

    return NextResponse.json(
      {
        message: 'Provider rejected successfully',
        provider: {
          id: updatedProvider.id,
          company_name: updatedProvider.company_name,
          email: updatedProvider.email,
          is_active: updatedProvider.is_active,
          rejected_reason: updatedProvider.rejected_reason
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Provider rejection error:', error);
    return NextResponse.json(
      { message: 'An error occurred during rejection' },
      { status: 500 }
    );
  }
}
