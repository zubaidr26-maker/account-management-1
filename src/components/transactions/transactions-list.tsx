'use client';

import { useState } from 'react';
import { 
  Plus, 
  Search, 
  Download,
  Filter,
  Eye,
  Trash2,
  Calendar,
  Building2,
  MoreVertical
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Card, CardContent } from '@/components/ui/card';
import { Transaction } from '@/types/database.types';
import { formatCurrency, formatDate, getPaymentModeLabel } from '@/lib/utils/helpers';
import { deleteTransaction } from '@/lib/actions/transactions';
import { exportToExcel } from '@/lib/utils/export';
import { cn } from '@/lib/utils';

export function TransactionsList({ initialTransactions }: { initialTransactions: Transaction[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [transactions, setTransactions] = useState(initialTransactions);
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredTransactions = transactions.filter(txn => {
    const matchesSearch = 
      txn.transaction_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.vendor?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.purpose.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || txn.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: string, refNo: string) => {
    if (!confirm(`Are you sure you want to delete transaction ${refNo}?`)) return;
    
    try {
      await deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      toast.success('Transaction deleted successfully');
    } catch (error) {
      toast.error('Failed to delete transaction');
    }
  };

  const handleExportExcel = () => {
    const data = filteredTransactions.map(t => ({
      'Ref No': t.transaction_no,
      'Date': formatDate(t.transaction_date),
      'Vendor': t.vendor?.name,
      'Purpose': t.purpose,
      'Mode': getPaymentModeLabel(t.payment_mode as any),
      'Gross Amount': t.amount,
      'Tax': (t.income_tax || 0) + (t.sales_tax || 0) + (t.tax_amount || 0),
      'Net Payment': t.net_payment,
      'Status': t.status
    }));
    exportToExcel(data, 'Transactions_Register');
    toast.success('Spreadsheet exported');
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Volume', value: transactions.length, icon: Building2, color: 'text-blue-400', glass: 'glass-blue' },
          { label: 'Pending Approval', value: transactions.filter(t => t.status === 'pending').length, icon: Calendar, color: 'text-amber-400', glass: 'glass-amber' },
          { label: 'Approved', value: transactions.filter(t => t.status === 'approved').length, icon: Building2, color: 'text-emerald-400', glass: 'glass-emerald' },
          { label: 'Rejected', value: transactions.filter(t => t.status === 'rejected').length, icon: Trash2, color: 'text-rose-400', glass: 'glass-rose' },
        ].map((stat, i) => (
          <Card key={i} className={cn("glass-card overflow-hidden", stat.glass)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">{stat.label}</p>
                <p className="text-xl font-bold text-foreground mt-1">{stat.value}</p>
              </div>
              <stat.icon className={cn("h-6 w-6 opacity-30", stat.color)} />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search transactions..." 
            className="pl-10 bg-muted/50 border-border text-foreground h-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <Button
              key={status}
              variant="outline"
              size="sm"
              className={cn(
                "h-9 capitalize rounded-full border-border",
                statusFilter === status 
                  ? "bg-blue-600 text-foreground border-blue-500" 
                  : "bg-muted/50 text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </Button>
          ))}
          <Button variant="outline" size="sm" className="h-9 ml-auto bg-muted/50 border-border text-foreground" onClick={handleExportExcel}>
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      <div className="glass-card rounded-2xl border-border overflow-hidden bg-muted/50 backdrop-blur-xl">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-bold text-[10px] uppercase text-muted-foreground pl-6 w-24">Date</TableHead>
              <TableHead className="font-bold text-[10px] uppercase text-muted-foreground">Ref No</TableHead>
              <TableHead className="font-bold text-[10px] uppercase text-muted-foreground">Vendor</TableHead>
              <TableHead className="font-bold text-[10px] uppercase text-muted-foreground">Purpose</TableHead>
              <TableHead className="font-bold text-[10px] uppercase text-muted-foreground text-right">Amount</TableHead>
              <TableHead className="font-bold text-[10px] uppercase text-muted-foreground text-center">Status</TableHead>
              <TableHead className="pr-6 text-right w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-40 text-center py-10">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Filter className="h-10 w-10 mb-4 opacity-10" />
                    <p className="font-semibold">No transactions match your criteria</p>
                    <p className="text-sm mt-1">Try resetting your search or filters</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredTransactions.map((txn, idx) => (
                <motion.tr
                  key={txn.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className="border-border hover:bg-accent/50 transition-colors group"
                >
                  <TableCell className="pl-6 text-xs text-muted-foreground font-mono">
                    {formatDate(txn.transaction_date)}
                  </TableCell>
                  <TableCell className="font-bold text-foreground text-xs font-mono group-hover:text-blue-400 transition-colors">
                    {txn.transaction_no}
                  </TableCell>
                  <TableCell className="text-sm text-foreground">
                    {txn.vendor?.name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                    {txn.purpose}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-foreground text-sm">
                    {formatCurrency(txn.net_payment)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className={cn(
                      "text-[10px] uppercase font-bold tracking-widest h-5",
                      txn.status === 'approved' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' :
                      txn.status === 'pending' ? 'border-amber-500/30 text-amber-400 bg-amber-500/5' :
                      'border-rose-500/30 text-rose-400 bg-rose-500/5'
                    )}>
                      {txn.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-full flex items-center justify-center outline-none border-none">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40 glass-card bg-card border-border text-foreground">
                        <Link href={`/transactions/${txn.id}`}>
                          <DropdownMenuItem className="cursor-pointer gap-2 hover:bg-muted/50">
                            <Eye className="h-4 w-4 text-blue-400" /> View Details
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem 
                          className="cursor-pointer gap-2 text-rose-400 hover:bg-rose-500/10 focus:text-rose-400"
                          onClick={() => handleDelete(txn.id, txn.transaction_no)}
                        >
                          <Trash2 className="h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
