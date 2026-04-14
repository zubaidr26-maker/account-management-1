# AccuBooks - Enterprise Accounts Management System

A premium, full-stack financial management platform built with Next.js 14 and Supabase.

## 🚀 Key Features
- **Intuitive Dashboard**: Real-time financial KPIs, disbursement trends, and payment distribution charts.
- **Transaction Management**: Advanced form with auto-calculating tax (WHT, Income, Sales Tax) and smart payment mode fields.
- **Vendor Management**: Centralized database for vendors and service providers with tax & bank details.
- **Intelligence Reports**: Deep-filtered reports for Transaction Registers, Tax Summaries, and Vendor Balances.
- **Role-Based Access**: 
  - `Admin`: Full control, approvals, user management.
  - `Accountant`: Create/Edit transactions, view records.
  - `Viewer`: Read-only access to scoped data.
- **Audit Logging**: Complete trail of every insertion, update, and deletion across the system.

## 🛠 Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion.
- **UI Components**: shadcn/ui.
- **Charts**: Recharts.
- **Backend/DB**: Supabase (PostgreSQL, Auth, RLS).
- **Validation**: Zod + React Hook Form.

## ⚙️ Setup Instructions

### 1. Supabase Initialization
- Create a new Supabase project.
- Run the SQL script found in `supabase_schema.sql` in the Supabase SQL Editor.
- Run the SQL script found in `seed_data.sql` to populate initial tax categories and mock vendors.

### 2. Environment Variables
Create a `.env.local` file in the root directory and add the following:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```

## 📂 Project Structure
- `/app`: Next.js App Router (Auth, Dashboard, Transactions, Vendors, Reports, Settings).
- `/components/shared`: Reusable premium UI components (StatCards, PageHeaders, etc.).
- `/components/forms`: Complex form logic (Transaction & Vendor forms).
- `/lib/supabase`: Server and Client configuration for Supabase SSR.
- `/lib/utils`: Helpers for currency, tax, and date formatting.
- `/types`: Comprehensive TypeScript definitions.

## 🔒 Security
The system uses **Supabase Row Level Security (RLS)** to ensure data integrity. Accountants cannot approve their own transactions, and Viewers can never modify data. All sensitive mutations are logged in the `audit_logs` table via database triggers.

