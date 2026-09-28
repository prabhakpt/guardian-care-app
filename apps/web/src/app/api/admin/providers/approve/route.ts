import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';
import { sendProviderApprovalEmail } from '@/lib/email/email-helpers';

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
    const { provider_id } = body;

    if (!provider_id) {
      return NextResponse.json(
        { message: 'Provider ID is required' },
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
        is_active: true,
        approved_at: new Date()
      }
    });

    // Send approval email to provider
    try {
      await sendProviderApprovalEmail({
        companyName: updatedProvider.company_name,
        email: updatedProvider.email,
        approvalDate: new Date()
      });
      console.log(`✅ Provider approval email sent to ${updatedProvider.email}`);
    } catch (emailError) {
      console.error('Failed to send provider approval email:', emailError);
      // Non-critical failure
    }

    return NextResponse.json(
      {
        message: 'Provider approved successfully',
        provider: {
          id: updatedProvider.id,
          company_name: updatedProvider.company_name,
          email: updatedProvider.email,
          is_active: updatedProvider.is_active
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Provider approval error:', error);
    return NextResponse.json(
      { message: 'An error occurred during approval' },
      { status: 500 }
    );
  }
}
