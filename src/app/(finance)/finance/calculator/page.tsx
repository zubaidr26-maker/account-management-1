'use client';

import { PageHeader } from '@/components/shared/page-header';
import { TaxCalculator } from '@/components/finance/tax-calculator';

export default function FinanceCalculatorPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tax Calculator"
        description="Estimate tax deductions before creating a transaction. No data is saved."
      />
      <div className="max-w-xl">
        <TaxCalculator />
      </div>
    </div>
  );
}
