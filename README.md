# AccuBooks - Enterprise Accounts Management System (Local Edition)

A premium, full-stack financial management platform built with Next.js 14 and Local MySQL.

## 🚀 Key Features
- **Intuitive Dashboard**: Real-time financial KPIs, disbursement trends, and payment distribution charts.
- **Transaction Management**: Advanced form with auto-calculating tax (WHT, Income, Sales Tax).
- **Vendor Management**: Centralized database for vendors and service providers with tax & bank details.
- **Intelligence Reports**: Deep-filtered reports for Transaction Registers, Tax Summaries, and Vendor Balances.
- **Role-Based Access (NextAuth.js)**: 
  - `Admin`: Full control, approvals, user management.
  - `Accountant`: Create/Edit transactions, view records.
  - `Viewer`: Read-only access to scoped data.
- **Local Data Persistence**: Powered by MySQL and Prisma ORM for lightning-fast local performance.

## 🛠 Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion.
- **UI Components**: shadcn/ui.
- **Database**: Local MySQL.
- **ORM**: Prisma.
- **Authentication**: NextAuth.js (Auth.js v5).
- **Validation**: Zod + React Hook Form.

## ⚙️ Setup Instructions

### 1. MySQL Setup
- Install **MySQL Community Server** and **MySQL Workbench**.
- Create a new schema named `accubook`.
- Set your root password.

### 2. Environment Variables
Create a `.env` file (copied from `.env.local`) and configure:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/accubook"
AUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Initialize Database
```bash
npm install
npx prisma db push
node prisma/seed.js
```

### 4. Run Development Server
```bash
npm run dev
```

## 🔑 Initial Credentials
After running the seed script, use these to log in:
- **Email**: `admin@accubooks.com`
- **Password**: `admin123`

## 📂 Project Structure
- `/app`: Next.js App Router (Auth, Dashboard, Transactions, Vendors, Reports, Settings).
- `/lib/db.ts`: Prisma database client.
- `/lib/auth.ts`: NextAuth configuration.
- `/lib/actions`: Server actions for database operations.
- `/prisma`: Database schema and seed scripts.

## 🔒 Security
The system uses **NextAuth middleware** for authentication and **Next.js Server Actions** for secure database mutations. All operations are protected by role-based checks.
