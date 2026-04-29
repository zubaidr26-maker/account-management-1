'use client';

import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, ExternalLink, Filter } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/utils/helpers';
import { cn } from '@/lib/utils';

import { Transaction } from '@/types/database.types';

const statusStyles: Record<string, string> = {
  approved: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5',
  pending: 'border-amber-500/30 text-amber-400 bg-amber-500/5',
  rejected: 'border-rose-500/30 text-rose-400 bg-rose-500/5',
  draft: 'border-slate-500/30 text-muted-foreground bg-slate-500/5',
};

export function MyTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-400" />
            My Recent Transactions
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Your latest submissions and their approval status
          </CardDescription>
        </div>
        <Link href="/transactions">
          <Button variant="outline" size="sm" className="gap-2 border-border bg-muted/50 text-foreground hover:bg-muted text-xs">
            View All <ExternalLink className="h-3 w-3" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <Filter className="h-10 w-10 mb-3 opacity-20" />
            <p className="text-sm font-medium">No transactions yet</p>
            <p className="text-xs mt-1">Your submitted transactions will appear here</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="font-bold text-[10px] uppercase text-muted-foreground pl-6">Date</TableHead>
                <TableHead className="font-bold text-[10px] uppercase text-muted-foreground">Ref No</TableHead>
                <TableHead className="font-bold text-[10px] uppercase text-muted-foreground">Vendor</TableHead>
                <TableHead className="font-bold text-[10px] uppercase text-muted-foreground">Purpose</TableHead>
                <TableHead className="font-bold text-[10px] uppercase text-muted-foreground text-right">Net Amount</TableHead>
                <TableHead className="font-bold text-[10px] uppercase text-muted-foreground text-center pr-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((txn, idx) => (
                <motion.tr
                  key={txn.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-border hover:bg-accent/50 transition-colors group cursor-pointer"
                  onClick={() => window.location.href = `/transactions/${txn.id}`}
                >
                  <TableCell className="pl-6 text-xs text-muted-foreground font-mono">
                    {formatDate(txn.transaction_date)}
                  </TableCell>
                  <TableCell className="font-bold text-foreground text-xs font-mono group-hover:text-blue-400 transition-colors">
                    {txn.transaction_no}
                  </TableCell>
                  <TableCell className="text-sm text-foreground">
                    {txn.vendor?.name || 'N/A'}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                    {txn.purpose}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-foreground text-sm">
                    {formatCurrency(txn.net_payment)}
                  </TableCell>
                  <TableCell className="text-center pr-6">
                    <Badge variant="outline" className={cn(
                      "text-[10px] uppercase font-bold tracking-widest h-5",
                      statusStyles[txn.status] || statusStyles.draft
                    )}>
                      {txn.status}
                    </Badge>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
