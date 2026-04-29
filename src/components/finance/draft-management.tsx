'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, AlertCircle, FileX2, PartyPopper } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils/helpers';
import { deleteTransaction } from '@/lib/actions/transactions';
import type { DraftTransaction } from '@/lib/actions/finance';

export function DraftManagement({ initialDrafts }: { initialDrafts: DraftTransaction[] }) {
  const [drafts, setDrafts] = useState(initialDrafts);

  const handleDelete = async (id: string, refNo: string) => {
    if (!confirm(`Delete draft "${refNo}"? This cannot be undone.`)) return;
    try {
      await deleteTransaction(id);
      setDrafts(prev => prev.filter(d => d.id !== id));
      toast.success('Draft deleted');
    } catch {
      toast.error('Failed to delete draft');
    }
  };

  if (drafts.length === 0) {
    return (
      <Card className="glass-card">
        <CardContent className="py-12 flex flex-col items-center justify-center text-center">
          <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
            <PartyPopper className="h-7 w-7 text-emerald-400" />
          </div>
          <p className="font-bold text-foreground">All caught up!</p>
          <p className="text-xs text-muted-foreground mt-1">No drafts or rejected transactions need your attention</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
          <FileX2 className="h-5 w-5 text-amber-400" />
          Drafts & Rejected
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Transactions that need your attention — resume editing or delete
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {drafts.map((draft, idx) => (
          <motion.div
            key={draft.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="flex items-center justify-between p-4 rounded-xl border border-border bg-accent/30 hover:bg-accent/50 transition-colors group"
          >
            <div className="flex-1 min-w-0 mr-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-foreground truncate">{draft.purpose}</span>
                <Badge variant="outline" className={`text-[9px] uppercase font-bold tracking-widest h-4 ${
                  draft.status === 'rejected'
                    ? 'border-rose-500/30 text-rose-400 bg-rose-500/5'
                    : 'border-slate-500/30 text-muted-foreground bg-slate-500/5'
                }`}>
                  {draft.status}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="font-mono">{draft.transaction_no}</span>
                <span>•</span>
                <span>{draft.vendor?.name || 'No vendor'}</span>
                <span>•</span>
                <span className="font-mono font-bold">{formatCurrency(draft.amount)}</span>
              </div>
              {draft.status === 'rejected' && draft.remarks && (
                <div className="flex items-start gap-1.5 mt-2 text-[10px] text-rose-400/80 bg-rose-500/5 p-2 rounded-lg border border-rose-500/10">
                  <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span>Rejection reason: {draft.remarks}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link href={`/transactions/${draft.id}`}>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 border-border bg-muted/50 text-foreground hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/30 text-xs">
                  <Edit2 className="h-3 w-3" /> Resume
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0 border-border bg-muted/50 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30"
                onClick={() => handleDelete(draft.id, draft.transaction_no)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
