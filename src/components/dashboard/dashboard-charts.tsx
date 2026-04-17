'use client';

import { useState, useEffect } from 'react';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils/helpers';
import { DashboardStats } from '@/types/database.types';

export function DashboardCharts({ stats }: { stats: DashboardStats }) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const { monthlyTrends, paymentModeBreakdown, topVendors, recentTransactions } = stats;

  if (!mounted) {
    return <div className="h-[400px] w-full flex items-center justify-center bg-card/10 rounded-3xl border border-dashed border-border"><p className="text-muted-foreground animate-pulse font-medium">Loading Financial Charts...</p></div>;
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Chart */}
        <Card className="lg:col-span-2 glass-card border-border backdrop-blur-xl overflow-hidden">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-foreground">Monthly Disbursements</CardTitle>
                <CardDescription className="text-muted-foreground">Trends of total outgoing payments</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full min-w-0 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrends}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `₨${value / 1000000}M`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--popover))', 
                      borderColor: 'hsl(var(--border))',
                      color: 'hsl(var(--popover-foreground))',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }} 
                    itemStyle={{ color: '#3b82f6' }}
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Amount']}
                    cursor={{ stroke: '#3b82f650', strokeWidth: 2 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAmount)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Payment Mode Pie Chart */}
        <Card className="glass-card border-border backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground">Payment Distribution</CardTitle>
            <CardDescription className="text-muted-foreground">Breakdown by payment mode</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-[250px] w-full min-w-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentModeBreakdown}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="mode"
                  >
                    {paymentModeBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'][index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4 w-full">
              {paymentModeBreakdown.map((mode, index) => (
                <div key={mode.mode} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'][index % 5] }} />
                    <span className="text-xs text-muted-foreground capitalize">{mode.mode.replace('_', ' ')}</span>
                  </div>
                  <span className="text-xs font-bold text-foreground font-mono">{formatCurrency(mode.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Top Vendors */}
        <Card className="glass-card border-border backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground">Top Vendors</CardTitle>
            <CardDescription className="text-muted-foreground">Higher volume payees (FY 24-25)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topVendors} layout="vertical" margin={{ left: 40, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'currentColor', fontSize: 11 }}
                    width={100}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))' }}
                    itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                    formatter={(value: any) => formatCurrency(Number(value))}
                  />
                  <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                    {topVendors.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill="#3b82f6" fillOpacity={1 - index * 0.15} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="lg:col-span-2 glass-card border-border backdrop-blur-xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold text-foreground">Recent Transactions</CardTitle>
              <CardDescription className="text-muted-foreground">Latest activity across all departments</CardDescription>
            </div>
            <Link href="/transactions"><Button variant="link" className="text-blue-400 font-semibold hover:text-blue-300">View All</Button></Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-semibold text-xs uppercase tracking-wider pl-6">Transaction No</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs uppercase tracking-wider">Vendor</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs uppercase tracking-wider text-right">Amount</TableHead>
                  <TableHead className="text-muted-foreground font-semibold text-xs uppercase tracking-wider pr-6 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground text-sm">
                      No recent transactions.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentTransactions.map((txn) => (
                    <TableRow key={txn.id} className="border-border hover:bg-accent/30 transition-colors">
                      <TableCell className="font-mono text-blue-400 text-xs py-4 pl-6">{txn.transaction_no}</TableCell>
                      <TableCell className="text-foreground font-medium py-4">{txn.vendor?.name}</TableCell>
                      <TableCell className="text-right text-foreground font-mono py-4">{formatCurrency(txn.net_payment)}</TableCell>
                      <TableCell className="text-right py-4 pr-6">
                        <Badge variant={txn.status === 'approved' ? 'default' : 'outline'} className={
                          txn.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'text-amber-400 border-amber-500/20'
                        }>
                          {txn.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
