import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';
import { getTokenFromHeader, verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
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

        const requests = await prisma.serviceRequest.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        address: true
                    }
                },
                service: true,
                assigned_helper: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        contact_number: true
                    }
                },
                provider: {
                    select: {
                        id: true,
                        company_name: true,
                        contact_numbers: true
                    }
                }
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        return NextResponse.json({ success: true, data: requests }, { status: 200 });
    } catch (error) {
        console.error('Admin service requests error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
