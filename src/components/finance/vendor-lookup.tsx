'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Building2, User, Phone, Mail, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Vendor } from '@/types/database.types';

export function VendorLookup({ vendors }: { vendors: Vendor[] }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return vendors.slice(0, 5);
    const term = search.toLowerCase();
    return vendors.filter(v =>
      v.name.toLowerCase().includes(term) ||
      v.contact_person?.toLowerCase().includes(term) ||
      v.ntn_number?.toLowerCase().includes(term) ||
      v.email?.toLowerCase().includes(term)
    ).slice(0, 5);
  }, [search, vendors]);

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
          <Building2 className="h-5 w-5 text-violet-400" />
          Vendor Lookup
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Search vendors by name, NTN, or contact person
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Start typing to search vendors..."
            className="pl-10 bg-muted/50 border-border text-foreground focus:border-violet-500/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key="vendor-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-2"
          >
            {filtered.length === 0 && search.trim() ? (
              <div className="py-6 text-center text-muted-foreground text-sm">
                No vendors found matching &quot;{search}&quot;
              </div>
            ) : (
              <>
                {filtered.map((vendor, idx) => (
                  <motion.div
                    key={vendor.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="p-4 rounded-xl border border-border bg-accent/30 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{vendor.name}</span>
                        <Badge variant="outline" className={`text-[8px] h-4 uppercase font-bold tracking-wider ${
                          vendor.is_active
                            ? 'border-emerald-500/30 text-emerald-400'
                            : 'border-slate-500/30 text-muted-foreground'
                        }`}>
                          {vendor.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      {vendor.ntn_number && (
                        <span className="text-[10px] font-mono text-muted-foreground">NTN: {vendor.ntn_number}</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      {vendor.contact_person && (
                        <div className="flex items-center gap-1.5">
                          <User className="h-3 w-3" />
                          <span>{vendor.contact_person}</span>
                        </div>
                      )}
                      {vendor.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3 w-3" />
                          <span>{vendor.phone}</span>
                        </div>
                      )}
                      {vendor.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{vendor.email}</span>
                        </div>
                      )}
                      {vendor.bank_name && (
                        <div className="flex items-center gap-1.5">
                          <CreditCard className="h-3 w-3" />
                          <span>{vendor.bank_name}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                {!search.trim() && vendors.length > 5 && (
                  <p className="text-center text-[10px] text-muted-foreground pt-2 italic">
                    Showing top 5 of {vendors.length} vendors. Start typing to filter.
                  </p>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {!search.trim() && (
          <p className="text-center text-[10px] text-muted-foreground py-2">
            Type at least 1 character to search • {vendors.length} vendors available
          </p>
        )}
      </CardContent>
    </Card>
  );
}
