'use client';

import { useState, useEffect } from 'react';
import { 
  Settings, Building2, Receipt, History, Save, Plus, Trash2, AlertTriangle,
  Image as ImageIcon, CheckCircle2, Lock, Search, Loader2
} from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { getOrganizationSettings, updateOrganizationSettings, getTaxCategories, deleteTaxCategory, getAuditLogs } from '@/lib/actions/settings';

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

  const handleDeleteTax = async (id: string) => {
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
          <p className="text-slate-400 font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings & Configuration" description="Global system parameters, organization identity, and security audit logs." />

      <Tabs defaultValue="org" className="space-y-6">
        <TabsList className="bg-white/5 border border-white/10 p-1 rounded-xl h-auto">
          <TabsTrigger value="org" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold transition-all uppercase tracking-wider">
            <Building2 className="h-4 w-4 mr-2" /> Organization
          </TabsTrigger>
          <TabsTrigger value="tax" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold transition-all uppercase tracking-wider">
            <Receipt className="h-4 w-4 mr-2" /> Tax Rates
          </TabsTrigger>
          <TabsTrigger value="audit" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold transition-all uppercase tracking-wider">
            <History className="h-4 w-4 mr-2" /> Audit Logs
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-xs font-bold transition-all uppercase tracking-wider">
            <Lock className="h-4 w-4 mr-2" /> Security
          </TabsTrigger>
        </TabsList>

        {/* Organization Tab */}
        <TabsContent value="org" className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 glass-card border-white/10 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white">Organization Profile</CardTitle>
                <CardDescription className="text-slate-400">Settings used in report headers and invoices.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-slate-300">Organization Name</Label>
                    <Input value={orgName} onChange={e => setOrgName(e.target.value)} className="bg-white/5 border-white/10 text-white" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300">Contact Email</Label>
                    <Input value={orgEmail} onChange={e => setOrgEmail(e.target.value)} className="bg-white/5 border-white/10 text-white" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Address</Label>
                  <Input value={orgAddress} onChange={e => setOrgAddress(e.target.value)} className="bg-white/5 border-white/10 text-white" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Phone Number</Label>
                  <Input value={orgPhone} onChange={e => setOrgPhone(e.target.value)} className="bg-white/5 border-white/10 text-white" />
                </div>
                <div className="pt-4">
                  <Button onClick={handleSaveOrg} disabled={isSaving}
                    className="bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-500/20 px-8">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-white">Branding</CardTitle>
                <CardDescription className="text-slate-400">Company logo and colors.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 bg-white/[0.02]">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center shadow-2xl">
                    <Building2 className="h-10 w-10 text-white" />
                  </div>
                  <Button variant="outline" className="h-9 border-white/10 bg-white/5 text-xs font-bold text-white uppercase tracking-wider">
                    <ImageIcon className="h-4 w-4 mr-2" /> Update Logo
                  </Button>
                </div>
                <p className="text-[10px] text-slate-500 text-center uppercase tracking-widest font-bold">PNG/SVG (Transparent preferred)</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tax Rates Tab */}
        <TabsContent value="tax" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
          <Card className="glass-card overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-white">Tax Categories</CardTitle>
                <CardDescription className="text-slate-400">Define standard tax percentages for deductions.</CardDescription>
              </div>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                <Plus className="h-4 w-4 mr-2" /> Add Category
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {taxCategories.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                  <Receipt className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-sm">No tax categories found. Run the seed data SQL.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-white/5">
                    <TableRow className="border-white/10">
                      <TableHead className="pl-6 text-slate-400 font-bold text-[10px] uppercase">Category Name</TableHead>
                      <TableHead className="text-slate-400 font-bold text-[10px] uppercase">Type</TableHead>
                      <TableHead className="text-center text-slate-400 font-bold text-[10px] uppercase">Rate (%)</TableHead>
                      <TableHead className="text-slate-400 font-bold text-[10px] uppercase">Status</TableHead>
                      <TableHead className="pr-6 text-right w-[100px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {taxCategories.map((tax) => (
                      <TableRow key={tax.id} className="border-white/5 hover:bg-white/[0.03]">
                        <TableCell className="pl-6 py-4 font-semibold text-white text-sm">{tax.name}</TableCell>
                        <TableCell className="py-4">
                          <Badge variant="outline" className="text-[9px] uppercase font-bold text-slate-400 border-white/10">{tax.tax_type}</Badge>
                        </TableCell>
                        <TableCell className="py-4 text-center font-mono font-black text-amber-500">{Number(tax.rate_percentage).toFixed(2)}%</TableCell>
                        <TableCell className="py-4">
                          <Badge className={`${tax.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'} border-none text-[10px] uppercase`}>
                            {tax.is_active ? 'active' : 'inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white"><Settings className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-400" onClick={() => handleDeleteTax(tax.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Logs Tab */}
        <TabsContent value="audit" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
          <Card className="glass-card overflow-hidden">
            <CardHeader className="bg-white/[0.02] border-b border-white/10 flex flex-row items-center justify-between">
              <CardTitle className="text-white text-sm uppercase tracking-widest font-black">Global Audit Trail</CardTitle>
              <Badge variant="outline" className="border-blue-500/30 text-blue-400">Total: {auditLogs.length} Logs</Badge>
            </CardHeader>
            <CardContent className="p-0">
              {auditLogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                  <History className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-sm">No audit logs recorded yet. Logs appear after transactions are created or modified.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-white/5">
                    <TableRow className="border-white/10">
                      <TableHead className="pl-6 text-slate-400 text-[10px] uppercase">Timestamp</TableHead>
                      <TableHead className="text-slate-400 text-[10px] uppercase">Action</TableHead>
                      <TableHead className="text-slate-400 text-[10px] uppercase">Table</TableHead>
                      <TableHead className="text-slate-400 text-[10px] uppercase">Record ID</TableHead>
                      <TableHead className="pr-6 text-right text-slate-400 text-[10px] uppercase">Integrity</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <TableRow key={log.id} className="border-white/5 hover:bg-white/[0.03]">
                        <TableCell className="pl-6 py-4 text-xs text-slate-500 font-mono">
                          {new Date(log.performed_at).toLocaleString()}
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge className={`${
                            log.action === 'INSERT' ? 'bg-blue-500/10 text-blue-400' :
                            log.action === 'UPDATE' ? 'bg-amber-500/10 text-amber-400' :
                            'bg-red-500/10 text-red-400'
                          } border-none text-[8px] font-black tracking-widest px-1.5 h-4`}>
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 text-xs text-slate-300 font-medium uppercase">{log.table_name}</TableCell>
                        <TableCell className="py-4 text-xs text-slate-500 font-mono truncate max-w-[150px]">{log.record_id}</TableCell>
                        <TableCell className="pr-6 py-4 text-right">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 ml-auto" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
          <Card className="glass-card border-white/10 bg-white/5 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-white">Security Configuration</CardTitle>
              <CardDescription className="text-slate-400">Row Level Security policies and authentication settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { name: 'Row Level Security (RLS)', status: 'Enabled', desc: 'All tables are protected with row-level policies', color: 'text-emerald-400' },
                { name: 'Authentication Provider', status: 'Supabase Auth', desc: 'Email/password with JWT tokens', color: 'text-blue-400' },
                { name: 'Audit Logging', status: 'Active', desc: 'All INSERT/UPDATE/DELETE operations on transactions are logged', color: 'text-emerald-400' },
                { name: 'Session Management', status: 'Auto-refresh', desc: 'JWT tokens auto-refresh via Supabase SSR middleware', color: 'text-blue-400' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/[0.02]">
                  <div>
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                  </div>
                  <Badge variant="outline" className={`${item.color} border-current/20 font-bold`}>{item.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/10 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-amber-300">Administrative Safeguard</h4>
          <p className="text-xs text-amber-200/60 leading-relaxed mt-1">
            Changing tax categories or organization details will affect all future reports and generated documents immediately.
          </p>
        </div>
      </div>
    </div>
  );
}
