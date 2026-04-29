'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  PieChart, 
  Printer, 
  Calendar,
  Loader2
} from 'lucide-react';

import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/utils/helpers';
import { exportToExcel, exportTransactionsPDF } from '@/lib/utils/export';
import { getReportData } from '@/lib/actions/reports';
import { getVendors } from '@/lib/actions/vendors';
import { getOrganizationSettings } from '@/lib/actions/settings';
import { toast } from 'sonner';

const reportTypes = [
  { id: 'register', title: 'Transaction Register', description: 'Detailed list with tax breakdown.', icon: FileText, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { id: 'vendor', title: 'Vendor-wise Summary', description: 'Total payments per vendor.', icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { id: 'tax', title: 'Tax Summary Report', description: 'WHT, Income, & Sales tax.', icon: PieChart, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { id: 'mode', title: 'Payment Mode Analysis', description: 'Cash vs digital payments.', icon: FileSpreadsheet, color: 'text-violet-400', bg: 'bg-violet-400/10' },
];

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState('register');
  const [dateRange, setDateRange] = useState('year');
  const [vendorFilter, setVendorFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [vendors, setVendors] = useState<any[]>([]);
  const [reportData, setReportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [orgSettings, setOrgSettings] = useState<any>(null);

  useEffect(() => {
    getVendors().then(setVendors).catch(() => {});
    getOrganizationSettings().then(setOrgSettings).catch(() => {});
    handleGenerate();
  }, []);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const data = await getReportData(activeReport, { dateRange, vendorId: vendorFilter, status: statusFilter });
      setReportData(data);
    } catch (err) {
      toast.error('Failed to generate report');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;

    const reportTitle = reportTypes.find(r => r.id === activeReport)?.title || 'Report';

    if (activeReport === 'register') {
      exportTransactionsPDF(reportData.transactions, reportTitle, orgSettings);
    } else if (activeReport === 'vendor') {
      const data = reportData.vendorSummary.map((v: any) => ({
        'Vendor': v.name,
        'Transactions': v.count,
        'Gross Amount': v.gross,
        'Total Tax': v.tax,
        'Net Paid': v.net
      }));
      exportToExcel(data, reportTitle.replace(/\s+/g, '_'));
    } else if (activeReport === 'tax') {
      const data = [
        { 'Category': 'Withholding Tax', 'Amount': reportData.taxSummary.withholding },
        { 'Category': 'Income Tax', 'Amount': reportData.taxSummary.income },
        { 'Category': 'Sales Tax', 'Amount': reportData.taxSummary.sales },
        { 'Category': 'Total Tax Deducted', 'Amount': reportData.taxSummary.total },
      ];
      exportToExcel(data, reportTitle.replace(/\s+/g, '_'));
    } else {
      const data = Object.entries(reportData.modeAnalysis).map(([mode, d]: [string, any]) => ({
        'Payment Mode': mode.toUpperCase(),
        'Count': d.count,
        'Total Amount': d.total
      }));
      exportToExcel(data, reportTitle.replace(/\s+/g, '_'));
    }

    toast.success('Report exported successfully');
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Intelligence & Reporting" description="Generate comprehensive financial reports, tax summaries, and audit exports.">
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-10 border-border bg-muted/50 text-foreground" onClick={handleExport}>
            <Printer className="mr-2 h-4 w-4" /> Print Preview
          </Button>
          <Button className="h-10 bg-gradient-to-r from-blue-600 to-teal-500 text-foreground shadow-lg shadow-blue-500/20" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
        </div>
      </PageHeader>

      {/* Report type cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {reportTypes.map((report) => (
          <motion.div key={report.id} whileHover={{ y: -4 }} onClick={() => setActiveReport(report.id)}
            className={`cursor-pointer group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
              activeReport === report.id ? 'border-blue-500/50 bg-blue-500/5 shadow-lg shadow-blue-500/10' : 'border-border bg-card/70 hover:border-primary/30'
            }`}>
            <div className="p-6 space-y-4">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${report.bg} ${report.color} group-hover:scale-110 transition-transform`}>
                <report.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className={`font-bold ${activeReport === report.id ? 'text-foreground' : 'text-foreground group-hover:text-foreground'}`}>{report.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{report.description}</p>
              </div>
            </div>
            {activeReport === report.id && <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 to-teal-400" />}
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-end gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Date Range</label>
              <Select value={dateRange} onValueChange={(val) => setDateRange(val ?? 'year')}>
                <SelectTrigger className="w-[180px] bg-muted/50 border-border text-foreground h-10">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" /><SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  <SelectItem value="week">Current Week</SelectItem>
                  <SelectItem value="month">Current Month</SelectItem>
                  <SelectItem value="quarter">Current Quarter</SelectItem>
                  <SelectItem value="year">Fiscal Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Filter Vendor</label>
              <Select value={vendorFilter} onValueChange={(val) => setVendorFilter(val ?? 'all')}>
                <SelectTrigger className="w-[200px] bg-muted/50 border-border text-foreground h-10"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  <SelectItem value="all">All Vendors</SelectItem>
                  {vendors.map(v => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Status</label>
              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val ?? 'all')}>
                <SelectTrigger className="w-[150px] bg-muted/50 border-border text-foreground h-10"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerate} disabled={isLoading} className="h-10 bg-gradient-to-r from-indigo-600 to-violet-500 text-foreground px-6">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Generate Preview
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="glass-card overflow-hidden">
        <CardHeader className="bg-accent/30 border-b border-border flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-foreground uppercase tracking-tight">
              Report Preview: {reportTypes.find(r => r.id === activeReport)?.title}
            </CardTitle>
            <CardDescription className="text-muted-foreground">Live data from your database</CardDescription>
          </div>
          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 font-bold uppercase tracking-widest">
            {reportData ? `${reportData.recordCount} Records` : 'Loading...'}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
          ) : !reportData || reportData.recordCount === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <FileText className="h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">No records match your filter criteria.</p>
            </div>
          ) : activeReport === 'register' ? (
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-bold text-[10px] uppercase pl-6 py-4">S.No</TableHead>
                  <TableHead className="text-muted-foreground font-bold text-[10px] uppercase py-4">Particulars</TableHead>
                  <TableHead className="text-right text-muted-foreground font-bold text-[10px] uppercase py-4">Gross Amt</TableHead>
                  <TableHead className="text-right text-muted-foreground font-bold text-[10px] uppercase py-4">Tax Deducted</TableHead>
                  <TableHead className="text-right text-muted-foreground font-bold text-[10px] uppercase pr-6 py-4">Net Payable</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.transactions.map((t: any, i: number) => (
                  <TableRow key={t.id} className="border-border hover:bg-accent/50 transition-colors">
                    <TableCell className="pl-6 py-4 text-muted-foreground text-xs font-mono">{i + 1}</TableCell>
                    <TableCell className="py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-foreground">{t.purpose}</span>
                        <span className="text-[10px] text-muted-foreground uppercase font-medium">{t.vendors?.name || 'N/A'} • {t.transaction_no}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right py-4 text-xs font-mono text-muted-foreground">{formatCurrency(t.amount)}</TableCell>
                    <TableCell className="text-right py-4 text-xs font-mono text-red-400/80">-{formatCurrency(t.tax_amount)}</TableCell>
                    <TableCell className="text-right pr-6 py-4 text-sm font-bold text-emerald-400 font-mono">{formatCurrency(t.net_payment)}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-blue-600/5 border-t-2 border-blue-600/20 hover:bg-blue-600/10">
                  <TableCell className="pl-6 py-5 text-xs font-bold text-blue-400 uppercase tracking-widest" colSpan={2}>Grand Totals</TableCell>
                  <TableCell className="text-right py-5 text-sm font-bold text-foreground font-mono">{formatCurrency(reportData.totals.totalGross)}</TableCell>
                  <TableCell className="text-right py-5 text-sm font-bold text-red-400 font-mono">-{formatCurrency(reportData.totals.totalWHT + reportData.totals.totalSalesTax + reportData.totals.totalIncomeTax)}</TableCell>
                  <TableCell className="text-right pr-6 py-5 text-base font-black text-blue-400 font-mono">{formatCurrency(reportData.totals.totalNet)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          ) : activeReport === 'vendor' ? (
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border"><TableHead className="pl-6 text-muted-foreground font-bold text-[10px] uppercase py-4">Vendor</TableHead><TableHead className="text-right text-muted-foreground font-bold text-[10px] uppercase py-4">Transactions</TableHead><TableHead className="text-right text-muted-foreground font-bold text-[10px] uppercase py-4">Gross</TableHead><TableHead className="text-right text-muted-foreground font-bold text-[10px] uppercase py-4">Tax</TableHead><TableHead className="text-right pr-6 text-muted-foreground font-bold text-[10px] uppercase py-4">Net Paid</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {reportData.vendorSummary.map((v: any, i: number) => (
                  <TableRow key={i} className="border-border hover:bg-accent/50">
                    <TableCell className="pl-6 py-4 font-semibold text-foreground text-sm">{v.name}</TableCell>
                    <TableCell className="text-right py-4 text-xs font-mono text-muted-foreground">{v.count}</TableCell>
                    <TableCell className="text-right py-4 text-xs font-mono text-muted-foreground">{formatCurrency(v.gross)}</TableCell>
                    <TableCell className="text-right py-4 text-xs font-mono text-red-400/80">-{formatCurrency(v.tax)}</TableCell>
                    <TableCell className="text-right pr-6 py-4 text-sm font-bold text-emerald-400 font-mono">{formatCurrency(v.net)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : activeReport === 'tax' ? (
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Withholding Tax (WHT)', value: reportData.taxSummary.withholding, color: 'text-blue-400', border: 'border-blue-500/20 bg-blue-500/5' },
                { label: 'Income Tax', value: reportData.taxSummary.income, color: 'text-amber-400', border: 'border-amber-500/20 bg-amber-500/5' },
                { label: 'Sales Tax', value: reportData.taxSummary.sales, color: 'text-emerald-400', border: 'border-emerald-500/20 bg-emerald-500/5' },
              ].map(item => (
                <div key={item.label} className={`rounded-2xl border p-6 ${item.border}`}>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-3">{item.label}</p>
                  <p className={`text-2xl font-black font-mono ${item.color}`}>{formatCurrency(item.value)}</p>
                </div>
              ))}
              <div className="md:col-span-3 rounded-2xl border border-border bg-accent/30 p-6 text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-3">Total Tax Deducted</p>
                <p className="text-3xl font-black font-mono text-foreground">{formatCurrency(reportData.taxSummary.total)}</p>
              </div>
            </div>
          ) : (
            <div className="p-8 space-y-4">
              {Object.entries(reportData.modeAnalysis).map(([mode, data]: [string, any]) => (
                <div key={mode} className="flex items-center justify-between p-4 rounded-xl border border-border bg-accent/30">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-gradient-to-r from-blue-500 to-teal-400" />
                    <span className="text-sm font-semibold text-foreground capitalize">{mode.replace('_', ' ')}</span>
                    <Badge variant="outline" className="text-[9px] border-border text-muted-foreground">{data.count} txns</Badge>
                  </div>
                  <span className="text-sm font-bold font-mono text-foreground">{formatCurrency(data.total)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
