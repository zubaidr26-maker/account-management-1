// Database types for the Accounts Management System

export type UserRole = 'admin' | 'accountant' | 'viewer';

export type PaymentMode = 'cash' | 'cheque' | 'online' | 'bank_transfer' | 'draft';

export type TransactionStatus = 'draft' | 'pending' | 'approved' | 'rejected';

export type TaxType = 'withholding' | 'income' | 'sales' | 'custom';

export type VendorType = 'vendor' | 'service_provider';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  department: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Vendor {
  id: string;
  name: string;
  type: VendorType;
  nic_number: string | null;
  ntn_number: string | null;
  bank_name: string | null;
  account_number: string | null;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  transaction_date: string;
  transaction_no: string;
  payment_mode: PaymentMode;
  amount: number;
  tax_amount: number;
  net_payment: number;
  vendor_id: string;
  purpose: string;
  description: string | null;
  cheque_no: string | null;
  cheque_date: string | null;
  bank_name: string | null;
  reference_no: string | null;
  withholding_tax_rate: number;
  income_tax: number;
  sales_tax: number;
  status: TransactionStatus;
  approved_by: string | null;
  approved_at: string | null;
  remarks: string | null;
  document_url: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  vendor?: Vendor;
  creator?: Profile;
  approver?: Profile;
}

export interface TaxCategory {
  id: string;
  name: string;
  rate_percentage: number;
  tax_type: TaxType;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: string;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  performed_by: string;
  performed_at: string;
  performer?: Profile;
}

export interface OrganizationSettings {
  id: string;
  name: string;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  updated_at: string;
}

// Form types
export interface TransactionFormData {
  transaction_date: string;
  payment_mode: PaymentMode;
  amount: number;
  vendor_id: string;
  purpose: string;
  description?: string;
  cheque_no?: string;
  cheque_date?: string;
  bank_name?: string;
  reference_no?: string;
  withholding_tax_rate: number;
  income_tax: number;
  sales_tax: number;
}

export interface VendorFormData {
  name: string;
  type: VendorType;
  nic_number?: string;
  ntn_number?: string;
  bank_name?: string;
  account_number?: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
}

// Dashboard stats
export interface DashboardStats {
  totalTransactions: number;
  totalDisbursed: number;
  totalTaxDeducted: number;
  pendingApprovals: number;
  monthlyTrends: { month: string; amount: number }[];
  paymentModeBreakdown: { mode: string; value: number; count: number }[];
  topVendors: { name: string; amount: number }[];
  recentTransactions: Transaction[];
}
