import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Fetch all service persons for a provider
export async function GET(req: NextRequest) {
    try {
        const providerId = req.headers.get('x-provider-id');

        if (!providerId) {
            return NextResponse.json(
                { error: 'Provider ID is required' },
                { status: 401 }
            );
        }

        const servicePersons = await prisma.servicePerson.findMany({
            where: {
                provider_id: providerId,
            },
            orderBy: {
                created_at: 'desc',
            },
        });

        return NextResponse.json({ servicePersons });
    } catch (error) {
        console.error('Error fetching service persons:', error);
        return NextResponse.json(
            { error: 'Failed to fetch service persons' },
            { status: 500 }
        );
    }
}

// POST - Create a new service person
export async function POST(req: NextRequest) {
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
        } = body;

        // Validate required fields
        if (!first_name || !last_name || !address || !city || !state || !pincode || !contact_number || !aadhar_number) {
            return NextResponse.json(
                { error: 'All fields except photo are required' },
                { status: 400 }
            );
        }

        // Validate Aadhar number format (12 digits)
        if (!/^\d{12}$/.test(aadhar_number)) {
            return NextResponse.json(
                { error: 'Aadhar number must be 12 digits' },
                { status: 400 }
            );
        }

        // Validate contact number format (10 digits)
        if (!/^\d{10}$/.test(contact_number)) {
            return NextResponse.json(
                { error: 'Contact number must be 10 digits' },
                { status: 400 }
            );
        }

        // Validate pincode format (6 digits)
        if (!/^\d{6}$/.test(pincode)) {
            return NextResponse.json(
                { error: 'Pincode must be 6 digits' },
                { status: 400 }
            );
        }

        const servicePerson = await prisma.servicePerson.create({
            data: {
                provider_id: providerId,
                first_name,
                last_name,
                address,
                city,
                state,
                pincode,
                contact_number,
                aadhar_number,
                photo_url: photo_url || null,
                service_types: body.service_types || [],
            },
        });

        return NextResponse.json(
            { message: 'Service person added successfully', servicePerson },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating service person:', error);
        return NextResponse.json(
            { error: 'Failed to create service person' },
            { status: 500 }
        );
    }
}
