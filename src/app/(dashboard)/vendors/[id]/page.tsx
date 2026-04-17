'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { VendorForm } from '@/components/forms/vendor-form';
import { getVendorDetails } from '@/lib/actions/vendors';
import { Vendor } from '@/types/database.types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditVendorPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getVendorDetails(id);
        setVendor(data);
      } catch (error) {
        toast.error('Vendor not found');
        router.push('/vendors');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!vendor) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-2">
        <Link href="/vendors">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground hover:bg-muted/50 pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Vendors
          </Button>
        </Link>
      </div>
      
      <PageHeader
        title={`Edit Vendor: ${vendor.name}`}
        description="Update the vendor details and bank information below."
      />

      <VendorForm initialData={vendor} />
    </div>
  );
}
