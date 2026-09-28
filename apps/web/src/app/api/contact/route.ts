import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, contact_number, additional_details } = body;

        // Validate required fields
        if (!name || !email || !contact_number) {
            return NextResponse.json(
                { error: 'Name, email, and contact number are required' },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { error: 'Invalid email format' },
                { status: 400 }
            );
        }

        // Create contact record
        const contact = await prisma.contact.create({
            data: {
                name,
                email,
                contact_number,
                additional_details: additional_details || null,
                status: 'new',
            },
        });

        return NextResponse.json(
            {
                message: 'Contact form submitted successfully',
                contactId: contact.id,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Contact form submission error:', error);
        return NextResponse.json(
            {
                error: 'Failed to submit contact form',
                details: error.message || 'Unknown error'
            },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        // Get contacts with optional status filter
        const searchParams = request.nextUrl.searchParams;
        const status = searchParams.get('status');

        const contacts = await prisma.contact.findMany({
            where: status ? { status } : undefined,
            orderBy: {
                created_at: 'desc',
            },
        });

        return NextResponse.json(contacts, { status: 200 });
    } catch (error) {
        console.error('Failed to fetch contacts:', error);
        return NextResponse.json(
            { error: 'Failed to fetch contacts' },
            { status: 500 }
        );
    }
}
