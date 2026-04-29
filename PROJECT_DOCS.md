# Project Documentation: AccuBooks - Enterprise Accounts Management System

## 1. Project Overview
AccuBooks is a premium financial management platform built with Next.js 14 and Supabase. It provides a robust solution for tracking transactions, managing vendors, and generating financial insights with role-based security and automated audit trails.

## 2. Requirements Met

### A. Core Functional Requirements
- **Role-Based Access Control (RBAC)**: Implemented using Supabase Auth and Row Level Security (RLS). Supports Admin, Accountant, and Viewer roles with distinct permissions.
- **Interactive Dashboard**: Real-time visualization of financial data using Recharts, including disbursement trends and payment mode distribution.
- **Vendor Management**: Centralized management of vendor profiles, including tax identification numbers (NTN, NIC) and banking details.
- **Smart Transaction Entry**: Advanced forms that auto-calculate withholding taxes, income tax, and sales tax based on predefined categories.
- **Workflow Automation**: Automated transaction numbering and status tracking (Draft -> Pending -> Approved).
- **Audit Logging**: A database-level audit system that records every change to financial records for transparency and accountability.

### B. Technical Implementation
- **Framework**: Next.js 14 with App Router and TypeScript.
- **Styling**: Tailwind CSS with shadcn/ui components for a premium look and feel.
- **Database**: Supabase (PostgreSQL) with complex triggers for audit logs and transaction numbering.
- **Validation**: Zod schema validation combined with React Hook Form for robust data entry.

---

## 3. System Workflow

### User Workflow
1. **Login**: User authenticates and is redirected based on their role.
2. **Setup**: Admin configures tax rates and registers vendors.
3. **Entry**: Accountant records a new transaction. Taxes are calculated automatically.
4. **Approval**: Transactions are submitted for review; Admins approve or reject them.
5. **Monitoring**: All users can view the dashboard; detailed reports are available for export/viewing.

### Workflow Diagram (Mermaid)

```mermaid
graph TD
    User([User]) --> Login[Login / Auth]
    Login --> Role{Check Role}
    
    Role -->|Admin| AdminTask[Manage Users / Settings / Approvals]
    Role -->|Accountant| AccTask[Manage Vendors / Create Transactions]
    Role -->|Viewer| ViewTask[View Dashboard / Reports]
    
    AccTask --> Form[Transaction Form]
    Form --> Calc[Auto-Tax Calculation]
    Calc --> Submit[Submit for Approval]
    
    Submit --> Review{Admin Review}
    Review -->|Approve| Approved[Status: Approved]
    Review -->|Reject| Rejected[Status: Rejected]
    
    Approved --> Audit[Update Audit Logs]
    Rejected --> Audit
    
    Audit --> Stats[Update Dashboard & Reports]
```

---

## 4. Technical Architecture

```mermaid
graph LR
    subgraph Client
        NextJS[Next.js 14 UI]
        Forms[Zod/React Hook Form]
    end
    
    subgraph Serverless
        SupaAuth[Supabase Auth]
        SupaDB[(Supabase PostgreSQL)]
    end
    
    NextJS <--> SupaAuth
    NextJS <--> SupaDB
    SupaDB --> Triggers[Audit Triggers / TXN Seq]
```
