const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with dummy data...');

  // ─── 1. USERS ───────────────────────────────────────────────
  const adminPass = await bcrypt.hash('admin123', 12);
  const userPass = await bcrypt.hash('user123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@accubooks.com' },
    update: {},
    create: {
      email: 'admin@accubooks.com',
      password: adminPass,
      full_name: 'System Administrator',
      role: 'admin',
      department: 'Administration',
    },
  });

  const accountant1 = await prisma.user.upsert({
    where: { email: 'sara.finance@accubooks.com' },
    update: {},
    create: {
      email: 'sara.finance@accubooks.com',
      password: userPass,
      full_name: 'Sara Ahmed',
      role: 'accountant',
      department: 'Finance',
    },
  });

  const accountant2 = await prisma.user.upsert({
    where: { email: 'bilal.accounts@accubooks.com' },
    update: {},
    create: {
      email: 'bilal.accounts@accubooks.com',
      password: userPass,
      full_name: 'Bilal Hassan',
      role: 'accountant',
      department: 'Accounts',
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@accubooks.com' },
    update: {},
    create: {
      email: 'viewer@accubooks.com',
      password: userPass,
      full_name: 'Ali Raza',
      role: 'viewer',
      department: 'Management',
    },
  });

  console.log('✅ Users created');

  // ─── 2. ORGANIZATION SETTINGS ───────────────────────────────
  await prisma.organizationSettings.upsert({
    where: { id: 'org-settings-1' },
    update: {},
    create: {
      id: 'org-settings-1',
      name: 'AccuBooks Enterprises',
      address: '14-B, Blue Area, Islamabad, Pakistan',
      phone: '+92-51-1234567',
      email: 'info@accubooks.com',
    },
  });

  console.log('✅ Organization settings created');

  // ─── 3. TAX CATEGORIES ──────────────────────────────────────
  const taxCategories = [
    { name: 'WHT on Services', rate_percentage: 10, tax_type: 'withholding', description: 'Withholding tax on service payments' },
    { name: 'WHT on Supplies', rate_percentage: 4.5, tax_type: 'withholding', description: 'Withholding tax on supply payments' },
    { name: 'Income Tax Standard', rate_percentage: 15, tax_type: 'income', description: 'Standard income tax rate' },
    { name: 'Sales Tax General', rate_percentage: 17, tax_type: 'sales', description: 'General sales tax' },
    { name: 'Sales Tax Reduced', rate_percentage: 5, tax_type: 'sales', description: 'Reduced sales tax for essentials' },
  ];

  for (const cat of taxCategories) {
    await prisma.taxCategory.create({ data: cat }).catch(() => {}); // skip if exists
  }

  console.log('✅ Tax categories created');

  // ─── 4. VENDORS ─────────────────────────────────────────────
  const vendor1 = await prisma.vendor.upsert({
    where: { id: 'vendor-001' },
    update: {},
    create: {
      id: 'vendor-001',
      name: 'TechNova Solutions Pvt Ltd',
      type: 'service_provider',
      ntn_number: '1234567-8',
      nic_number: '35202-1234567-1',
      bank_name: 'HBL Bank',
      account_number: 'PK36HABB0000000000123456',
      contact_person: 'Ahmed Khan',
      phone: '+92-300-1234567',
      email: 'accounts@technova.pk',
      address: 'Plot 12, I-9/3, Islamabad',
      is_active: true,
    },
  });

  const vendor2 = await prisma.vendor.upsert({
    where: { id: 'vendor-002' },
    update: {},
    create: {
      id: 'vendor-002',
      name: 'Global Freight & Logistics',
      type: 'vendor',
      ntn_number: '9876543-2',
      nic_number: '42101-9876543-2',
      bank_name: 'MCB Bank',
      account_number: 'PK25MUCB9999000000001234',
      contact_person: 'Fatima Malik',
      phone: '+92-321-9876543',
      email: 'billing@globalfreight.com',
      address: 'Korangi Industrial Area, Karachi',
      is_active: true,
    },
  });

  const vendor3 = await prisma.vendor.upsert({
    where: { id: 'vendor-003' },
    update: {},
    create: {
      id: 'vendor-003',
      name: 'Prime Office Supplies',
      type: 'vendor',
      ntn_number: '5556789-0',
      bank_name: 'UBL Bank',
      account_number: 'PK45UNIL0000000000567890',
      contact_person: 'Usman Ali',
      phone: '+92-333-5556789',
      email: 'orders@primeoffice.com',
      address: 'G-10 Markaz, Islamabad',
      is_active: true,
    },
  });

  const vendor4 = await prisma.vendor.upsert({
    where: { id: 'vendor-004' },
    update: {},
    create: {
      id: 'vendor-004',
      name: 'CloudSoft Systems',
      type: 'service_provider',
      ntn_number: '3334444-5',
      bank_name: 'Meezan Bank',
      account_number: 'PK07MEZN0000000000334445',
      contact_person: 'Zainab Shah',
      phone: '+92-311-3334444',
      email: 'finance@cloudsoft.io',
      address: 'F-7/1, Islamabad',
      is_active: true,
    },
  });

  const vendor5 = await prisma.vendor.upsert({
    where: { id: 'vendor-005' },
    update: {},
    create: {
      id: 'vendor-005',
      name: 'National Builders Corp',
      type: 'vendor',
      ntn_number: '7778888-9',
      bank_name: 'Askari Bank',
      account_number: 'PK88ASCM0000000000778899',
      contact_person: 'Tariq Mahmood',
      phone: '+92-345-7778888',
      email: 'payments@nationalbuilders.com',
      address: 'Blue Area, Islamabad',
      is_active: true,
    },
  });

  console.log('✅ Vendors created');

  // ─── 5. TRANSACTIONS ─────────────────────────────────────────
  const now = new Date();
  const txnData = [
    // Approved - Month 1 (6 months ago)
    { vendor_id: 'vendor-001', amount: 500000, tax_amount: 50000, net_payment: 450000, purpose: 'IT Infrastructure Setup & Server Configuration', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 180, no: 'TXN-2026-10001' },
    { vendor_id: 'vendor-002', amount: 350000, tax_amount: 15750, net_payment: 334250, purpose: 'Monthly Freight and Logistics Services', payment_mode: 'cheque', status: 'approved', created_by: accountant2.id, approved_by: admin.id, daysAgo: 170, no: 'TXN-2026-10002' },
    // Approved - Month 2
    { vendor_id: 'vendor-003', amount: 120000, tax_amount: 5400, net_payment: 114600, purpose: 'Office Stationery and Supplies Q1', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 150, no: 'TXN-2026-10003' },
    { vendor_id: 'vendor-004', amount: 280000, tax_amount: 28000, net_payment: 252000, purpose: 'Cloud Hosting Services - Annual Subscription', payment_mode: 'online', status: 'approved', created_by: accountant2.id, approved_by: admin.id, daysAgo: 140, no: 'TXN-2026-10004' },
    // Approved - Month 3
    { vendor_id: 'vendor-001', amount: 750000, tax_amount: 75000, net_payment: 675000, purpose: 'Software Development - Phase 2 Milestone', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 120, no: 'TXN-2026-10005' },
    { vendor_id: 'vendor-005', amount: 1200000, tax_amount: 54000, net_payment: 1146000, purpose: 'Office Renovation - Main Hall & Meeting Rooms', payment_mode: 'cheque', status: 'approved', created_by: accountant2.id, approved_by: admin.id, daysAgo: 110, no: 'TXN-2026-10006' },
    // Approved - Month 4
    { vendor_id: 'vendor-002', amount: 420000, tax_amount: 18900, net_payment: 401100, purpose: 'Quarterly Freight Services - Q2', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 90, no: 'TXN-2026-10007' },
    { vendor_id: 'vendor-004', amount: 180000, tax_amount: 18000, net_payment: 162000, purpose: 'Cybersecurity Audit & Penetration Testing', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant2.id, approved_by: admin.id, daysAgo: 85, no: 'TXN-2026-10008' },
    // Approved - Month 5
    { vendor_id: 'vendor-001', amount: 620000, tax_amount: 62000, net_payment: 558000, purpose: 'ERP System Integration - Phase 1', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 60, no: 'TXN-2026-10009' },
    { vendor_id: 'vendor-003', amount: 95000, tax_amount: 4275, net_payment: 90725, purpose: 'Printer Cartridges and Paper Supplies', payment_mode: 'cash', status: 'approved', created_by: accountant2.id, approved_by: admin.id, daysAgo: 55, no: 'TXN-2026-10010' },
    { vendor_id: 'vendor-005', amount: 850000, tax_amount: 38250, net_payment: 811750, purpose: 'Server Room Air Conditioning Installation', payment_mode: 'cheque', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 50, no: 'TXN-2026-10011' },
    // Approved - Month 6 (recent)
    { vendor_id: 'vendor-004', amount: 320000, tax_amount: 32000, net_payment: 288000, purpose: 'Annual Software License Renewals', payment_mode: 'online', status: 'approved', created_by: accountant2.id, approved_by: admin.id, daysAgo: 25, no: 'TXN-2026-10012' },
    { vendor_id: 'vendor-002', amount: 290000, tax_amount: 13050, net_payment: 276950, purpose: 'Import Clearance and Freight - Electronics', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 20, no: 'TXN-2026-10013' },
    { vendor_id: 'vendor-001', amount: 480000, tax_amount: 48000, net_payment: 432000, purpose: 'Website Redesign & Mobile App Development', payment_mode: 'bank_transfer', status: 'approved', created_by: accountant1.id, approved_by: admin.id, daysAgo: 15, no: 'TXN-2026-10014' },
    // Pending
    { vendor_id: 'vendor-005', amount: 650000, tax_amount: 29250, net_payment: 620750, purpose: 'Parking Lot Expansion - Phase 2', payment_mode: 'cheque', status: 'pending', created_by: accountant2.id, approved_by: null, daysAgo: 5, no: 'TXN-2026-10015' },
    { vendor_id: 'vendor-003', amount: 75000, tax_amount: 3375, net_payment: 71625, purpose: 'Office Furniture - New Workstations x10', payment_mode: 'bank_transfer', status: 'pending', created_by: accountant1.id, approved_by: null, daysAgo: 3, no: 'TXN-2026-10016' },
    { vendor_id: 'vendor-004', amount: 150000, tax_amount: 15000, net_payment: 135000, purpose: 'Cloud Storage Upgrade - 10TB Plan', payment_mode: 'online', status: 'pending', created_by: accountant2.id, approved_by: null, daysAgo: 2, no: 'TXN-2026-10017' },
    // Rejected
    { vendor_id: 'vendor-002', amount: 980000, tax_amount: 44100, net_payment: 935900, purpose: 'Air Freight - Overseas Equipment Purchase', payment_mode: 'bank_transfer', status: 'rejected', created_by: accountant1.id, approved_by: admin.id, daysAgo: 30, no: 'TXN-2026-10018' },
    // Draft
    { vendor_id: 'vendor-001', amount: 200000, tax_amount: 20000, net_payment: 180000, purpose: 'Technical Support Contract - Q3', payment_mode: 'bank_transfer', status: 'draft', created_by: accountant2.id, approved_by: null, daysAgo: 1, no: 'TXN-2026-10019' },
  ];

  for (const txn of txnData) {
    const txnDate = new Date(now);
    txnDate.setDate(txnDate.getDate() - txn.daysAgo);

    await prisma.transaction.upsert({
      where: { transaction_no: txn.no },
      update: {},
      create: {
        transaction_no: txn.no,
        transaction_date: txnDate,
        vendor_id: txn.vendor_id,
        amount: txn.amount,
        tax_amount: txn.tax_amount,
        net_payment: txn.net_payment,
        withholding_tax_rate: 10,
        income_tax: 0,
        sales_tax: 0,
        purpose: txn.purpose,
        payment_mode: txn.payment_mode,
        status: txn.status,
        created_by: txn.created_by,
        approved_by: txn.approved_by,
        approved_at: txn.approved_by ? txnDate : null,
        remarks: txn.status === 'rejected' ? 'Exceeds quarterly budget limit. Please resubmit after approval.' : null,
      },
    });
  }

  console.log('✅ Transactions created (19 records)');
  console.log('\n🎉 Database seeded successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔑 Login Credentials:');
  console.log('  Admin:      admin@accubooks.com     / admin123');
  console.log('  Accountant: sara.finance@accubooks.com / user123');
  console.log('  Accountant: bilal.accounts@accubooks.com / user123');
  console.log('  Viewer:     viewer@accubooks.com    / user123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
