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
        title="Financial Overview" 
        description="Monitor real-time transactions, dispersal trends, and approval status."
      >
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium bg-muted/50 px-3 py-1.5 rounded-lg border border-border uppercase tracking-wider">
            FY 2025-26
          </span>
          <Link href="/reports">
            <Button variant="outline" className="h-10 border-border bg-muted/50 text-foreground hover:bg-muted">
              Export Report
            </Button>
          </Link>
          <Link href="/transactions/new">
            <Button className="h-10 bg-gradient-to-r from-blue-600 to-teal-500 text-foreground shadow-lg shadow-blue-500/20">
              Create Transaction
            </Button>
          </Link>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Transactions"
          value={formatCurrency(totalTransactions)}
          subtitle="Total volume this year"
          icon="arrow-right-left"
          trend={{ value: 12.5, label: 'vs last month' }}
          gradient="from-blue-500 to-cyan-500"
          glassClass="glass-blue"
          delay={0}
        />
        <StatCard
          title="Total Disbursed"
          value={formatCurrency(totalDisbursed)}
          subtitle="Net payments processed"
          icon="banknote"
          trend={{ value: 8.2, label: 'vs last month' }}
          gradient="from-emerald-500 to-teal-500"
          glassClass="glass-emerald"
          delay={0.1}
        />
        <StatCard
          title="Tax Deducted"
          value={formatCurrency(totalTaxDeducted)}
          subtitle="Withholding, Sales, Income"
          icon="receipt"
          trend={{ value: 4.1, label: 'vs last month' }}
          gradient="from-amber-500 to-orange-500"
          glassClass="glass-amber"
          delay={0.2}
        />
        <StatCard
          title="Pending Approvals"
          value={pendingApprovals.toString()}
          subtitle="Requires immediate action"
          icon="clock"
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
