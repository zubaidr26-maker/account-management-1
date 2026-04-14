'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Calendar, 
  ChevronRight, 
  CreditCard, 
  FileText, 
  Info, 
  Loader2, 
  Save, 
  Send, 
  Upload, 
  Wallet,
  X,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';
import { getVendors } from '@/lib/actions/vendors';
import { createTransaction } from '@/lib/actions/transactions';
import { Vendor } from '@/types/database.types';

import { transactionSchema, type TransactionFormInput } from '@/lib/validations/schemas';
import { calculateTax, formatCurrency } from '@/lib/utils/helpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export function TransactionForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taxDetails, setTaxDetails] = useState({
    withholdingTax: 0,
    incomeTax: 0,
    salesTax: 0,
    totalTax: 0,
    netPayment: 0,
  });
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoadingVendors, setIsLoadingVendors] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<TransactionFormInput>({
    resolver: zodResolver(transactionSchema) as any,
    defaultValues: {
      transaction_date: new Date().toISOString().split('T')[0],
      payment_mode: 'online',
      amount: 0,
      vendor_id: '',
      purpose: '',
      description: '',
      withholding_tax_rate: 0,
      income_tax: 0,
      sales_tax: 0,
    },
  });

  // Watch fields for auto-calculation
  const amount = useWatch({ control, name: 'amount' });
  const whtRate = useWatch({ control, name: 'withholding_tax_rate' });
  const itRate = useWatch({ control, name: 'income_tax' });
  const stRate = useWatch({ control, name: 'sales_tax' });
  const paymentMode = useWatch({ control, name: 'payment_mode' });

  useEffect(() => {
    const calc = calculateTax(
      Number(amount) || 0,
      Number(whtRate) || 0,
      Number(itRate) || 0,
      Number(stRate) || 0
    );
    setTaxDetails(calc);
  }, [amount, whtRate, itRate, stRate]);

  useEffect(() => {
    async function fetchVendors() {
      try {
        const data = await getVendors();
        setVendors(data);
      } catch (error) {
        toast.error('Failed to load vendors');
      } finally {
        setIsLoadingVendors(false);
      }
    }
    fetchVendors();
  }, []);

  const onSubmit = async (data: TransactionFormInput) => {
    setIsSubmitting(true);
    try {
      await createTransaction({
        ...data,
        tax_amount: taxDetails.totalTax,
        net_payment: taxDetails.netPayment,
      } as any);
      
      toast.success('Transaction submitted for approval');
      router.push('/transactions');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Side: General Info & Payment Details */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card border-white/10 bg-white/5 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-400" /> General Information
              </CardTitle>
              <CardDescription className="text-slate-400">Basic transaction details and purpose of payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-slate-300">Transaction Date</Label>
                  <Input 
                    type="date" 
                    className="bg-white/5 border-white/10 text-white" 
                    {...register('transaction_date')}
                  />
                  {errors.transaction_date && <p className="text-xs text-red-500">{errors.transaction_date.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Vendor / Service Provider</Label>
                  <Select onValueChange={(val) => setValue('vendor_id', val as string)}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue placeholder={isLoadingVendors ? "Loading vendors..." : "Select Vendor"} />
                    </SelectTrigger>
                    <SelectContent className="bg-[#111a2e] border-white/10 text-white">
                      {vendors.map(vendor => (
                        <SelectItem key={vendor.id} value={vendor.id}>
                          {vendor.name} {vendor.ntn_number ? `(NTN: ${String(vendor.ntn_number)})` : ''}
                        </SelectItem>
                      ))}
                      {vendors.length === 0 && !isLoadingVendors && (
                        <div className="p-2 text-xs text-slate-500 text-center">No vendors found. Add one in Vendors section.</div>
                      )}
                    </SelectContent>
                  </Select>
                  {errors.vendor_id && <p className="text-xs text-red-500">{errors.vendor_id.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Purpose of Payment</Label>
                <Input 
                  placeholder="e.g. IT Equipment Purchase, Monthly Rent..." 
                  className="bg-white/5 border-white/10 text-white"
                  {...register('purpose')}
                />
                {errors.purpose && <p className="text-xs text-red-500">{errors.purpose.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Detailed Description</Label>
                <Textarea 
                  placeholder="Additional context or breakdown of the payment..." 
                  className="bg-white/5 border-white/10 text-white min-h-[100px]"
                  {...register('description')}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/10 bg-white/5 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                <Wallet className="h-5 w-5 text-emerald-400" /> Payment & Financials
              </CardTitle>
              <CardDescription className="text-slate-400">Mode of payment and gross amount before taxes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-slate-300">Payment Mode</Label>
                  <Select onValueChange={(val) => setValue('payment_mode', val as any)} defaultValue="online">
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue placeholder="Select Mode" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#111a2e] border-white/10 text-white">
                      <SelectItem value="online">Online Transfer</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="draft">Bank Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Gross Amount (PKR)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm">Rs.</span>
                    <Input 
                      type="number" 
                      step="0.01"
                      className="pl-10 bg-white/5 border-white/10 text-white font-mono text-lg"
                      placeholder="0.00"
                      {...register('amount', { valueAsNumber: true })}
                    />
                  </div>
                  {errors.amount && <p className="text-xs text-red-500">{errors.amount.message}</p>}
                </div>
              </div>

              {/* Conditional Fields */}
              <AnimatePresence mode="wait">
                {paymentMode === 'cheque' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 overflow-hidden"
                  >
                    <div className="space-y-2">
                      <Label className="text-slate-300">Cheque No.</Label>
                      <Input placeholder="XXXX-XXXX" className="bg-white/5 border-white/10 text-white" {...register('cheque_no')} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">Cheque Date</Label>
                      <Input type="date" className="bg-white/5 border-white/10 text-white" {...register('cheque_date')} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">Bank Name</Label>
                      <Input placeholder="e.g. HBL, Alfalah" className="bg-white/5 border-white/10 text-white" {...register('bank_name')} />
                    </div>
                  </motion.div>
                )}
                {paymentMode !== 'cash' && paymentMode !== 'cheque' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 overflow-hidden"
                  >
                    <div className="space-y-2">
                      <Label className="text-slate-300">Reference / Trace No.</Label>
                      <Input placeholder="TXN Ref No." className="bg-white/5 border-white/10 text-white" {...register('reference_no')} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">Bank Name</Label>
                      <Input placeholder="e.g. Standard Chartered" className="bg-white/5 border-white/10 text-white" {...register('bank_name')} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/10 bg-white/5 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                <Upload className="h-5 w-5 text-indigo-400" /> Supporting Documents
              </CardTitle>
              <CardDescription className="text-slate-400">Upload invoices, receipts, or approval proof (PDF/Img)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 bg-white/[0.02] hover:bg-white/[0.04] transition-colors cursor-pointer group">
                <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="h-6 w-6 text-indigo-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-white">Click to upload or drag and drop</p>
                  <p className="text-xs text-slate-500 mt-1">PDF, PNG, JPG (Max 5MB)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Tax Summary (Sticky) */}
        <div className="space-y-8">
          <Card className="glass-card border-white/10 bg-white/5 backdrop-blur-xl lg:sticky lg:top-8 overflow-hidden">
            <div className="h-2 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white">Tax Calculation</CardTitle>
              <CardDescription className="text-slate-400">Automated tax deduction breakdown</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Withholding Tax (%)</Label>
                    <span className="text-xs font-bold text-blue-400">{whtRate || 0}%</span>
                  </div>
                  <Input 
                    type="number" 
                    step="0.01" 
                    className="h-9 bg-white/5 border-white/10 text-white" 
                    {...register('withholding_tax_rate', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Income Tax (%)</Label>
                    <span className="text-xs font-bold text-amber-400">{itRate || 0}%</span>
                  </div>
                  <Input 
                    type="number" 
                    step="0.01" 
                    className="h-9 bg-white/5 border-white/10 text-white" 
                    {...register('income_tax', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sales Tax (%)</Label>
                    <span className="text-xs font-bold text-emerald-400">{stRate || 0}%</span>
                  </div>
                  <Input 
                    type="number" 
                    step="0.01" 
                    className="h-9 bg-white/5 border-white/10 text-white" 
                    {...register('sales_tax', { valueAsNumber: true })}
                  />
                </div>
              </div>

              <Separator className="bg-white/5" />

              <div className="space-y-3 bg-black/20 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Total Deductions</span>
                  <span className="text-white font-mono font-bold">-{formatCurrency(taxDetails.totalTax)}</span>
                </div>
                <div className="flex justify-between items-center text-lg pt-2 border-t border-white/5">
                  <span className="text-white font-bold">Net Payment</span>
                  <span className="text-emerald-400 font-mono font-bold">{formatCurrency(taxDetails.netPayment)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full border-white/10 bg-white/5 text-white hover:bg-white/10"
                  disabled={isSubmitting}
                >
                  <Save className="mr-2 h-4 w-4" /> Draft
                </Button>
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" /> Submit
                    </>
                  )}
                </Button>
              </div>
              
              <div className="flex items-start gap-2 bg-blue-500/5 p-3 rounded-lg border border-blue-500/10">
                <Info className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-[10px] text-blue-100 leading-relaxed italic">
                  Net payment is auto-calculated based on Gross Amount minus all applied tax categories. 
                  Double-check bank details before submission.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
