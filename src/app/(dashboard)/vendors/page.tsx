import Link from 'next/link';
import { Plus } from 'lucide-react';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { getVendors } from '@/lib/actions/vendors.server';
import { VendorsList } from '@/components/vendors/vendors-list';

export const dynamic = 'force-dynamic';

export default async function VendorsPage() {
  const vendors = await getVendors();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors & Partners"
        description="Manage service providers and vendor information including tax and bank details."
      >
        <Link href="/vendors/new">
          <Button className="h-10 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-foreground shadow-lg shadow-blue-500/20">
            <Plus className="mr-2 h-4 w-4" /> Add Vendor
          </Button>
        </Link>
      </PageHeader>

      <VendorsList initialVendors={vendors} />
    </div>
  );
}
