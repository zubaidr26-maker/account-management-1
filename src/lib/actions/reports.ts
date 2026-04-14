import { createClient } from '@/lib/supabase/client';

export async function getReportData(reportType: string, filters?: {
  dateRange?: string;
  vendorId?: string;
  status?: string;
}) {
  const supabase = createClient();

  let query = supabase
    .from('transactions')
    .select('*, vendors(name, ntn_number, type)')
    .order('transaction_date', { ascending: false });

  // Apply filters
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters?.vendorId && filters.vendorId !== 'all') {
    query = query.eq('vendor_id', filters.vendorId);
  }
  if (filters?.dateRange && filters.dateRange !== 'all') {
    const now = new Date();
    let startDate: Date;
    switch (filters.dateRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarter':
        startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), 0, 1);
    }
    query = query.gte('transaction_date', startDate.toISOString().split('T')[0]);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Report data error:', error.message);
    throw error;
  }

  const txns = data || [];

  // Compute totals
  const totalGross = txns.reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalWHT = txns.reduce((s, t) => s + (Number(t.amount || 0) * Number(t.withholding_tax_rate || 0) / 100), 0);
  const totalSalesTax = txns.reduce((s, t) => s + Number(t.sales_tax || 0), 0);
  const totalIncomeTax = txns.reduce((s, t) => s + Number(t.income_tax || 0), 0);
  const totalNet = txns.reduce((s, t) => s + Number(t.net_payment || 0), 0);

  // Vendor summary
  const vendorSummary: Record<string, { name: string; gross: number; tax: number; net: number; count: number }> = {};
  txns.forEach(t => {
    const vName = (t.vendors as any)?.name || 'Unknown';
    if (!vendorSummary[vName]) vendorSummary[vName] = { name: vName, gross: 0, tax: 0, net: 0, count: 0 };
    vendorSummary[vName].gross += Number(t.amount || 0);
    vendorSummary[vName].tax += Number(t.tax_amount || 0);
    vendorSummary[vName].net += Number(t.net_payment || 0);
    vendorSummary[vName].count += 1;
  });

  // Tax summary
  const taxSummary = {
    withholding: totalWHT,
    income: totalIncomeTax,
    sales: totalSalesTax,
    total: totalWHT + totalIncomeTax + totalSalesTax,
  };

  // Payment mode analysis
  const modeAnalysis: Record<string, { count: number; total: number }> = {};
  txns.forEach(t => {
    const mode = t.payment_mode || 'unknown';
    if (!modeAnalysis[mode]) modeAnalysis[mode] = { count: 0, total: 0 };
    modeAnalysis[mode].count += 1;
    modeAnalysis[mode].total += Number(t.net_payment || 0);
  });

  return {
    transactions: txns,
    totals: { totalGross, totalWHT, totalSalesTax, totalIncomeTax, totalNet },
    vendorSummary: Object.values(vendorSummary).sort((a, b) => b.net - a.net),
    taxSummary,
    modeAnalysis,
    recordCount: txns.length,
  };
}
