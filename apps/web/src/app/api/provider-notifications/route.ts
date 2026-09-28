import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import { getTokenFromHeader, verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

// GET /api/provider-notifications
// Get all notifications for authenticated provider
export async function GET(request: NextRequest) {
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

        // Get query parameters for filtering
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        // Build where clause
        const where: any = {
            provider_id: provider.id
        };

        if (status && status !== 'all') {
            where.status = status;
        }

        // Fetch notifications
        const notifications = await prisma.providerNotification.findMany({
            where,
            include: {
                service_request: {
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
            { success: true, data: notifications },
            { status: 200 }
        );
    } catch (error) {
        console.error('Provider notifications GET error:', error);
        return NextResponse.json(
            { success: false, message: 'Server error' },
            { status: 500 }
        );
    }
}

// POST /api/provider-notifications
// Create notifications for all active providers (called when service request is created)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { serviceRequestId } = body;

        if (!serviceRequestId) {
            return NextResponse.json(
                { success: false, message: 'Service request ID is required' },
                { status: 400 }
            );
        }

        // Get service request details
        const serviceRequest = await prisma.serviceRequest.findUnique({
            where: { id: serviceRequestId },
            include: {
                user: true,
                service: true
            }
        });

        if (!serviceRequest) {
            return NextResponse.json(
                { success: false, message: 'Service request not found' },
                { status: 404 }
            );
        }

        // Get all active service providers
        const providers = await prisma.serviceProvider.findMany({
            where: {
                is_active: true
            }
        });

        if (providers.length === 0) {
            return NextResponse.json(
                { success: true, message: 'No active providers found', data: [] },
                { status: 200 }
            );
        }

        // Create notification for each provider
        const notifications = await Promise.all(
            providers.map(provider =>
                prisma.providerNotification.create({
                    data: {
                        provider_id: provider.id,
                        service_request_id: serviceRequest.id,
                        user_name: serviceRequest.user.name || 'Unknown User',
                        user_location: serviceRequest.user.address || 'Location not provided',
                        service_type: serviceRequest.service.title,
                        status: 'pending'
                    }
                })
            )
        );

        return NextResponse.json(
            {
                success: true,
                message: `Notifications sent to ${notifications.length} providers`,
                data: notifications
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Provider notifications POST error:', error);
        return NextResponse.json(
            { success: false, message: 'Server error' },
            { status: 500 }
        );
    }
}
