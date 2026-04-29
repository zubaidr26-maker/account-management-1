import Link from 'next/link';

import { StatCard } from '@/components/shared/stat-card';
import { PageHeader } from '@/components/shared/page-header';
import { getDashboardStats } from '@/lib/actions/dashboard';
import { formatCurrency } from '@/lib/utils/helpers';
import { Button } from '@/components/ui/button';
import { DashboardCharts } from '@/components/dashboard/dashboard-charts';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  const { 
    totalTransactions, 
    totalDisbursed, 
    totalTaxDeducted, 
    pendingApprovals,
  } = stats;

  return (
    <div className="space-y-8 pb-10">
      <PageHeader 
        title="Admin Control Center" 
        description="Global organization-wide financial monitoring and system administration."
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 px-3 py-1.5">
            <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500">Global Oversight</span>
          </div>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Transactions"
          value={formatCurrency(totalTransactions)}
          subtitle="Total volume this year"
          trend={{ value: 12.5, label: 'vs last month' }}
          gradient="from-blue-500 to-cyan-500"
          glassClass="glass-blue"
          delay={0}
        />
        <StatCard
          title="Total Disbursed"
          value={formatCurrency(totalDisbursed)}
          subtitle="Net payments processed"
          trend={{ value: 8.2, label: 'vs last month' }}
          gradient="from-emerald-500 to-teal-500"
          glassClass="glass-emerald"
          delay={0.1}
        />
        <StatCard
          title="Tax Deducted"
          value={formatCurrency(totalTaxDeducted)}
          subtitle="Withholding, Sales, Income"
          trend={{ value: 4.1, label: 'vs last month' }}
          gradient="from-amber-500 to-orange-500"
          glassClass="glass-amber"
          delay={0.2}
        />
        <StatCard
          title="Pending Approvals"
          value={pendingApprovals.toString()}
          subtitle="Requires immediate action"
          trend={{ value: -15.4, label: 'backlog reduced' }}
          gradient="from-rose-500 to-pink-500"
          glassClass="glass-rose"
          delay={0.3}
        />
      </div>

      <DashboardCharts stats={stats} />
    </div>
  );
}
