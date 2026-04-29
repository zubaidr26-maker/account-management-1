import 'server-only';
import { prisma } from '@/lib/db';
import { serialize } from '@/lib/utils/serialize';

export async function getDashboardStats() {
  try {
    // 1. Fetch all transactions with vendor names
    const allTxns = await prisma.transaction.findMany({
      include: {
        vendor: { select: { name: true } }
      },
      orderBy: { created_at: 'desc' }
    });

    const totalTransactions = allTxns.reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
    const totalDisbursed = allTxns.reduce((sum: number, t: any) => sum + Number(t.net_payment || 0), 0);
    const totalTaxDeducted = allTxns.reduce((sum: number, t: any) => sum + Number(t.tax_amount || 0), 0);
    const pendingApprovals = allTxns.filter((t: any) => t.status === 'pending').length;

    // 2. Monthly trends
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap: Record<string, number> = {};

    allTxns.forEach((t: any) => {
      const date = new Date(t.transaction_date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + Number(t.net_payment || 0);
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
      value: allTxns.filter((t: any) => t.payment_mode === mode).reduce((sum: number, t: any) => sum + Number(t.net_payment || 0), 0),
      count: allTxns.filter((t: any) => t.payment_mode === mode).length,
    })).filter(m => m.count > 0);

    // 4. Top vendors
    const vendorTotals: Record<string, number> = {};
    allTxns.forEach((t: any) => {
      const name = t.vendor?.name || 'Unknown';
      vendorTotals[name] = (vendorTotals[name] || 0) + Number(t.net_payment || 0);
    });
    const topVendors = Object.entries(vendorTotals)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // 5. Recent transactions
    const recentTransactions = allTxns.slice(0, 5).map((t: any) => ({
      ...t,
      amount: Number(t.amount),
      net_payment: Number(t.net_payment),
      tax_amount: Number(t.tax_amount),
    }));

    return serialize({
      totalTransactions,
      totalDisbursed,
      totalTaxDeducted,
      pendingApprovals,
      monthlyTrends,
      paymentModeBreakdown,
      topVendors,
      recentTransactions,
    });
  } catch (error: any) {
    console.error('Dashboard stats error:', error.message);
    throw error;
  }
}
