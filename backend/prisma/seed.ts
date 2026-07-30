import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Delete existing data to prevent duplicate keys on re-seed
  await prisma.employee.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Admin User
  const adminPasswordHash = await bcrypt.hash('Password123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@workforcepro.com',
      password: adminPasswordHash,
      role: 'ADMIN',
    },
  });
  console.log(`Admin user created: ${admin.email}`);

  // Create an Employee role user for test logins
  const employeePasswordHash = await bcrypt.hash('Password123', 10);
  const employeeUser = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john.doe@workforcepro.com',
      password: employeePasswordHash,
      role: 'EMPLOYEE',
    },
  });
  console.log(`Employee user created: ${employeeUser.email}`);

  // 3. Create 5 Sample Employees
  const sampleEmployees = [
    {
      employeeCode: 'EMP-10001',
      fullName: 'John Doe',
      email: 'john.doe@workforcepro.com',
      phone: '+15550199',
      department: 'Engineering',
      designation: 'Senior Software Engineer',
      joiningDate: new Date('2024-01-15'),
      salary: 95000,
      address: '123 Tech Lane, Silicon Valley, CA',
      profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      status: 'Active',
    },
    {
      employeeCode: 'EMP-10002',
      fullName: 'Jane Smith',
      email: 'jane.smith@workforcepro.com',
      phone: '+15550200',
      department: 'Human Resources',
      designation: 'HR Manager',
      joiningDate: new Date('2023-06-10'),
      salary: 80000,
      address: '456 People Park, San Francisco, CA',
      profilePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      status: 'Active',
    },
    {
      employeeCode: 'EMP-10003',
      fullName: 'Robert Johnson',
      email: 'robert.j@workforcepro.com',
      phone: '+15550201',
      department: 'Finance',
      designation: 'Financial Analyst',
      joiningDate: new Date('2024-03-01'),
      salary: 75000,
      address: '789 Ledger St, New York, NY',
      profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      status: 'Active',
    },
    {
      employeeCode: 'EMP-10004',
      fullName: 'Emily Davis',
      email: 'emily.davis@workforcepro.com',
      phone: '+15550202',
      department: 'Marketing',
      designation: 'Marketing Specialist',
      joiningDate: new Date('2025-02-18'),
      salary: 65000,
      address: '321 Creative Way, Los Angeles, CA',
      profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      status: 'Active',
    },
    {
      employeeCode: 'EMP-10005',
      fullName: 'Michael Wilson',
      email: 'michael.w@workforcepro.com',
      phone: '+15550203',
      department: 'Engineering',
      designation: 'QA Engineer',
      joiningDate: new Date('2023-11-01'),
      salary: 70000,
      address: '555 Debug Ave, Seattle, WA',
      profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      status: 'Inactive',
    },
  ];

  for (const emp of sampleEmployees) {
    const created = await prisma.employee.create({
      data: emp,
    });
    console.log(`Seeded employee: ${created.fullName} (${created.employeeCode})`);
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
