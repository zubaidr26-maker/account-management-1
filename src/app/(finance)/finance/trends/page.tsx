'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { useSession } from 'next-auth/react';
import { PageHeader } from '@/components/shared/page-header';
import { SpendingChart } from '@/components/finance/spending-chart';
import { getMonthlySpending, type MonthlySpending } from '@/lib/actions/finance';

export default function FinanceTrendsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [isLoading, setIsLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState<MonthlySpending[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const userId = user?.id;
        if (!userId) return;
        
        // Always load only this user's own spending trends
        const data = await getMonthlySpending(userId);
        setMonthlyData(data);
      } catch (err) {
        console.error('Trends error:', err);
        toast.error('Failed to load spending data');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Spending Trends"
        description="Your approved disbursement trend over the last 6 months."
      />
      <SpendingChart data={monthlyData} />
    </div>
  );
}
