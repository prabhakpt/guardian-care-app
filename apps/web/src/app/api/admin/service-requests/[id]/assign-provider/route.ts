import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import { getTokenFromHeader, verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = getTokenFromHeader(authHeader);
        if (!token) return NextResponse.json({ success: false, message: 'Authorization required' }, { status: 401 });

        let payload: any;
        try {
            payload = await verifyToken(token);
        } catch (err) {
            return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 });
        }

        // Verify admin role
        const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();
        const { providerId } = body;

        if (!providerId) {
            return NextResponse.json({ success: false, message: 'Provider ID is required' }, { status: 400 });
        }

        // Update service request
        const serviceRequest = await prisma.serviceRequest.update({
            where: { id: params.id },
            data: {
                provider_id: providerId,
                status: 'provider_accepted' // Or 'admin_approved' then 'provider_pending'? 
                // Let's set it to 'provider_accepted' as per user flow "confirm/approve" 
                // OR maybe 'assigned_to_provider' would be better?
                // The previous planned flow was: Requested -> Provider Notified -> Provider Accepts.
                // Here Admin selects Provider. This implies Admin allows Provider to proceed.
                // Let's stick to 'provider_accepted' or keep it 'approved' if generic.
                // Let's use 'admin_approved' if that status exists, or 'provider_accepted' implies provider is now responsible.
                // Let's check status enum/values from discussion.
                // 'provider_accepted' was used in the respond route.
                // If admin picks it, it's effectively accepted.
            }
        });

        // Also, we should probably clean up notifications?
        // If Admin manually assigns, pending notifications to OTHERS should be expired.
        // And notification to THIS provider should be marked... 'accepted'? or 'assigned_by_admin'?

        // Expire all pending notifications for this request
        await prisma.providerNotification.updateMany({
            where: {
                service_request_id: params.id,
                status: 'pending'
            },
            data: {
                status: 'expired'
            }
        });

        // Optionally create a notification for the chosen provider that they got assigned?
        // Or check if they had a notification and mark it accepted/assigned?
        // For simplicity, just handling the request update now.

        return NextResponse.json({ success: true, data: serviceRequest }, { status: 200 });
    } catch (error) {
        console.error('Assign provider error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
