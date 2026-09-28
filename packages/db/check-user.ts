import { PrismaClient } from '@golden-ages/db';

const prisma = new PrismaClient();

async function main() {
  // Find the user
  const user = await prisma.user.findUnique({
    where: { email: 'prabha@test.com' },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      is_active: true,
      rejected_reason: true,
      password_hash: true,
      created_at: true,
    },
  });

  if (user) {
    console.log('\n✅ User found in database:');
    console.log('─'.repeat(60));
    console.log(`Email: ${user.email}`);
    console.log(`Name: ${user.name}`);
    console.log(`Role: ${user.role}`);
    console.log(`Is Active: ${user.is_active}`);
    console.log(`Rejected Reason: ${user.rejected_reason || 'None'}`);
    console.log(`Created At: ${user.created_at}`);
    console.log(`Password Hash: ${user.password_hash ? '(set)' : '(not set)'}`);
    console.log('─'.repeat(60));
  } else {
    console.log('\n❌ User NOT found in database');
    console.log('─'.repeat(60));

    // Show all users
    console.log('\nAll users in database:');
    const allUsers = await prisma.user.findMany({
      select: {
        email: true,
        name: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });

    if (allUsers.length === 0) {
      console.log('No users found!');
    } else {
      allUsers.forEach((u, i) => {
        console.log(`${i + 1}. ${u.email} (${u.name}) - Role: ${u.role}, Active: ${u.is_active}`);
      });
    }
    console.log('─'.repeat(60));
  }

  await prisma.$disconnect();
}

main().catch(console.error);
