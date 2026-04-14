'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard, 
  FileText,
  Loader2,
  Save,
  Info
} from 'lucide-react';
import { toast } from 'sonner';

import { vendorSchema, type VendorFormData } from '@/lib/validations/schemas';
import { createVendor, updateVendor } from '@/lib/actions/vendors';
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
import { Vendor } from '@/types/database.types';

interface VendorFormProps {
  initialData?: Vendor;
}

export function VendorForm({ initialData }: VendorFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!initialData;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      type: 'vendor',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        type: initialData.type as any,
        nic_number: initialData.nic_number || undefined,
        ntn_number: initialData.ntn_number || undefined,
        bank_name: initialData.bank_name || undefined,
        account_number: initialData.account_number || undefined,
        contact_person: initialData.contact_person || undefined,
        phone: initialData.phone || undefined,
        email: initialData.email || undefined,
        address: initialData.address || undefined,
      });
    }
  }, [initialData, reset]);

  const onSubmit = async (data: VendorFormData) => {
    setIsSubmitting(true);
    try {
      if (isEdit && initialData) {
        await updateVendor(initialData.id, data);
        toast.success('Vendor updated successfully');
      } else {
        await createVendor(data);
        toast.success('Vendor registered successfully');
      }
      router.push('/vendors');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || `Failed to ${isEdit ? 'update' : 'register'} vendor`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-400" /> Basic Details
            </CardTitle>
            <CardDescription className="text-slate-400">Essential vendor identity information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Organization Name</Label>
              <Input 
                placeholder="e.g. TechSolutions Ltd" 
                className="bg-white/5 border-white/10 text-white"
                {...register('name')}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Vendor Type</Label>
              <Select 
                onValueChange={(val) => setValue('type', val as any)} 
                defaultValue={initialData?.type || 'vendor'}
                value={initialData ? undefined : undefined} // Allow hook-form to control if needed, but simple for now
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent className="bg-[#111a2e] border-white/10 text-white">
                  <SelectItem value="vendor">Product Vendor</SelectItem>
                  <SelectItem value="service_provider">Service Provider</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs uppercase tracking-wider">NIC Number</Label>
                <Input placeholder="XXXXX-XXXXXXX-X" className="bg-white/5 border-white/10 text-white text-xs" {...register('nic_number')} />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300 text-xs uppercase tracking-wider">NTN Number</Label>
                <Input placeholder="1234567-8" className="bg-white/5 border-white/10 text-white text-xs" {...register('ntn_number')} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
              <User className="h-5 w-5 text-emerald-400" /> Contact Information
            </CardTitle>
            <CardDescription className="text-slate-400">How to reach the vendor or focal person</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Contact Person</Label>
              <Input placeholder="Name of representative" className="bg-white/5 border-white/10 text-white" {...register('contact_person')} />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Email Address</Label>
              <Input type="email" placeholder="vendor@example.com" className="bg-white/5 border-white/10 text-white" {...register('email')} />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Phone Number</Label>
              <Input placeholder="+92 3XX XXXXXXX" className="bg-white/5 border-white/10 text-white" {...register('phone')} />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card md:col-span-2">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-400" /> Financial & Address
            </CardTitle>
            <CardDescription className="text-slate-400">Payment details and physical location</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-300">Bank Name</Label>
                <Input placeholder="e.g. HBL, Standard Chartered" className="bg-white/5 border-white/10 text-white" {...register('bank_name')} />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Account Number / IBAN</Label>
                <Input placeholder="Account or IBAN" className="bg-white/5 border-white/10 text-white font-mono" {...register('account_number')} />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-slate-300 flex items-center gap-2">
                <MapPin className="h-3 w-3" /> Office Address
              </Label>
              <Textarea placeholder="Full office address..." className="bg-white/5 border-white/10 text-white min-h-[80px]" {...register('address')} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-end gap-4 border-t border-white/10 pt-6">
        <Button 
          type="button" 
          variant="ghost" 
          className="text-slate-400 hover:text-white"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 px-8"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {isEdit ? 'Update Vendor' : 'Register Vendor'}
        </Button>
      </div>
    </form>
  );
}
