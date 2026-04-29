'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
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
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: '',
      type: 'vendor',
      nic_number: '',
      ntn_number: '',
      bank_name: '',
      account_number: '',
      contact_person: '',
      phone: '',
      email: '',
      address: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        type: initialData.type as any,
        nic_number: initialData.nic_number || '',
        ntn_number: initialData.ntn_number || '',
        bank_name: initialData.bank_name || '',
        account_number: initialData.account_number || '',
        contact_person: initialData.contact_person || '',
        phone: initialData.phone || '',
        email: initialData.email || '',
        address: initialData.address || '',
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
            <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-400" /> Basic Details
            </CardTitle>
            <CardDescription className="text-muted-foreground">Essential vendor identity information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Organization Name</Label>
              <Input 
                placeholder="e.g. TechSolutions Ltd" 
                className="bg-muted/50 border-border text-foreground"
                {...register('name')}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground">Vendor Type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value}
                    defaultValue={field.value}
                  >
                    <SelectTrigger className="bg-muted/50 border-border text-foreground">
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border text-foreground">
                      <SelectItem value="vendor">Product Vendor</SelectItem>
                      <SelectItem value="service_provider">Service Provider</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">NIC Number</Label>
                <Input placeholder="XXXXX-XXXXXXX-X" className="bg-muted/50 border-border text-foreground text-xs" {...register('nic_number')} />
                {errors.nic_number && <p className="text-[10px] text-red-500">{errors.nic_number.message}</p>}
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">NTN Number</Label>
                <Input placeholder="1234567-8" className="bg-muted/50 border-border text-foreground text-xs" {...register('ntn_number')} />
                {errors.ntn_number && <p className="text-[10px] text-red-500">{errors.ntn_number.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
              <User className="h-5 w-5 text-emerald-400" /> Contact Information
            </CardTitle>
            <CardDescription className="text-muted-foreground">How to reach the vendor or focal person</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Contact Person</Label>
              <Input placeholder="Name of representative" className="bg-muted/50 border-border text-foreground" {...register('contact_person')} />
              {errors.contact_person && <p className="text-xs text-red-500">{errors.contact_person.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground">Email Address</Label>
              <Input type="email" placeholder="vendor@example.com" className="bg-muted/50 border-border text-foreground" {...register('email')} />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground">Phone Number</Label>
              <Input placeholder="+92 3XX XXXXXXX" className="bg-muted/50 border-border text-foreground" {...register('phone')} />
              {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card md:col-span-2">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-400" /> Financial & Address
            </CardTitle>
            <CardDescription className="text-muted-foreground">Payment details and physical location</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Bank Name</Label>
                <Input placeholder="e.g. HBL, Standard Chartered" className="bg-muted/50 border-border text-foreground" {...register('bank_name')} />
                {errors.bank_name && <p className="text-xs text-red-500">{errors.bank_name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">Account Number / IBAN</Label>
                <Input placeholder="Account or IBAN" className="bg-muted/50 border-border text-foreground font-mono" {...register('account_number')} />
                {errors.account_number && <p className="text-xs text-red-500">{errors.account_number.message}</p>}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-2">
                <MapPin className="h-3 w-3" /> Office Address
              </Label>
              <Textarea placeholder="Full office address..." className="bg-muted/50 border-border text-foreground min-h-[80px]" {...register('address')} />
              {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-end gap-4 border-t border-border pt-6">
        <Button 
          type="button" 
          variant="ghost" 
          className="text-muted-foreground hover:text-foreground"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-500 text-foreground shadow-lg shadow-blue-500/20 px-8"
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
