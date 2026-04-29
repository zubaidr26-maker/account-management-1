'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Loader2, ArrowRightLeft, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

import { useSession } from 'next-auth/react';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils/helpers';

import {
  getFinanceStats,
  getMyRecentTransactions,
  getMonthlySpending,
  type FinanceStats,
  type MonthlySpending as MonthlySpendingType,
} from '@/lib/actions/finance';

import { MyTransactions } from '@/components/finance/my-transactions';
import { SpendingChart } from '@/components/finance/spending-chart';
import { Transaction } from '@/types/database.types';

export default function FinanceOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [recentTxns, setRecentTxns] = useState<Transaction[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlySpendingType[]>([]);

  const isAccountant = false; // User workspace always shows personal data only

  useEffect(() => {
    async function loadAll() {
      try {
        // ALWAYS pass userId for the finance workspace to keep it personal
        const userId = user?.id;
        if (!userId) return;

        const [statsData, txnsData, monthlySpend] = await Promise.all([
          getFinanceStats(userId),
          getMyRecentTransactions(userId, 5),
          getMonthlySpending(userId),
        ]);

        setStats(statsData as unknown as FinanceStats);
        setRecentTxns(txnsData as unknown as Transaction[]);
        setMonthlyData(monthlySpend as unknown as MonthlySpendingType[]);
      } catch (err) {
        console.error('Finance overview error:', err);
        toast.error('Failed to load finance data');
      } finally {
        setIsLoading(false);
      }
    }
    loadAll();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
          <p className="text-muted-foreground font-medium">Loading finance overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Finance Workspace"
        description="Your personal financial dashboard — submissions, disbursements, and trends at a glance."
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5">
            <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Personal Mode</span>
          </div>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard
          title="My Submissions"
          value={stats?.mySubmissions.toString() || '0'}
          subtitle="Transactions created by you"
          gradient="from-emerald-500 to-teal-500"
          glassClass="glass-emerald"
          delay={0}
        />
        <StatCard
          title="My Total Approved"
          value={formatCurrency(stats?.totalDisbursed || 0)}
          subtitle="Net amount approved for you"
          gradient="from-emerald-500 to-teal-500"
          glassClass="glass-emerald"
          delay={0.1}
        />
        <StatCard
          title="My Pending"
          value={stats?.pendingCount.toString() || '0'}
          subtitle="Awaiting admin approval"
          gradient="from-amber-500 to-orange-500"
          glassClass="glass-amber"
          delay={0.2}
        />
        <StatCard
          title="Rejected"
          value={stats?.rejectedCount.toString() || '0'}
          subtitle="Needs revision or deletion"
          gradient="from-rose-500 to-pink-500"
          glassClass="glass-rose"
          delay={0.3}
        />
      </motion.div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Tax Calculator', desc: 'Quick tax estimation tool', href: '/finance/calculator', icon: '🧮', color: 'border-amber-500/20 hover:border-amber-500/40' },
          { title: 'Vendor Lookup', desc: 'Search vendor details instantly', href: '/finance/vendors', icon: '🏢', color: 'border-violet-500/20 hover:border-violet-500/40' },
          { title: 'Drafts & Pending', desc: 'Resume or fix rejected items', href: '/finance/drafts', icon: '📝', color: 'border-rose-500/20 hover:border-rose-500/40' },
        ].map((card, idx) => (
          <Link key={card.title} href={card.href}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
              whileHover={{ y: -3 }}
              className={`p-5 rounded-2xl border bg-card/70 backdrop-blur-xl transition-all duration-300 cursor-pointer group ${card.color}`}
            >
              <span className="text-2xl">{card.icon}</span>
              <h3 className="mt-3 font-bold text-foreground group-hover:text-emerald-400 transition-colors">{card.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Spending Chart */}
      <SpendingChart data={monthlyData} />

      {/* Recent Transactions (compact — top 5) */}
      <MyTransactions transactions={recentTxns} />
    </div>
  );
}
