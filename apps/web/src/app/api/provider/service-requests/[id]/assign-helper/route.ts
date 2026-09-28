import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';
import jwt from 'jsonwebtoken';

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const token = request.cookies.get('provider_token')?.value;
        if (!token) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
        const providerId = decoded.provider_id;

        const body = await request.json();
        const { helperId } = body;

        if (!helperId) {
            return NextResponse.json({ success: false, message: 'Helper ID is required' }, { status: 400 });
        }

        // Verify that the request belongs to this provider
        const serviceRequest = await prisma.serviceRequest.findUnique({
            where: { id: params.id },
        });

        if (!serviceRequest || serviceRequest.provider_id !== providerId) {
            return NextResponse.json({ success: false, message: 'Request not found or not authorized' }, { status: 404 });
        }

        // Verify helper belongs to provider
        const helper = await prisma.servicePerson.findUnique({
            where: { id: helperId }
        });

        if (!helper || helper.provider_id !== providerId) {
            return NextResponse.json({ success: false, message: 'Helper not found or invalid' }, { status: 400 });
        }

        // Update request
        const updatedRequest = await prisma.serviceRequest.update({
            where: { id: params.id },
            data: {
                assigned_helper_id: helperId,
                status: 'assigned' // Status 'assigned' implies Helper is Assigned.
            }
        });

        return NextResponse.json({ success: true, data: updatedRequest }, { status: 200 });
    } catch (error) {
        console.error('Assign helper error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
