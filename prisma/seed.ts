import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@accubooks.app';
  const adminPassword = 'admin_password_2026';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);

  // Check if admin exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    console.log('Creating admin user...');
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedAdminPassword,
        full_name: 'System Admin',
        role: 'admin',
        is_active: true,
      },
    });
    console.log('Admin user created successfully.');
  } else {
    console.log('Admin user already exists.');
  }

  // Create some default tax categories if they don't exist
  const taxCategories = [
    { name: 'Withholding Tax', rate_percentage: 10.00, tax_type: 'withholding' },
    { name: 'Income Tax', rate_percentage: 5.00, tax_type: 'income' },
    { name: 'Sales Tax', rate_percentage: 17.00, tax_type: 'sales' },
  ];

  for (const tax of taxCategories) {
    const existingTax = await prisma.taxCategory.findFirst({
      where: { name: tax.name },
    });

    if (!existingTax) {
      await prisma.taxCategory.create({ data: tax });
      console.log(`Created tax category: ${tax.name}`);
    }
  }

  // Create initial organization settings if missing
  const existingSettings = await prisma.organizationSettings.findFirst();
  if (!existingSettings) {
    await prisma.organizationSettings.create({
      data: {
        name: 'AccuBooks Enterprise',
        email: 'info@accubooks.app',
        phone: '+92 300 1234567',
        address: 'NCAI Headquarters, Islamabad, Pakistan',
      },
    });
    console.log('Initial organization settings created.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
