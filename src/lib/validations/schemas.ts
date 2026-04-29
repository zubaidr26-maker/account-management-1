import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const vendorSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters').max(100),
  type: z.enum(['vendor', 'service_provider'], {
    required_error: 'Please select a vendor type',
  }),
  nic_number: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, 'Invalid NIC format (XXXXX-XXXXXXX-X)'),
  ntn_number: z.string().min(7, 'NTN must be at least 7 digits').max(20),
  bank_name: z.string().min(2, 'Bank name is required').max(100),
  account_number: z.string().min(5, 'Account number/IBAN is required').max(35),
  contact_person: z.string().min(2, 'Contact person name is required').max(100),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').max(20),
  email: z.string().email('Please enter a valid email address'),
  address: z.string().min(10, 'Full address is required (at least 10 characters)').max(500),
});

export const transactionSchema = z.object({
  transaction_date: z.string().min(1, 'Transaction date is required'),
  payment_mode: z.enum(['cash', 'cheque', 'online', 'bank_transfer', 'draft'], {
    required_error: 'Please select a payment mode',
  }),
  amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be greater than 0'),
  vendor_id: z.string().min(1, 'Please select a vendor'),
  purpose: z.string().min(3, 'Purpose must be at least 3 characters').max(200),
  description: z.string().min(10, 'Please provide a detailed description (min 10 chars)').max(1000),
  cheque_no: z.string().max(20).optional().or(z.literal('')),
  cheque_date: z.string().optional().or(z.literal('')),
  bank_name: z.string().min(2, 'Bank name is required for this payment mode').max(100).optional().or(z.literal('')),
  reference_no: z.string().min(3, 'Reference/Trace number is required for tracking').max(50).optional().or(z.literal('')),
  withholding_tax_rate: z.number().min(0).max(100),
  income_tax: z.number().min(0).max(100),
  sales_tax: z.number().min(0).max(100),
  document_url: z.string().min(1, 'Supporting document/invoice upload is mandatory'),
}).refine((data) => {
  if (data.payment_mode === 'cheque') {
    return !!data.cheque_no && !!data.cheque_date && !!data.bank_name;
  }
  return true;
}, {
  message: "Cheque number, date, and bank name are required for cheque payments",
  path: ["cheque_no"]
}).refine((data) => {
  if (['online', 'bank_transfer', 'draft'].includes(data.payment_mode)) {
    return !!data.reference_no && !!data.bank_name;
  }
  return true;
}, {
  message: "Reference number and bank name are required for bank transfers",
  path: ["reference_no"]
});

export const taxCategorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  rate_percentage: z.number().min(0).max(100),
  tax_type: z.enum(['withholding', 'income', 'sales', 'custom']),
  description: z.string().max(500).optional().or(z.literal('')),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  role: z.enum(['admin', 'user']),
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
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type VendorFormData = z.infer<typeof vendorSchema>;
export type TransactionFormInput = z.infer<typeof transactionSchema>;
export type TaxCategoryFormData = z.infer<typeof taxCategorySchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type OrgSettingsFormData = z.infer<typeof orgSettingsSchema>;

