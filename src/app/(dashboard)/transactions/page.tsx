import Link from 'next/link';
import { Download, Plus } from 'lucide-react';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { getTransactions } from '@/lib/actions/transactions';
import { TransactionsList } from '@/components/transactions/transactions-list';
import { Transaction } from '@/types/database.types';

export const dynamic = 'force-dynamic';

export default async function TransactionsRegisterPage() {
  const transactions = (await getTransactions()) as unknown as Transaction[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions Register"
        description="Manage all financial disbursements and payment records."
      >
        <div className="flex items-center gap-2">
          <Link href="/transactions/new">
            <Button className="h-10 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-foreground shadow-lg shadow-blue-500/20">
              <Plus className="mr-2 h-4 w-4" /> New Transaction
            </Button>
          </Link>
        </div>
      </PageHeader>

      <TransactionsList initialTransactions={transactions} />
    </div>
  );
}
