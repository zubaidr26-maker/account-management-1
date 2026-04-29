'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar, 
  Building2, 
  Hash, 
  CreditCard, 
  Banknote, 
  FileText, 
  User, 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Download, 
  Trash2,
  AlertCircle,
  Loader2,
  Paperclip,
  Eye,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { getTransactionById, updateTransactionStatus, deleteTransaction } from '@/lib/actions/transactions';
import { getOrganizationSettings } from '@/lib/actions/settings';
import { formatCurrency, formatDate, getPaymentModeLabel } from '@/lib/utils/helpers';
import { exportTransactionsPDF } from '@/lib/utils/export';
import { Transaction } from '@/types/database.types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TransactionDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [showApprovalBox, setShowApprovalBox] = useState(false);
  const [orgSettings, setOrgSettings] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [txnData, orgData] = await Promise.all([
          getTransactionById(id),
          getOrganizationSettings().catch(() => null)
        ]);
        setTransaction(txnData);
        setOrgSettings(orgData);
      } catch (error) {
        toast.error('Transaction not found');
        router.push('/transactions');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id, router]);

  const handleStatusUpdate = async (status: 'approved' | 'rejected') => {
    setIsActionLoading(true);
    try {
      await updateTransactionStatus(id, status, remarks);
      toast.success(`Transaction ${status} successfully`);
      // Reload data
      const updated = await getTransactionById(id);
      setTransaction(updated);
      setShowApprovalBox(false);
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTransaction(id);
      toast.success('Transaction deleted');
      router.push('/transactions');
    } catch (error) {
      toast.error('Failed to delete transaction');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!transaction) return null;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => router.back()}
          className="h-10 w-10 border-border bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground font-mono">{transaction.transaction_no}</h1>
            <StatusBadge status={transaction.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Created on {formatDate(transaction.created_at)} by {transaction.creator?.full_name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="h-10 border-border bg-muted/50 text-foreground hover:bg-muted"
            onClick={() => exportTransactionsPDF([transaction], `Transaction_${transaction.transaction_no}`, orgSettings)}
          >
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger 
              render={
                <Button variant="ghost" className="h-10 text-red-400 hover:text-red-300 hover:bg-red-500/10">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
              }
            />
            <AlertDialogContent className="glass-card border-border bg-card text-foreground">
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  This action cannot be undone. This will permanently delete the transaction record
                  from the system and logs.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-muted/50 border-border text-foreground hover:bg-muted">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-red-600 text-foreground hover:bg-red-500 border-none">
                  Delete Transaction
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Primary Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Transaction Particulars</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">{transaction.purpose}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {transaction.description || "No additional description provided."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                      <Building2 className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-muted-foreground tracking-tighter">Vendor</p>
                      <p className="text-sm font-bold text-foreground">{transaction.vendor?.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                      <Calendar className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-muted-foreground tracking-tighter">Bill Date</p>
                      <p className="text-sm font-bold text-foreground">{formatDate(transaction.transaction_date)}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                      <CreditCard className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black text-muted-foreground tracking-tighter">Payment Mode</p>
                      <p className="text-sm font-bold text-foreground capitalize">{getPaymentModeLabel(transaction.payment_mode)}</p>
                    </div>
                  </div>

                  {transaction.payment_mode === 'cheque' && (
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
                        <Hash className="h-5 w-5 text-violet-400" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-black text-muted-foreground tracking-tighter">Cheque No</p>
                        <p className="text-sm font-bold text-foreground">{transaction.cheque_no}</p>
                      </div>
                    </div>
                  )}

                  {transaction.reference_no && (
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                        <FileText className="h-5 w-5 text-sky-400" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-black text-muted-foreground tracking-tighter">Ref No</p>
                        <p className="text-sm font-bold text-foreground">{transaction.reference_no}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tax Breakdown Table */}
          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Financial Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="text-sm">Gross Bill Amount</span>
                  <span className="font-mono font-bold text-foreground">{formatCurrency(transaction.amount)}</span>
                </div>
                
                <Separator className="bg-muted/50" />
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[13px] text-muted-foreground">
                    <span>Income Tax ({transaction.income_tax}% of gross)</span>
                    <span className="font-mono">-{formatCurrency((transaction.amount * transaction.income_tax) / 100)}</span>
                  </div>
                  <div className="flex justify-between items-center text-[13px] text-muted-foreground">
                    <span>Sales Tax ({transaction.sales_tax}% of gross)</span>
                    <span className="font-mono">-{formatCurrency((transaction.amount * transaction.sales_tax) / 100)}</span>
                  </div>
                  <div className="flex justify-between items-center text-[13px] text-muted-foreground">
                    <span>Withholding Tax ({transaction.withholding_tax_rate}% deduction)</span>
                    <span className="font-mono">-{formatCurrency((transaction.amount * transaction.withholding_tax_rate) / 100)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-blue-500/5 p-4 rounded-xl border border-blue-500/10 mt-6">
                  <div className="flex flex-col">
                    <span className="text-blue-400 font-black uppercase text-[10px] tracking-widest">Net Payable Amount</span>
                    <span className="text-muted-foreground text-[10px]">After all deductions</span>
                  </div>
                  <span className="text-2xl font-black text-foreground font-mono">{formatCurrency(transaction.net_payment)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Status & Timeline */}
        <div className="space-y-6">
          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl overflow-hidden">
            <CardHeader className="bg-accent/30 border-b border-border">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Processing Status</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center gap-4">
                {transaction.status === 'approved' ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                ) : transaction.status === 'rejected' ? (
                  <XCircle className="h-6 w-6 text-red-500" />
                ) : (
                  <Clock className="h-6 w-6 text-amber-500 animate-pulse" />
                )}
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground capitalize">{transaction.status}</span>
                  <span className="text-xs text-muted-foreground">Current workflow state</span>
                </div>
              </div>

              {transaction.status === 'pending' && !showApprovalBox && (
                <div className="flex flex-col gap-2">
                  <Button 
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-foreground font-bold"
                    onClick={() => setShowApprovalBox(true)}
                  >
                    Action Transaction
                  </Button>
                </div>
              )}

              <AnimatePresence>
                {showApprovalBox && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <Separator className="bg-muted/50" />
                    <div className="space-y-2">
                      <Label className="text-muted-foreground text-xs">Approver Remarks</Label>
                      <Textarea 
                        placeholder="e.g. Verified against invoice #123..."
                        className="bg-muted/50 border-border text-foreground min-h-[80px]"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        variant="outline" 
                        className="border-red-500/30 text-red-400 hover:bg-red-500/10 font-bold"
                        onClick={() => handleStatusUpdate('rejected')}
                        disabled={isActionLoading}
                      >
                        Reject
                      </Button>
                      <Button 
                        className="bg-emerald-600 hover:bg-emerald-500 text-foreground font-bold"
                        onClick={() => handleStatusUpdate('approved')}
                        disabled={isActionLoading}
                      >
                        Approve
                      </Button>
                    </div>
                    <Button 
                      variant="ghost" 
                      className="w-full text-muted-foreground hover:text-foreground" 
                      size="sm"
                      onClick={() => setShowApprovalBox(false)}
                    >
                      Cancel
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {transaction.remarks && (
                <div className="p-4 rounded-xl bg-accent/30 border border-border space-y-2">
                  <p className="text-[10px] uppercase font-black text-muted-foreground tracking-tighter flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> System Remarks
                  </p>
                  <p className="text-xs text-muted-foreground italic">"{transaction.remarks}"</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Supporting Documents Section */}
          {transaction.document_url && (
            <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl overflow-hidden">
              <CardHeader className="bg-indigo-500/5 border-b border-border">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                  <Paperclip className="h-3.5 w-3.5" /> Supporting Documents
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="p-3 rounded-xl bg-accent/30 border border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                      <FileText className="h-5 w-5 text-indigo-400" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] font-bold text-foreground truncate max-w-[120px]">
                        {transaction.document_url}
                      </span>
                      <span className="text-[9px] text-muted-foreground uppercase font-black tracking-tighter">Attachment</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2 text-[10px] bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                      onClick={() => {
                        const url = transaction.document_url?.startsWith('http') 
                          ? transaction.document_url 
                          : `/${transaction.document_url}`;
                        window.open(url, '_blank');
                      }}
                    >
                      <Eye className="h-3 w-3 mr-1" /> View
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2 text-[10px] bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                      onClick={() => {
                        const url = transaction.document_url?.startsWith('http') 
                          ? transaction.document_url 
                          : `/${transaction.document_url}`;
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = transaction.document_url || 'document';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                    >
                      <Download className="h-3 w-3 mr-1" /> Save
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Audit Timeline */}
          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Audit Trail</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5" />
                  <div className="h-full w-0.5 bg-muted/50" />
                </div>
                <div className="flex-1 pb-6">
                  <p className="text-xs font-bold text-foreground">Record Created</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{formatDate(transaction.created_at)}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <User className="h-3 w-3 text-slate-600" />
                    <span className="text-[11px] text-muted-foreground">{transaction.creator?.full_name}</span>
                  </div>
                </div>
              </div>

              {transaction.status !== 'pending' && (
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`h-2 w-2 rounded-full ${transaction.status === 'approved' ? 'bg-emerald-500' : 'bg-red-500'} mt-1.5`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-foreground">Workflow {transaction.status === 'approved' ? 'Completed' : 'Terminated'}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{transaction.approved_at ? formatDate(transaction.approved_at) : 'N/A'}</p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <UserCheck className="h-3 w-3 text-slate-600" />
                      <span className="text-[11px] text-muted-foreground">{transaction.approver?.full_name || 'System Auto'}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
