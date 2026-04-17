'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { TransactionForm } from '@/components/forms/transaction-form';

export default function NewTransactionPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-2">
        <Link href="/transactions">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground hover:bg-muted/50 pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Transactions
          </Button>
        </Link>
      </div>
      
      <PageHeader
        title="Create New Transaction"
        description="Fill out the form below to record a new disbursement. The request will be sent to the admin for approval."
      />

      <TransactionForm />
    </div>
  );
}
