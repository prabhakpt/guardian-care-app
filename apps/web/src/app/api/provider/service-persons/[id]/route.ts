import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Fetch a single service person
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const providerId = req.headers.get('x-provider-id');

        if (!providerId) {
            return NextResponse.json(
                { error: 'Provider ID is required' },
                { status: 401 }
            );
        }

        const servicePerson = await prisma.servicePerson.findFirst({
            where: {
                id: params.id,
                provider_id: providerId,
            },
        });

        if (!servicePerson) {
            return NextResponse.json(
                { error: 'Service person not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ servicePerson });
    } catch (error) {
        console.error('Error fetching service person:', error);
        return NextResponse.json(
            { error: 'Failed to fetch service person' },
            { status: 500 }
        );
    }
}

// PUT - Update a service person
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const providerId = req.headers.get('x-provider-id');

        if (!providerId) {
            return NextResponse.json(
                { error: 'Provider ID is required' },
                { status: 401 }
            );
        }

        const body = await req.json();
        const {
            first_name,
            last_name,
            address,
            city,
            state,
            pincode,
            contact_number,
            aadhar_number,
            photo_url,
            is_active,
        } = body;

        // Validate Aadhar number format if provided
        if (aadhar_number && !/^\d{12}$/.test(aadhar_number)) {
            return NextResponse.json(
                { error: 'Aadhar number must be 12 digits' },
                { status: 400 }
            );
        }

        // Validate contact number format if provided
        if (contact_number && !/^\d{10}$/.test(contact_number)) {
            return NextResponse.json(
                { error: 'Contact number must be 10 digits' },
                { status: 400 }
            );
        }

        // Validate pincode format if provided
        if (pincode && !/^\d{6}$/.test(pincode)) {
            return NextResponse.json(
                { error: 'Pincode must be 6 digits' },
                { status: 400 }
            );
        }

        // Check if service person exists and belongs to this provider
        const existingPerson = await prisma.servicePerson.findFirst({
            where: {
                id: params.id,
                provider_id: providerId,
            },
        });

        if (!existingPerson) {
            return NextResponse.json(
                { error: 'Service person not found' },
                { status: 404 }
            );
        }

        const servicePerson = await prisma.servicePerson.update({
            where: { id: params.id },
            data: {
                ...(first_name && { first_name }),
                ...(last_name && { last_name }),
                ...(address && { address }),
                ...(city && { city }),
                ...(state && { state }),
                ...(pincode && { pincode }),
                ...(contact_number && { contact_number }),
                ...(aadhar_number && { aadhar_number }),
                ...(photo_url !== undefined && { photo_url }),
                ...(is_active !== undefined && { is_active }),
                ...(body.service_types && { service_types: body.service_types }),
            },
        });

        return NextResponse.json({
            message: 'Service person updated successfully',
            servicePerson,
        });
    } catch (error) {
        console.error('Error updating service person:', error);
        return NextResponse.json(
            { error: 'Failed to update service person' },
            { status: 500 }
        );
    }
}

// DELETE - Delete a service person
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const providerId = req.headers.get('x-provider-id');

        if (!providerId) {
            return NextResponse.json(
                { error: 'Provider ID is required' },
                { status: 401 }
            );
        }

        // Check if service person exists and belongs to this provider
        const existingPerson = await prisma.servicePerson.findFirst({
            where: {
                id: params.id,
                provider_id: providerId,
            },
        });

        if (!existingPerson) {
            return NextResponse.json(
                { error: 'Service person not found' },
                { status: 404 }
            );
        }

        await prisma.servicePerson.delete({
            where: { id: params.id },
        });

        return NextResponse.json({
            message: 'Service person deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting service person:', error);
        return NextResponse.json(
            { error: 'Failed to delete service person' },
            { status: 500 }
        );
    }
}
