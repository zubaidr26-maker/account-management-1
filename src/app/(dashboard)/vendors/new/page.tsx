'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { VendorForm } from '@/components/forms/vendor-form';

export default function NewVendorPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-2">
        <Link href="/vendors">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-white/5 pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Vendors
          </Button>
        </Link>
      </div>
      
      <PageHeader
        title="Register New Vendor"
        description="Add a new service provider or vendor to the system for transaction recording."
      />

      <VendorForm />
    </div>
  );
}
