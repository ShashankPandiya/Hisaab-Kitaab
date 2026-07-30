import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkConnection() {
  console.log('Testing connection to PostgreSQL via Prisma...');
  try {
    // 1. Check connection
    await prisma.$connect();
    console.log('✅ Connection to database established successfully!');

    // 2. Count tables
    const userCount = await prisma.user.count();
    const employeeCount = await prisma.employee.count();
    console.log(`📊 Current Database Stats:`);
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Employees: ${employeeCount}`);

    if (userCount > 0) {
      const users = await prisma.user.findMany({ take: 2, select: { name: true, email: true, role: true } });
      console.log('👤 Existing accounts (sample):', users);
    }
  } catch (error) {
    console.error('❌ Failed to connect to the database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkConnection();
