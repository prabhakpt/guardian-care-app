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

        // Get optional service type filter from query
        const { searchParams } = new URL(request.url);
        const serviceId = searchParams.get('serviceId');

        const whereClause: any = {
            is_active: true
        };

        if (serviceId) {
            // Filter providers who offer this service
            whereClause.services = {
                some: {
                    service_id: serviceId
                }
            };
        }

        // Fetch active service providers
        const providers = await prisma.serviceProvider.findMany({
            where: whereClause,
            select: {
                id: true,
                company_name: true,
                email: true,
                contact_numbers: true,
                address: true
            },
            orderBy: {
                company_name: 'asc'
            }
        });

        return NextResponse.json({ success: true, data: providers }, { status: 200 });
    } catch (error) {
        console.error('Fetch active providers error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
