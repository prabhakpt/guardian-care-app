import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@golden-ages/db';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { success: false, message: 'Provider ID is required' },
                { status: 400 }
            );
        }

        const provider = await prisma.serviceProvider.findUnique({
            where: { id },
            select: {
                id: true,
                company_name: true,
                email: true,
                contact_numbers: true,
                address: true,
                is_active: true,
                services: {
                    include: {
                        service: true
                    }
                }
            },
        });

        if (!provider) {
            return NextResponse.json(
                { success: false, message: 'Provider not found' },
                { status: 404 }
            );
        }

        // Transform to match UI interface
        const providerData = {
            id: provider.id,
            company_name: provider.company_name,
            email: provider.email,
            phone: provider.contact_numbers && provider.contact_numbers.length > 0 ? provider.contact_numbers[0] : '',
            address: provider.address,
            description: '',
            is_verified: provider.is_active,
            service_types: provider.services?.map(s => s.service.title) || [],
            service_ids: provider.services?.map(s => s.service.id) || []
        };

        return NextResponse.json(
            { success: true, data: providerData },
            { status: 200 }
        );
    } catch (error) {
        console.error('Error fetching provider profile:', error);
        return NextResponse.json(
            { success: false, message: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, company_name, phone, address, description, service_types } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, message: 'Provider ID is required' },
                { status: 400 }
            );
        }

        if (!company_name) {
            return NextResponse.json(
                { success: false, message: 'Company name is required' },
                { status: 400 }
            );
        }

        // Transaction to update provider and services
        const result = await prisma.$transaction(async (tx) => {
            // Update provider details
            const updatedProvider = await tx.serviceProvider.update({
                where: { id },
                data: {
                    company_name,
                    contact_numbers: phone ? [phone] : [],
                    address,
                },
            });

            // Update services if provided
            if (service_types && Array.isArray(service_types)) {
                // Remove existing services
                await tx.providerService.deleteMany({
                    where: { provider_id: id }
                });

                // Add new services
                if (service_types.length > 0) {
                    await tx.providerService.createMany({
                        data: service_types.map((serviceId: string) => ({
                            provider_id: id,
                            service_id: serviceId
                        }))
                    });
                }
            }

            // Fetch updated data with services
            return await tx.serviceProvider.findUnique({
                where: { id },
                select: {
                    id: true,
                    company_name: true,
                    email: true,
                    contact_numbers: true,
                    address: true,
                    is_active: true,
                    services: {
                        include: {
                            service: true
                        }
                    }
                }
            });
        });

        if (!result) {
            throw new Error('Failed to retrieve updated provider');
        }

        const providerData = {
            id: result.id,
            company_name: result.company_name,
            email: result.email,
            phone: result.contact_numbers && result.contact_numbers.length > 0 ? result.contact_numbers[0] : '',
            address: result.address,
            description: description,
            is_verified: result.is_active,
            service_types: result.services?.map(s => s.service.title) || [],
            service_ids: result.services?.map(s => s.service.id) || []
        };

        return NextResponse.json(
            { success: true, message: 'Profile updated successfully', data: providerData },
            { status: 200 }
        );

    } catch (error) {
        console.error('Error updating provider profile:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to update profile' },
            { status: 500 }
        );
    }
}
