import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { status } = body;
        const { id } = params;

        if (!status) {
            return NextResponse.json(
                { error: 'Status is required' },
                { status: 400 }
            );
        }

        // Valid statuses: new, contacted, in_progress, resolved
        const validStatuses = ['new', 'contacted', 'in_progress', 'resolved'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status value' },
                { status: 400 }
            );
        }

        const contact = await prisma.contact.update({
            where: { id },
            data: { status, updated_at: new Date() },
        });

        return NextResponse.json(
            {
                message: 'Contact status updated successfully',
                contact,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Contact status update error:', error);
        return NextResponse.json(
            { error: 'Failed to update contact status' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        await prisma.contact.delete({
            where: { id },
        });

        return NextResponse.json(
            { message: 'Contact deleted successfully' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Contact deletion error:', error);
        return NextResponse.json(
            { error: 'Failed to delete contact' },
            { status: 500 }
        );
    }
}
