import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import { getTokenFromHeader, verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

// PUT /api/provider-notifications/:id/respond
// Provider accepts or rejects a service request
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authHeader = request.headers.get('authorization');
        const token = getTokenFromHeader(authHeader);
        if (!token) {
            return NextResponse.json(
                { success: false, message: 'Authorization required' },
                { status: 401 }
            );
        }

        let payload: any;
        try {
            payload = await verifyToken(token);
        } catch (err) {
            return NextResponse.json(
                { success: false, message: 'Invalid token' },
                { status: 401 }
            );
        }

        // Get provider from token
        const provider = await prisma.serviceProvider.findUnique({
            where: { id: payload.providerId }
        });

        if (!provider) {
            return NextResponse.json(
                { success: false, message: 'Provider not found' },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { response } = body; // 'accepted' or 'rejected'

        if (!response || !['accepted', 'rejected'].includes(response)) {
            return NextResponse.json(
                { success: false, message: 'Invalid response. Must be "accepted" or "rejected"' },
                { status: 400 }
            );
        }

        // Get the notification
        const notification = await prisma.providerNotification.findUnique({
            where: { id: params.id },
            include: {
                service_request: true
            }
        });

        if (!notification) {
            return NextResponse.json(
                { success: false, message: 'Notification not found' },
                { status: 404 }
            );
        }

        // Verify this notification belongs to the authenticated provider
        if (notification.provider_id !== provider.id) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 403 }
            );
        }

        // Check if already responded
        if (notification.status !== 'pending') {
            return NextResponse.json(
                { success: false, message: 'Notification already responded to' },
                { status: 400 }
            );
        }

        // Update notification status
        const updatedNotification = await prisma.providerNotification.update({
            where: { id: params.id },
            data: {
                status: response,
                responded_at: new Date()
            }
        });

        // If accepted, update service request status
        if (response === 'accepted') {
            await prisma.serviceRequest.update({
                where: { id: notification.service_request_id },
                data: {
                    status: 'provider_accepted'
                }
            });

            // Mark other pending notifications for this request as expired
            await prisma.providerNotification.updateMany({
                where: {
                    service_request_id: notification.service_request_id,
                    status: 'pending',
                    id: { not: params.id }
                },
                data: {
                    status: 'expired'
                }
            });
        }

        return NextResponse.json(
            {
                success: true,
                message: `Request ${response}`,
                data: updatedNotification
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Provider notification respond error:', error);
        return NextResponse.json(
            { success: false, message: 'Server error' },
            { status: 500 }
        );
    }
}
