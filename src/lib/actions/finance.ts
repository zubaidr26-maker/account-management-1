'use server';

import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';
import { serialize } from '@/lib/utils/serialize';

// Types for finance page data
export interface FinanceStats {
  mySubmissions: number;
  totalDisbursed: number;
  pendingCount: number;
  rejectedCount: number;
  totalTaxPaid: number;
}

export interface MonthlySpending {
  month: string;
  amount: number;
}

export interface DraftTransaction {
  id: string;
  transaction_no: string;
  transaction_date: Date;
  purpose: string;
  amount: number;
  net_payment: number;
  status: string;
  remarks: string | null;
  vendor: { name: string } | null;
  created_at: Date;
}

/**
 * Get personal finance stats for the currently logged-in user.
 * For accountants: scoped to transactions they created.
 * For viewers/admins: shows all transactions.
 */
export async function getFinanceStats(userId?: string): Promise<FinanceStats> {
  try {
    const txns = await prisma.transaction.findMany({
      where: userId ? { created_by: userId } : {},
      select: {
        amount: true,
        net_payment: true,
        tax_amount: true,
        status: true,
      }
    });

    return serialize({
      mySubmissions: txns.length,
      totalDisbursed: txns
        .filter((t: any) => t.status === 'approved')
        .reduce((sum: number, t: any) => sum + Number(t.net_payment || 0), 0),
      pendingCount: txns.filter((t: any) => t.status === 'pending').length,
      rejectedCount: txns.filter((t: any) => t.status === 'rejected').length,
      totalTaxPaid: txns
        .filter((t: any) => t.status === 'approved')
        .reduce((sum: number, t: any) => sum + Number(t.tax_amount || 0), 0),
    });
  } catch (error: any) {
    console.error('Finance stats error:', error.message);
    throw error;
  }
}

/**
 * Get the user's recent transactions (last 10).
 */
export async function getMyRecentTransactions(userId?: string, limit = 10) {
  try {
    const txns = await prisma.transaction.findMany({
      where: userId ? { created_by: userId } : {},
      include: {
        vendor: { select: { name: true } }
      },
      orderBy: { created_at: 'desc' },
      take: limit
    });

    return serialize(txns);
  } catch (error: any) {
    console.error('My transactions error:', error.message);
    throw error;
  }
}

/**
 * Get draft and rejected transactions for the user to resume editing.
 */
export async function getMyDrafts(userId: string): Promise<DraftTransaction[]> {
  try {
    const txns = await prisma.transaction.findMany({
      where: {
        created_by: userId,
        status: { in: ['draft', 'rejected'] }
      },
      include: {
        vendor: { select: { name: true } }
      },
      orderBy: { created_at: 'desc' }
    });

    return serialize(txns) as unknown as DraftTransaction[];
  } catch (error: any) {
    console.error('My drafts error:', error.message);
    throw error;
  }
}

/**
 * Get monthly spending trend for the last 6 months.
 */
export async function getMonthlySpending(userId?: string): Promise<MonthlySpending[]> {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const txns = await prisma.transaction.findMany({
      where: {
        status: 'approved',
        transaction_date: { gte: sixMonthsAgo },
        ...(userId ? { created_by: userId } : {})
      },
      select: {
        transaction_date: true,
        net_payment: true,
      }
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap: Record<string, number> = {};

    txns.forEach((t: any) => {
      const date = new Date(t.transaction_date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + Number(t.net_payment || 0);
    });

    const now = new Date();
    const result: MonthlySpending[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      result.push({
        month: monthNames[d.getMonth()],
        amount: monthlyMap[key] || 0,
      });
    }

    return serialize(result);
  } catch (error: any) {
    console.error('Monthly spending error:', error.message);
    throw error;
  }
}
