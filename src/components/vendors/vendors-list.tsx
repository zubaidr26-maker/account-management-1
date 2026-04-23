'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Mail, 
  Phone, 
  Search, 
  User, 
  MoreVertical,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { deleteVendor, toggleVendorStatus } from '@/lib/actions/vendors.server';
import { Vendor } from '@/types/database.types';

export function VendorsList({ initialVendors }: { initialVendors: Vendor[] }) {
  const [isPending, startTransition] = useTransition();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="h-48 rounded-2xl bg-accent/20 border border-border/50" />
        ))}
      </div>
    );
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete vendor "${name}"? This cannot be undone.`)) return;
    startTransition(async () => {
      try {
        await deleteVendor(id);
        toast.success(`Vendor "${name}" deleted`);
        setVendors(prev => prev.filter(v => v.id !== id));
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete vendor');
      }
    });
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    console.log('[Vendors List] Toggle status clicked', { id, currentStatus });
    startTransition(async () => {
      try {
        const result = await toggleVendorStatus(id, !currentStatus);
        if (!result) throw new Error('Vendor not found');
        
        toast.success(`Vendor ${currentStatus ? 'deactivated' : 'activated'}`);
        setVendors(prev => prev.map(v => v.id === id ? { ...v, is_active: !currentStatus } : v));
      } catch (error: any) {
        console.error('[Vendors List] Toggle error:', error);
        toast.error(error.message || 'Failed to update status');
      }
    });
  };

  const filteredVendors = vendors.filter(vendor => 
    vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vendor.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vendor.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const gradients = [
    'from-blue-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-violet-500 to-purple-500',
    'from-amber-500 to-orange-500',
    'from-rose-500 to-pink-500',
    'from-sky-500 to-indigo-500',
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, contact or email..."
            className="h-11 pl-10 bg-card/70 border-border text-foreground focus:border-blue-500/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {vendors.length > 0 && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleToggleStatus(vendors[0].id, vendors[0].is_active)}
            disabled={isPending}
          >
            Debug Toggle First Vendor: {vendors[0].is_active ? 'Deactivate' : 'Activate'}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVendors.length === 0 ? (
          <div className="col-span-full py-20 text-center text-muted-foreground glass-card rounded-2xl border-dashed">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-slate-600" />
            <p className="font-semibold text-muted-foreground">No vendors found</p>
          </div>
        ) : (
          filteredVendors.map((vendor, idx) => (
            <motion.div
              key={vendor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
            >
              <Card className="glass-card group hover:border-blue-500/20 transition-all duration-300 overflow-hidden">
                <div className={`h-[2px] bg-gradient-to-r ${gradients[idx % gradients.length]} opacity-60`} />
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12 border border-border">
                        <AvatarFallback className={`bg-gradient-to-br ${gradients[idx % gradients.length]} text-foreground font-bold`}>
                          {getInitials(vendor.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-bold text-foreground group-hover:text-blue-400 transition-colors line-clamp-1">{vendor.name}</h3>
                        <Badge variant="outline" className={`mt-1 text-[9px] h-4 uppercase font-bold tracking-wider ${
                          vendor.is_active ? 'border-emerald-500/30 text-emerald-400' : 'border-slate-500/30 text-muted-foreground'
                        }`}>
                          {vendor.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 p-0 hover:bg-muted/50 rounded-full flex items-center justify-center outline-none transition-colors">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 glass-card border-border bg-card text-foreground">
                        <DropdownMenuItem 
                          className="cursor-pointer hover:bg-muted/50 gap-2"
                          onSelect={() => router.push(`/vendors/${vendor.id}`)}
                        >
                          <Edit2 className="h-4 w-4 text-blue-400" /> Edit Vendor
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="cursor-pointer hover:bg-muted/50 gap-2 font-bold"
                          disabled={isPending}
                          onSelect={() => handleToggleStatus(vendor.id, vendor.is_active)}
                        >
                          {vendor.is_active ? (
                            <><ToggleLeft className="h-4 w-4 text-amber-400" /> Deactivate</>
                          ) : (
                            <><ToggleRight className="h-4 w-4 text-emerald-400" /> Activate</>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-muted/50" />
                        <DropdownMenuItem 
                          className="cursor-pointer hover:bg-red-500/10 text-red-400 gap-2"
                          onSelect={() => handleDelete(vendor.id, vendor.name)}
                        >
                          <Trash2 className="h-4 w-4" /> Delete Vendor
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-3 mt-6">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span className="text-sm text-muted-foreground line-clamp-1">{vendor.contact_person || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span className="text-sm text-muted-foreground truncate">{vendor.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span className="text-sm text-muted-foreground">{vendor.phone || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${vendor.is_active ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-slate-600'}`} />
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${vendor.is_active ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                        {vendor.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {vendor.ntn_number && (
                      <span className="text-[10px] text-muted-foreground font-mono">NTN: {vendor.ntn_number}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
