'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { TransactionForm } from '@/components/forms/transaction-form';

export default function FinanceNewTransactionPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-2">
        <Link href="/finance">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground hover:bg-muted/50 pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Workspace
          </Button>
        </Link>
      </div>

      <PageHeader
        title="Submit Transaction Request"
        description="Fill out the form below to submit a payment or disbursement request. It will be sent to the admin for review and approval."
      />

      <TransactionForm returnUrl="/finance/transactions" />
    </div>
  );
}
