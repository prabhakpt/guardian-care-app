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
        const { helperId } = body;

        if (!helperId) {
            return NextResponse.json({ success: false, message: 'Helper ID is required' }, { status: 400 });
        }

        // Verify helper exists and is active
        const helper = await prisma.servicePerson.findUnique({ where: { id: helperId } });
        if (!helper || !helper.is_active) {
            return NextResponse.json({ success: false, message: 'Helper not found or inactive' }, { status: 400 });
        }

        // Update request
        const updatedRequest = await prisma.serviceRequest.update({
            where: { id: params.id },
            data: {
                assigned_helper_id: helperId,
                status: 'assigned'
            },
            include: {
                assigned_helper: true
            }
        });

        return NextResponse.json({ success: true, data: updatedRequest }, { status: 200 });
    } catch (error) {
        console.error('Assign helper error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
