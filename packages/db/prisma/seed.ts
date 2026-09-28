import { PrismaClient } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin users
  const adminUsers = [
    {
      email: 'admin@goldenages.com',
      password: 'AdminPassword123!',
      name: 'Admin User - Golden Ages'
    },
    {
      email: 'admin@test.com',
      password: 'AdminPassword123!',
      name: 'Admin User - Test'
    }
  ];

  for (const adminUser of adminUsers) {
    const adminPasswordHash = await bcryptjs.hash(adminUser.password, 10);

    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminUser.email }
    });

    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          email: adminUser.email,
          password_hash: adminPasswordHash,
          name: adminUser.name,
          role: 'admin',
          is_active: true,
        }
      });
      console.log(`✅ Created admin user: ${adminUser.email}`);
      console.log(`   Password: ${adminUser.password}`);
    } else {
      console.log(`⏭️  Admin user already exists: ${adminUser.email}`);
    }
  }

  // Create default 3-month package
  const defaultPackage = await prisma.package.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      title: 'Initial 3-Month Package',
      description: 'Complimentary 3-month package granted upon admin approval',
      price_cents: 0,
      currency: 'INR',
      duration_days: 90,
      includes: {
        service_ids: [],
        descriptions: [
          'Daily health consultation',
          'Weekly helper visits',
          'Emergency support'
        ]
      },
      is_public: false
    }
  });

  // Create sample services
  const services = [
    {
      title: 'Daily Health Consultation',
      short_description: 'Regular health check-ups and consultations',
      long_description: 'Daily consultations with qualified healthcare professionals to monitor health, discuss concerns, and provide medical guidance.',
      category: 'consultation',
      duration_minutes: 30
    },
    {
      title: 'Daily Helper Service',
      short_description: 'Assistance with daily activities',
      long_description: 'Trained helpers assist with daily activities including meal preparation, light housekeeping, and companionship.',
      category: 'helper',
      duration_minutes: 120
    },
    {
      title: 'Medication Reminders',
      short_description: 'Never miss a medication',
      long_description: 'Timely reminders and assistance with medication management to ensure proper dosage and timing.',
      category: 'medical',
      duration_minutes: 15
    },
    {
      title: 'Emergency Support',
      short_description: '24/7 emergency assistance',
      long_description: 'Round-the-clock emergency support with immediate response and coordination with medical services.',
      category: 'medical',
      duration_minutes: null
    },
    {
      title: 'Physiotherapy Sessions',
      short_description: 'Professional physiotherapy',
      long_description: 'Regular physiotherapy sessions to maintain mobility and strength, tailored to individual needs.',
      category: 'medical',
      duration_minutes: 60
    },
    {
      title: 'Nutrition Planning',
      short_description: 'Personalized meal plans',
      long_description: 'Expert nutritionists create personalized meal plans based on health conditions and preferences.',
      category: 'consultation',
      duration_minutes: 45
    }
  ];

  for (const service of services) {
    const existing = await prisma.service.findFirst({
      where: { title: service.title }
    });
    
    if (!existing) {
      await prisma.service.create({
        data: service
      });
    } else {
      await prisma.service.update({
        where: { id: existing.id },
        data: service
      });
    }
  }

  // Create sample public packages
  const packages = [
    {
      title: 'Monthly Care Package',
      description: 'Complete care package for one month',
      price_cents: 500000, // ₹5000
      currency: 'INR',
      duration_days: 30,
      includes: {
        service_ids: [],
        descriptions: [
          'Daily health consultation',
          'Daily helper service (2 hours)',
          'Medication reminders',
          'Emergency support'
        ]
      },
      is_public: true
    },
    {
      title: 'Quarterly Care Package',
      description: 'Three months of comprehensive care',
      price_cents: 1350000, // ₹13,500 (10% discount)
      currency: 'INR',
      duration_days: 90,
      includes: {
        service_ids: [],
        descriptions: [
          'All monthly features',
          'Weekly physiotherapy sessions',
          'Nutrition planning',
          'Priority emergency support'
        ]
      },
      is_public: true
    },
    {
      title: 'Annual Care Package',
      description: 'Year-long premium care package',
      price_cents: 4800000, // ₹48,000 (20% discount)
      currency: 'INR',
      duration_days: 365,
      includes: {
        service_ids: [],
        descriptions: [
          'All quarterly features',
          'Priority service booking',
          'Dedicated care coordinator',
          'Family health reports',
          'Home health equipment support'
        ]
      },
      is_public: true
    }
  ];

  for (const pkg of packages) {
    await prisma.package.create({
      data: pkg
    });
  }

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

