'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { useSession } from 'next-auth/react';
import { PageHeader } from '@/components/shared/page-header';
import { DraftManagement } from '@/components/finance/draft-management';
import { QuickActions } from '@/components/finance/quick-actions';
import { getMyDrafts, type DraftTransaction } from '@/lib/actions/finance';

export default function FinanceDraftsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [isLoading, setIsLoading] = useState(true);
  const [drafts, setDrafts] = useState<DraftTransaction[]>([]);




  useEffect(() => {
    async function load() {
      try {
        if (user?.id) {
          const data = await getMyDrafts(user.id);
          setDrafts(data);
        }
      } catch (err) {
        toast.error('Failed to load drafts');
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
        title="Drafts & Pending"
        description="Transactions that were saved as drafts or rejected — resume editing or discard."
      />

      <DraftManagement initialDrafts={drafts} />

    </div>
  );
}
