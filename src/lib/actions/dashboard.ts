import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { DashboardStats } from '@/types/database.types';

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  // 1. Fetch all transactions with vendor names
  const { data: txns, error: txnsError } = await supabase
    .from('transactions')
    .select('id, amount, net_payment, tax_amount, status, transaction_date, payment_mode, transaction_no, vendor_id, vendors(name)')
    .order('created_at', { ascending: false });

  if (txnsError) {
    console.error('Dashboard: Error fetching transactions:', txnsError.message);
    throw txnsError;
  }

  const allTxns = txns || [];

  const totalTransactions = allTxns.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalDisbursed = allTxns.reduce((sum, t) => sum + Number(t.net_payment || 0), 0);
  const totalTaxDeducted = allTxns.reduce((sum, t) => sum + Number(t.tax_amount || 0), 0);
  const pendingApprovals = allTxns.filter(t => t.status === 'pending').length;

  // 2. Monthly trends
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyMap: Record<string, number> = {};

  allTxns.forEach(t => {
    if (t.transaction_date) {
      const date = new Date(t.transaction_date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + Number(t.net_payment || 0);
    }
  });

  const now = new Date();
  const monthlyTrends = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    monthlyTrends.push({
      month: monthNames[d.getMonth()],
      amount: monthlyMap[key] || 0,
    });
  }

  // 3. Payment mode breakdown
  const modes = ['cash', 'cheque', 'online', 'bank_transfer', 'draft'];
  const paymentModeBreakdown = modes.map(mode => ({
    mode,
    value: allTxns.filter(t => t.payment_mode === mode).reduce((sum, t) => sum + Number(t.net_payment || 0), 0),
    count: allTxns.filter(t => t.payment_mode === mode).length,
  })).filter(m => m.count > 0);

  // 4. Top vendors
  const vendorTotals: Record<string, number> = {};
  allTxns.forEach(t => {
    const name = (t.vendors as any)?.name || 'Unknown';
    vendorTotals[name] = (vendorTotals[name] || 0) + Number(t.net_payment || 0);
  });
  const topVendors = Object.entries(vendorTotals)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // 5. Recent transactions
  const recentTransactions = allTxns.slice(0, 5).map(t => ({
    ...t,
    vendor: (t.vendors as any) || null,
  }));

  return {
    totalTransactions,
    totalDisbursed,
    totalTaxDeducted,
    pendingApprovals,
    monthlyTrends,
    paymentModeBreakdown,
    topVendors,
    recentTransactions: recentTransactions as any,
  };
}
