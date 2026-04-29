'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch, Controller } from 'react-hook-form';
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
import { getVendors, createVendor } from '@/lib/actions/vendors';
import { createTransaction } from '@/lib/actions/transactions';
import { Vendor } from '@/types/database.types';

import { transactionSchema, vendorSchema, type TransactionFormInput } from '@/lib/validations/schemas';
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
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function TransactionForm({ returnUrl = '/transactions' }: { returnUrl?: string }) {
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
  const [isAddingVendor, setIsAddingVendor] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');
  const [isCreatingVendor, setIsCreatingVendor] = useState(false);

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
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
      setValue('document_url', file.name);
      toast.success(`File "${file.name}" attached`);
    }
  };

  useEffect(() => {
    const calc = calculateTax(
      Number(amount) || 0,
      Number(whtRate) || 0,
      Number(itRate) || 0,
      Number(stRate) || 0
    );
    setTaxDetails(calc);
  }, [amount, whtRate, itRate, stRate]);

  const fetchVendors = async () => {
    try {
      setIsLoadingVendors(true);
      const data = await getVendors();
      setVendors(data);
    } catch (error) {
      toast.error('Failed to load vendors');
    } finally {
      setIsLoadingVendors(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleQuickAddVendor = async () => {
    if (!newVendorName.trim()) return;
    setIsCreatingVendor(true);
    try {
      const result = await createVendor({
        name: newVendorName,
        type: 'vendor',
        is_active: true
      });
      
      // Update local vendors list immediately so the Select component can find the new ID
      setVendors(prev => [result as Vendor, ...prev]);
      
      // Select the new vendor
      setValue('vendor_id', result.id);
      
      toast.success('Vendor added successfully');
      setIsAddingVendor(false);
      setNewVendorName('');
      
      // Refresh the full list in the background
      fetchVendors();
    } catch (error) {
      toast.error('Failed to add vendor');
    } finally {
      setIsCreatingVendor(false);
    }
  };

  const onSubmit = async (data: TransactionFormInput) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      
      // Append all base data
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      
      // Append calculated tax details
      formData.append('tax_amount', taxDetails.totalTax.toString());
      formData.append('net_payment', taxDetails.netPayment.toString());
      
      // Append the physical file for server-side processing
      if (selectedFile) {
        formData.append('document_file', selectedFile);
      }

      await createTransaction(formData);
      
      toast.success('Transaction submitted for approval');
      router.push(returnUrl);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-8">
      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
        accept=".pdf,.png,.jpg,.jpeg"
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Side: General Info & Payment Details */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-400" /> General Information
              </CardTitle>
              <CardDescription className="text-muted-foreground">Basic transaction details and purpose of payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Transaction Date</Label>
                  <Input 
                    type="date" 
                    className="bg-muted/50 border-border text-foreground" 
                    {...register('transaction_date')}
                  />
                  {errors.transaction_date && <p className="text-xs text-red-500">{errors.transaction_date.message}</p>}
                </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground">Vendor / Service Provider</Label>
                    <div className="relative">
                      <Controller
                        name="vendor_id"
                        control={control}
                        render={({ field }) => (
                          <div className="flex flex-col gap-2">
                            <Select 
                              key={`vendor-select-${vendors.length}`}
                              onValueChange={(val) => {
                                if (val === 'ADD_NEW') {
                                  setIsAddingVendor(true);
                                } else {
                                  field.onChange(val);
                                }
                              }} 
                              value={field.value}
                            >
                              <SelectTrigger className="bg-muted/50 border-border text-foreground w-full">
                                <SelectValue placeholder={isLoadingVendors ? "Loading vendors..." : "Select Vendor"} />
                              </SelectTrigger>
                              <SelectContent className="bg-card border-border text-foreground min-w-[300px] w-[var(--radix-select-trigger-width)]">
                                <SelectItem value="ADD_NEW" className="text-blue-400 font-bold border-b border-border/50 mb-1">
                                  <div className="flex items-center gap-2">
                                    <Plus className="h-3 w-3" /> Add New Vendor...
                                  </div>
                                </SelectItem>
                                {vendors.map(vendor => (
                                  <SelectItem key={vendor.id} value={vendor.id} className="text-sm">
                                    <span className="font-medium">{vendor.name}</span>
                                    {vendor.ntn_number && (
                                      <span className="ml-2 text-[10px] text-muted-foreground opacity-70">
                                        (NTN: {vendor.ntn_number})
                                      </span>
                                    )}
                                  </SelectItem>
                                ))}
                                {vendors.length === 0 && !isLoadingVendors && (
                                  <div className="p-2 text-xs text-muted-foreground text-center">No vendors found.</div>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      />
                    </div>
                    {errors.vendor_id && <p className="text-xs text-red-500">{errors.vendor_id.message}</p>}
                  </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Purpose of Payment</Label>
                <Input 
                  placeholder="e.g. IT Equipment Purchase, Monthly Rent..." 
                  className="bg-muted/50 border-border text-foreground"
                  {...register('purpose')}
                />
                {errors.purpose && <p className="text-xs text-red-500">{errors.purpose.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Detailed Description</Label>
                <Textarea 
                  placeholder="Additional context or breakdown of the payment..." 
                  className="bg-muted/50 border-border text-foreground min-h-[100px]"
                  {...register('description')}
                />
                {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                <Wallet className="h-5 w-5 text-emerald-400" /> Payment & Financials
              </CardTitle>
              <CardDescription className="text-muted-foreground">Mode of payment and gross amount before taxes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Payment Mode</Label>
                  <Select onValueChange={(val) => setValue('payment_mode', val as any)} defaultValue="online">
                    <SelectTrigger className="bg-muted/50 border-border text-foreground">
                      <SelectValue placeholder="Select Mode" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border text-foreground">
                      <SelectItem value="online">Online Transfer</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="draft">Bank Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Gross Amount (PKR)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-sm">Rs.</span>
                    <Input 
                      type="number" 
                      step="0.01"
                      className="pl-10 bg-muted/50 border-border text-foreground font-mono text-lg"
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
                      <Label className="text-muted-foreground">Cheque No.</Label>
                      <Input placeholder="XXXX-XXXX" className="bg-muted/50 border-border text-foreground" {...register('cheque_no')} />
                      {errors.cheque_no && <p className="text-xs text-red-500">{errors.cheque_no.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Cheque Date</Label>
                      <Input type="date" className="bg-muted/50 border-border text-foreground" {...register('cheque_date')} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Bank Name</Label>
                      <Input placeholder="e.g. HBL, Alfalah" className="bg-muted/50 border-border text-foreground" {...register('bank_name')} />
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
                      <Label className="text-muted-foreground">Reference / Trace No.</Label>
                      <Input placeholder="TXN Ref No." className="bg-muted/50 border-border text-foreground" {...register('reference_no')} />
                      {errors.reference_no && <p className="text-xs text-red-500">{errors.reference_no.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Bank Name</Label>
                      <Input placeholder="e.g. Standard Chartered" className="bg-muted/50 border-border text-foreground" {...register('bank_name')} />
                      {errors.bank_name && <p className="text-xs text-red-500">{errors.bank_name.message}</p>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                <Upload className="h-5 w-5 text-indigo-400" /> Supporting Documents
              </CardTitle>
              <CardDescription className="text-muted-foreground">Upload invoices, receipts, or approval proof (PDF/Img)</CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed border-border rounded-2xl p-8 flex flex-col items-center justify-center gap-4 transition-colors cursor-pointer group",
                  selectedFile ? "bg-indigo-500/10 border-indigo-500/50" : "bg-accent/30 hover:bg-accent/60"
                )}
              >
                <div className={cn(
                  "h-12 w-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform",
                  selectedFile ? "bg-indigo-500 text-foreground" : "bg-indigo-500/10 text-indigo-400"
                )}>
                  {selectedFile ? <FileText className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">
                    {selectedFile ? selectedFile.name : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : "PDF, PNG, JPG (Max 5MB)"}
                  </p>
                </div>
                {selectedFile && (
                  <Button 
                    type="button"
                    variant="ghost" 
                    size="sm" 
                    className="h-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      setValue('document_url', '');
                    }}
                  >
                    <X className="h-4 w-4 mr-2" /> Remove File
                  </Button>
                )}
                {errors.document_url && <p className="text-xs text-red-500 mt-2">{errors.document_url.message}</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Tax Summary (Sticky) */}
        <div className="space-y-8">
          <Card className="glass-card border-border bg-muted/50 backdrop-blur-xl lg:sticky lg:top-8 overflow-hidden">
            <div className="h-2 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />
            <CardHeader>
              <CardTitle className="text-xl font-bold text-foreground">Tax Calculation</CardTitle>
              <CardDescription className="text-muted-foreground">Automated tax deduction breakdown</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Withholding Tax (%)</Label>
                    <span className="text-xs font-bold text-blue-400">{whtRate || 0}%</span>
                  </div>
                  <Input 
                    type="number" 
                    step="0.01" 
                    className="h-9 bg-muted/50 border-border text-foreground" 
                    {...register('withholding_tax_rate', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Income Tax (%)</Label>
                    <span className="text-xs font-bold text-amber-400">{itRate || 0}%</span>
                  </div>
                  <Input 
                    type="number" 
                    step="0.01" 
                    className="h-9 bg-muted/50 border-border text-foreground" 
                    {...register('income_tax', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sales Tax (%)</Label>
                    <span className="text-xs font-bold text-emerald-400">{stRate || 0}%</span>
                  </div>
                  <Input 
                    type="number" 
                    step="0.01" 
                    className="h-9 bg-muted/50 border-border text-foreground" 
                    {...register('sales_tax', { valueAsNumber: true })}
                  />
                </div>
              </div>

              <Separator className="bg-muted/50" />

              <div className="space-y-3 bg-black/20 p-4 rounded-xl border border-border">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Total Deductions</span>
                  <span className="text-foreground font-mono font-bold">-{formatCurrency(taxDetails.totalTax)}</span>
                </div>
                <div className="flex justify-between items-center text-lg pt-2 border-t border-border">
                  <span className="text-foreground font-bold">Net Payment</span>
                  <span className="text-emerald-400 font-mono font-bold">{formatCurrency(taxDetails.netPayment)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full border-border bg-muted/50 text-foreground hover:bg-muted"
                  disabled={isSubmitting}
                >
                  <Save className="mr-2 h-4 w-4" /> Draft
                </Button>
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-500 text-foreground shadow-lg shadow-blue-500/20"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-foreground" />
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

      <Dialog open={isAddingVendor} onOpenChange={setIsAddingVendor}>
        <DialogContent className="glass-card border-border bg-card text-foreground">
          <DialogHeader>
            <DialogTitle>Add New Vendor</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Enter the name of the new vendor or service provider.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <Label>Vendor Name</Label>
              <Input 
                placeholder="Full Legal Name" 
                value={newVendorName}
                onChange={(e) => setNewVendorName(e.target.value)}
                className="bg-muted/50 border-border text-foreground"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingVendor(false)} className="border-border text-foreground">Cancel</Button>
            <Button 
              onClick={handleQuickAddVendor} 
              disabled={isCreatingVendor || !newVendorName}
              className="bg-blue-600 hover:bg-blue-500 text-foreground"
            >
              {isCreatingVendor ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create & Select'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}
