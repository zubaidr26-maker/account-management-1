'use client';

import { useState, useEffect } from 'react';
import { Loader2, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

import { useSession } from 'next-auth/react';
import { PageHeader } from '@/components/shared/page-header';
import { MyTransactions } from '@/components/finance/my-transactions';
import { getMyRecentTransactions } from '@/lib/actions/finance';
import { Button } from '@/components/ui/button';

export default function FinanceTransactionsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const userId = user?.id;
        if (!userId) return;
        // Always load only this user's own transactions — no admin visibility here
        const data = await getMyRecentTransactions(userId, 50);
        setTransactions(data);
      } catch (err) {
        toast.error('Failed to load transactions');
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
        title="My Submissions"
        description="All transactions you have submitted — track their status and payment amounts."
      >
        <Link href="/finance/new-transaction">
          <Button className="h-10 bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-90 text-foreground shadow-lg shadow-emerald-500/20">
            <PlusCircle className="mr-2 h-4 w-4" /> New Request
          </Button>
        </Link>
      </PageHeader>
      <MyTransactions transactions={transactions} />
    </div>
  );
}
