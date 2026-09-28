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

        // Fetch active service persons
        const helpers = await prisma.servicePerson.findMany({
            where: {
                is_active: true
            },
            include: {
                provider: {
                    select: {
                        company_name: true
                    }
                }
            },
            orderBy: {
                first_name: 'asc'
            }
        });

        return NextResponse.json({ success: true, data: helpers }, { status: 200 });
    } catch (error) {
        console.error('Fetch helpers error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
