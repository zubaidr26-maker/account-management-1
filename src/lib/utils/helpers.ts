import { type PaymentMode, type TransactionStatus } from '@/types/database.types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-PK').format(num);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-PK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-PK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function calculateTax(
  amount: number,
  withholdingRate: number,
  incomeTaxRate: number,
  salesTaxRate: number
) {
  const withholdingTax = (amount * withholdingRate) / 100;
  const incomeTax = (amount * incomeTaxRate) / 100;
  const salesTax = (amount * salesTaxRate) / 100;
  const totalTax = withholdingTax + incomeTax + salesTax;
  const netPayment = amount - totalTax;

  return {
    withholdingTax: Math.round(withholdingTax * 100) / 100,
    incomeTax: Math.round(incomeTax * 100) / 100,
    salesTax: Math.round(salesTax * 100) / 100,
    totalTax: Math.round(totalTax * 100) / 100,
    netPayment: Math.round(netPayment * 100) / 100,
  };
}

export function getStatusColor(status: TransactionStatus) {
  const colors = {
    draft: { bg: 'bg-slate-500/15', text: 'text-muted-foreground', dot: 'bg-slate-400' },
    pending: { bg: 'bg-amber-500/15', text: 'text-amber-400', dot: 'bg-amber-400' },
    approved: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
    rejected: { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400' },
  };
  return colors[status] || colors.draft;
}

export function getPaymentModeLabel(mode: PaymentMode): string {
  const labels: Record<PaymentMode, string> = {
    cash: 'Cash',
    cheque: 'Cheque',
    online: 'Online Transfer',
    bank_transfer: 'Bank Transfer',
    draft: 'Bank Draft',
  };
  return labels[mode] || mode;
}

export function getPaymentModeColor(mode: PaymentMode) {
  const colors: Record<PaymentMode, string> = {
    cash: '#10b981',
    cheque: '#f59e0b',
    online: '#6366f1',
    bank_transfer: '#3b82f6',
    draft: '#8b5cf6',
  };
  return colors[mode] || '#64748b';
}

export function generateTransactionNo(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `TXN-${year}-${random}`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
