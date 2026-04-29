'use client';

import { useState, useEffect } from 'react';
import { 
  Settings, Building2, Receipt, History, Save, Plus, Trash2, AlertTriangle,
  Image as ImageIcon, CheckCircle2, Lock, Loader2, X, Pencil, ShieldCheck, 
  Database, Zap, Info
} from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/shared/page-header';
import { Logo } from '@/components/shared/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  getOrganizationSettings, 
  updateOrganizationSettings, 
  getTaxCategories, 
  createTaxCategory,
  updateTaxCategory,
  deleteTaxCategory, 
  getAuditLogs 
} from '@/lib/actions/settings';

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Organization state
  const [orgName, setOrgName] = useState('');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgEmail, setOrgEmail] = useState('');
  const [orgPhone, setOrgPhone] = useState('');

  // Tax categories
  const [taxCategories, setTaxCategories] = useState<any[]>([]);
  const [isTaxDialogOpen, setIsTaxDialogOpen] = useState(false);
  const [editingTax, setEditingTax] = useState<any>(null);
  const [taxFormData, setTaxFormData] = useState<{
    name: string;
    tax_type: string;
    rate_percentage: number;
    is_active: boolean;
  }>({
    name: '',
    tax_type: 'SALES',
    rate_percentage: 0,
    is_active: true
  });

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    async function loadAll() {
      try {
        const [org, taxes, logs] = await Promise.all([
          getOrganizationSettings().catch(() => null),
          getTaxCategories().catch(() => []),
          getAuditLogs().catch(() => []),
        ]);

        if (org) {
          setOrgName(org.name || '');
          setOrgAddress(org.address || '');
          setOrgEmail(org.email || '');
          setOrgPhone(org.phone || '');
        }
        setTaxCategories(taxes);
        setAuditLogs(logs);
      } catch (err) {
        toast.error('Failed to load settings');
      } finally {
        setIsLoading(false);
      }
    }
    loadAll();
  }, []);

  const handleSaveOrg = async () => {
    setIsSaving(true);
    try {
      await updateOrganizationSettings({ name: orgName, address: orgAddress, email: orgEmail, phone: orgPhone });
      toast.success('Organization settings saved');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAddTax = () => {
    setEditingTax(null);
    setTaxFormData({
      name: '',
      tax_type: 'SALES',
      rate_percentage: 0,
      is_active: true
    });
    setIsTaxDialogOpen(true);
  };

  const handleOpenEditTax = (tax: any) => {
    setEditingTax(tax);
    setTaxFormData({
      name: tax.name || '',
      tax_type: tax.tax_type || 'SALES',
      rate_percentage: Number(tax.rate_percentage) || 0,
      is_active: tax.is_active ?? true
    });
    setIsTaxDialogOpen(true);
  };

  const handleSaveTax = async () => {
    if (!taxFormData.name || taxFormData.rate_percentage < 0) {
      toast.error('Please provide a valid name and rate');
      return;
    }

    setIsSaving(true);
    try {
      if (editingTax) {
        await updateTaxCategory(editingTax.id, taxFormData);
        toast.success('Tax category updated');
      } else {
        await createTaxCategory(taxFormData);
        toast.success('Tax category created');
      }
      
      // Refresh list
      const updatedTaxes = await getTaxCategories();
      setTaxCategories(updatedTaxes);
      setIsTaxDialogOpen(false);
    } catch (err) {
      toast.error('Failed to save tax category');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTax = async (id: string) => {
    if (!confirm('Are you sure you want to delete this tax category?')) return;
    try {
      await deleteTaxCategory(id);
      setTaxCategories(prev => prev.filter(t => t.id !== id));
      toast.success('Tax category deleted');
    } catch (err) {
      toast.error('Failed to delete tax category');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <p className="text-muted-foreground font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeader title="Settings & Configuration" description="Global system parameters, organization identity, and security audit logs." />

      <Tabs defaultValue="org" className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
        <div className="flex flex-col gap-6">
          <TabsList className="flex flex-col h-auto bg-muted/30 border border-border/50 p-2 rounded-2xl space-y-1 backdrop-blur-md">
            {[
              { value: 'org', label: 'Organization', icon: Building2, color: 'text-blue-400' },
              { value: 'tax', label: 'Tax Rates', icon: Receipt, color: 'text-emerald-400' },
            ].map((tab) => (
              <TabsTrigger 
                key={tab.value}
                value={tab.value} 
                className="w-full justify-start data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-md rounded-xl px-4 py-3 text-xs font-bold transition-all uppercase tracking-wider group h-14 relative overflow-hidden"
              >
                <div className={`mr-3 p-2 rounded-lg bg-muted/50 group-data-[state=active]:bg-blue-50 transition-colors`}>
                  <tab.icon className={`h-4 w-4 ${tab.color} group-data-[state=active]:text-blue-600`} /> 
                </div>
                <span>{tab.label}</span>
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-blue-600 opacity-0 group-data-[state=active]:opacity-100 transition-opacity" />
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="min-w-0">
          {/* Organization Tab */}
          <TabsContent value="org" className="mt-0 space-y-8 animate-in fade-in slide-in-from-right-4">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <Card className="xl:col-span-2 glass-card border-border bg-card/40 backdrop-blur-xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-teal-500" />
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-blue-400" />
                    Organization Profile
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">Global settings used for financial reporting and legal documentation.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Organization Name</Label>
                      <Input value={orgName} onChange={e => setOrgName(e.target.value)} className="bg-muted/30 border-border/50 text-foreground focus:ring-blue-500/20 h-11" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Contact Email</Label>
                      <Input value={orgEmail} onChange={e => setOrgEmail(e.target.value)} className="bg-muted/30 border-border/50 text-foreground focus:ring-blue-500/20 h-11" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Business Address</Label>
                    <Input value={orgAddress} onChange={e => setOrgAddress(e.target.value)} className="bg-muted/30 border-border/50 text-foreground focus:ring-blue-500/20 h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Support Phone</Label>
                    <Input value={orgPhone} onChange={e => setOrgPhone(e.target.value)} className="bg-muted/30 border-border/50 text-foreground focus:ring-blue-500/20 h-11" />
                  </div>
                  <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Info className="h-3 w-3" /> Changes are applied to all new transactions immediately.
                    </p>
                    <Button onClick={handleSaveOrg} disabled={isSaving}
                      className="bg-gradient-to-r from-blue-600 to-teal-500 text-foreground shadow-lg shadow-blue-500/20 px-8 h-11 font-bold">
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                      Update Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card bg-card/40 border-border/50 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Zap className="h-5 w-5 text-amber-400" />
                    Branding
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">Upload your company logo for reports.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="border-2 border-dashed border-border/50 rounded-2xl p-10 flex flex-col items-center justify-center gap-6 bg-accent/20 hover:bg-accent/30 transition-colors cursor-pointer group">
                    <div className="relative">
                      <Logo size="xl" showText={false} />
                      <div className="absolute -right-2 -bottom-2 bg-blue-600 rounded-full p-1.5 shadow-lg group-hover:scale-110 transition-transform">
                        <ImageIcon className="h-3 w-3 text-foreground" />
                      </div>
                    </div>
                    <Button variant="outline" className="h-9 border-border bg-muted/30 text-xs font-bold text-foreground uppercase tracking-wider">
                      Replace Logo
                    </Button>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Specifications</p>
                    <ul className="text-[10px] text-muted-foreground space-y-1 list-disc pl-4">
                      <li>Transparent background preferred</li>
                      <li>Minimum size: 400x400px</li>
                      <li>Supported formats: PNG, SVG, WEBP</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tax Rates Tab */}
          <TabsContent value="tax" className="mt-0 space-y-6 animate-in fade-in slide-in-from-right-4">
            <Card className="glass-card overflow-hidden bg-card/40 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <Receipt className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <CardTitle className="text-foreground">Tax Categories</CardTitle>
                    <CardDescription className="text-muted-foreground">Manage percentages for various tax deductions.</CardDescription>
                  </div>
                </div>
                <Button 
                  onClick={handleOpenAddTax}
                  size="sm" 
                  className="bg-emerald-600 hover:bg-emerald-500 text-foreground shadow-lg shadow-emerald-500/20 h-10 px-4 font-bold"
                >
                  <Plus className="h-4 w-4 mr-2" /> Add New Rate
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {taxCategories.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-60 text-muted-foreground bg-muted/10">
                    <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center mb-4">
                      <Receipt className="h-8 w-8 opacity-30" />
                    </div>
                    <p className="text-sm font-medium">No tax categories defined yet.</p>
                    <Button variant="link" className="text-blue-400 text-xs mt-2" onClick={handleOpenAddTax}>Create your first tax rate</Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/40">
                        <TableRow className="border-border/50">
                          <TableHead className="pl-6 text-muted-foreground font-bold text-[10px] uppercase tracking-wider h-12">Category Details</TableHead>
                          <TableHead className="text-muted-foreground font-bold text-[10px] uppercase tracking-wider h-12 text-center">Percentage</TableHead>
                          <TableHead className="text-muted-foreground font-bold text-[10px] uppercase tracking-wider h-12">Status</TableHead>
                          <TableHead className="pr-6 text-right w-[120px] h-12">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {taxCategories.map((tax) => (
                          <TableRow key={tax.id} className="border-border/40 hover:bg-white/5 transition-colors group">
                            <TableCell className="pl-6 py-4">
                              <div className="flex flex-col">
                                <span className="font-bold text-foreground text-sm group-hover:text-blue-400 transition-colors">{tax.name}</span>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <Badge variant="outline" className="text-[8px] h-4 uppercase font-black border-border/50 text-muted-foreground px-1.5">
                                    {tax.tax_type}
                                  </Badge>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="py-4 text-center">
                              <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-amber-500/5 border border-amber-500/10">
                                <span className="font-mono font-black text-amber-500 text-base">{Number(tax.rate_percentage).toFixed(2)}%</span>
                              </div>
                            </TableCell>
                            <TableCell className="py-4">
                              <div className="flex items-center gap-2">
                                <div className={`h-1.5 w-1.5 rounded-full ${tax.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-500'}`} />
                                <span className={`text-[10px] uppercase font-bold tracking-widest ${tax.is_active ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                                  {tax.is_active ? 'active' : 'inactive'}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="pr-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-9 w-9 text-muted-foreground hover:text-blue-400 hover:bg-blue-400/10 rounded-xl"
                                  onClick={() => handleOpenEditTax(tax)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-9 w-9 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 rounded-xl" 
                                  onClick={() => handleDeleteTax(tax.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

        </div>
      </Tabs>

      {/* Tax Category Dialog */}
      <Dialog open={isTaxDialogOpen} onOpenChange={setIsTaxDialogOpen}>
        <DialogContent className="glass-card border-border/50 bg-card text-foreground max-w-md p-0 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-teal-500 h-1.5 w-full" />
          <div className="p-6">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-xl font-black flex items-center gap-2">
                {editingTax ? <Pencil className="h-5 w-5 text-blue-400" /> : <Plus className="h-5 w-5 text-emerald-400" />}
                {editingTax ? 'Update Tax Rate' : 'New Tax Category'}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground font-medium">
                Set accurate tax percentages to ensure correct financial deductions.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Category Name</Label>
                <Input 
                  placeholder="e.g. Sales Tax General" 
                  value={taxFormData.name}
                  onChange={e => setTaxFormData({...taxFormData, name: e.target.value})}
                  className="bg-muted/30 border-border/50 text-foreground h-12 focus:ring-blue-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Tax Classification</Label>
                  <Select 
                    value={taxFormData.tax_type || 'SALES'}
                    onValueChange={(val: string | null) => setTaxFormData(prev => ({...prev, tax_type: val || 'SALES'}))}
                  >
                    <SelectTrigger className="bg-muted/30 border-border/50 text-foreground h-12 focus:ring-blue-500/20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border/50 text-foreground">
                      <SelectItem value="SALES">Sales Tax</SelectItem>
                      <SelectItem value="INCOME">Income Tax</SelectItem>
                      <SelectItem value="WITHHOLDING">Withholding Tax</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Rate (%)</Label>
                  <div className="relative">
                    <Input 
                      type="number" 
                      step="0.01"
                      value={taxFormData.rate_percentage}
                      onChange={e => setTaxFormData({...taxFormData, rate_percentage: Number(e.target.value)})}
                      className="bg-muted/30 border-border/50 text-foreground h-12 pr-10 focus:ring-blue-500/20 font-mono font-bold"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">%</span>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter className="mt-8 pt-6 border-t border-border/50 flex items-center gap-3">
              <Button variant="ghost" onClick={() => setIsTaxDialogOpen(false)} className="text-muted-foreground hover:bg-muted/50 px-6 font-bold">Cancel</Button>
              <Button 
                onClick={handleSaveTax} 
                disabled={isSaving}
                className="bg-blue-600 hover:bg-blue-500 text-foreground shadow-lg shadow-blue-500/20 px-8 h-12 font-black uppercase tracking-widest text-[10px]"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                {editingTax ? 'Update Category' : 'Create Category'}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
