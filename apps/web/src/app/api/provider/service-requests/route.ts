import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';
import jwt from 'jsonwebtoken';

export async function GET(request: NextRequest) {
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

        const requests = await prisma.serviceRequest.findMany({
            where: {
                provider_id: providerId,
                // We want requests that are assigned to this provider.
                // Status could be 'provider_accepted' (set by Admin) or 'assigned' (set by Provider) or 'in_progress'.
                // We specifically want to show pending ones for assignment.
                // But let's fetch all for now or filter by status 'provider_accepted' (which means "ready for helper assignment").
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        address: true
                        // city, state, etc are not in User model yet
                    }
                },
                service: true,
                assigned_helper: true
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        return NextResponse.json({ success: true, data: requests }, { status: 200 });
    } catch (error) {
        console.error('Provider requests error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
