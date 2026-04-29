'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Calculator, Info } from 'lucide-react';
import { calculateTax, formatCurrency } from '@/lib/utils/helpers';

export function TaxCalculator() {
  const [amount, setAmount] = useState(0);
  const [whtRate, setWhtRate] = useState(0);
  const [itRate, setItRate] = useState(0);
  const [stRate, setStRate] = useState(0);

  const result = useMemo(
    () => calculateTax(amount, whtRate, itRate, stRate),
    [amount, whtRate, itRate, stRate]
  );

  return (
    <Card className="glass-card h-full overflow-hidden">
      <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
      <CardHeader>
        <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
          <Calculator className="h-5 w-5 text-amber-400" />
          Tax Calculator
        </CardTitle>
        <CardDescription className="text-muted-foreground">Quick tax estimation — no transaction created</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Inputs */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Gross Amount (PKR)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-xs">Rs.</span>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="pl-10 bg-muted/50 border-border text-foreground font-mono"
                value={amount || ''}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <Label className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">WHT %</Label>
              <Input
                type="number"
                step="0.01"
                className="h-8 bg-muted/50 border-border text-foreground font-mono text-sm"
                value={whtRate || ''}
                onChange={(e) => setWhtRate(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Income %</Label>
              <Input
                type="number"
                step="0.01"
                className="h-8 bg-muted/50 border-border text-foreground font-mono text-sm"
                value={itRate || ''}
                onChange={(e) => setItRate(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Sales %</Label>
              <Input
                type="number"
                step="0.01"
                className="h-8 bg-muted/50 border-border text-foreground font-mono text-sm"
                value={stRate || ''}
                onChange={(e) => setStRate(Number(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        <Separator className="bg-border" />

        {/* Results */}
        <div className="space-y-2 bg-black/10 p-3 rounded-xl border border-border">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">WHT Deduction</span>
            <span className="font-mono font-bold text-blue-400">-{formatCurrency(result.withholdingTax)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Income Tax</span>
            <span className="font-mono font-bold text-amber-400">-{formatCurrency(result.incomeTax)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Sales Tax</span>
            <span className="font-mono font-bold text-emerald-400">-{formatCurrency(result.salesTax)}</span>
          </div>
          <Separator className="bg-border" />
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground font-bold">Total Deductions</span>
            <span className="font-mono font-bold text-rose-400">-{formatCurrency(result.totalTax)}</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-border">
            <span className="text-sm font-bold text-foreground">Net Payable</span>
            <span className="text-lg font-black font-mono text-emerald-400">{formatCurrency(result.netPayment)}</span>
          </div>
        </div>

        <div className="flex items-start gap-2 text-[9px] text-muted-foreground">
          <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
          <span>This is an estimate only. Actual deductions are applied when creating a transaction.</span>
        </div>
      </CardContent>
    </Card>
  );
}
