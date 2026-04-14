import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const vendorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  type: z.enum(['vendor', 'service_provider']),
  nic_number: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, 'Format: XXXXX-XXXXXXX-X').optional().or(z.literal('')),
  ntn_number: z.string().max(20).optional().or(z.literal('')),
  bank_name: z.string().max(100).optional().or(z.literal('')),
  account_number: z.string().max(30).optional().or(z.literal('')),
  contact_person: z.string().max(100).optional().or(z.literal('')),
  phone: z.string().max(20).optional().or(z.literal('')),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  address: z.string().max(500).optional().or(z.literal('')),
});

export const transactionSchema = z.object({
  transaction_date: z.string().min(1, 'Transaction date is required'),
  payment_mode: z.enum(['cash', 'cheque', 'online', 'bank_transfer', 'draft']),
  amount: z.number().positive('Amount must be greater than 0'),
  vendor_id: z.string().uuid('Please select a vendor'),
  purpose: z.string().min(3, 'Purpose must be at least 3 characters').max(200),
  description: z.string().max(1000).optional().or(z.literal('')),
  cheque_no: z.string().max(20).optional().or(z.literal('')),
  cheque_date: z.string().optional().or(z.literal('')),
  bank_name: z.string().max(100).optional().or(z.literal('')),
  reference_no: z.string().max(50).optional().or(z.literal('')),
  withholding_tax_rate: z.number().min(0).max(100),
  income_tax: z.number().min(0).max(100),
  sales_tax: z.number().min(0).max(100),
});

export const taxCategorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  rate_percentage: z.number().min(0).max(100),
  tax_type: z.enum(['withholding', 'income', 'sales', 'custom']),
  description: z.string().max(500).optional().or(z.literal('')),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  role: z.enum(['admin', 'accountant', 'viewer']),
  department: z.string().max(100).optional().or(z.literal('')),
});

export const orgSettingsSchema = z.object({
  name: z.string().min(2, 'Organization name is required').max(200),
  address: z.string().max(500).optional().or(z.literal('')),
  phone: z.string().max(20).optional().or(z.literal('')),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
});

export const signupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  department: z.string().min(2, 'Department is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type VendorFormData = z.infer<typeof vendorSchema>;
export type TransactionFormInput = z.infer<typeof transactionSchema>;
export type TaxCategoryFormData = z.infer<typeof taxCategorySchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type OrgSettingsFormData = z.infer<typeof orgSettingsSchema>;

