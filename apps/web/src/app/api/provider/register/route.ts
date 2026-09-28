import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@golden-ages/db';
import bcrypt from 'bcryptjs';
import { sendProviderRegistrationEmail, getAdminEmails } from '@/lib/email/email-helpers';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { company_name, email, contact_numbers, address, services, password } = body;

    // Validation
    if (!company_name || !email || !contact_numbers || !address || !services || !password) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(contact_numbers) || contact_numbers.length === 0) {
      return NextResponse.json(
        { message: 'At least one contact number is required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(services) || services.length === 0) {
      return NextResponse.json(
        { message: 'At least one service must be selected' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingProvider = await prisma.serviceProvider.findUnique({
      where: { email }
    });

    if (existingProvider) {
      return NextResponse.json(
        { message: 'Email already registered as a service provider' },
        { status: 400 }
      );
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create service provider
    const provider = await prisma.serviceProvider.create({
      data: {
        email,
        password_hash,
        company_name,
        address,
        contact_numbers: contact_numbers.filter((c: string) => c.trim()),
        is_active: false, // Requires admin approval
      }
    });

    // Add selected services
    for (const serviceId of services) {
      await prisma.providerService.create({
        data: {
          provider_id: provider.id,
          service_id: serviceId
        }
      });
    }

    // Send registration email to provider
    try {
      await sendProviderRegistrationEmail({
        companyName: provider.company_name,
        email: provider.email,
        contactNumbers: provider.contact_numbers,
        address: provider.address || '',
        createdAt: provider.created_at
      });
      console.log(`✅ Provider registration email sent to ${provider.email}`);
    } catch (emailError) {
      console.error('Failed to send provider registration email:', emailError);
    }

    // Notify admins about new provider
    try {
      const adminEmails = await getAdminEmails();
      // For now, we reuse the provider email as a notification to admin or send to configured list
      // In a real scenario, you'd have a specific template for "New Provider Registered"
      console.log(`🔔 Admin notification: New provider ${provider.company_name} registered.`);
    } catch (adminEmailError) {
      console.error('Failed to notify admins:', adminEmailError);
    }

    return NextResponse.json(
      {
        message: 'Registration successful! Your application is pending admin approval.',
        provider_id: provider.id
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Provider registration error:', error);
    return NextResponse.json(
      { message: 'An error occurred during registration' },
      { status: 500 }
    );
  }
}
