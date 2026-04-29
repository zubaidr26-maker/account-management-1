'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/shared/page-header';
import { VendorLookup } from '@/components/finance/vendor-lookup';
import { getVendors } from '@/lib/actions/vendors';
import type { Vendor } from '@/types/database.types';

export default function FinanceVendorsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const data = await getVendors();
        setVendors(data);
      } catch (err) {
        toast.error('Failed to load vendors');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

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
        title="Vendor Lookup"
        description="Search vendors by name, NTN, or contact person to quickly find details."
      />
      <VendorLookup vendors={vendors} />
    </div>
  );
}
