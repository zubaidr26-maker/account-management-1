'use client';

import { useState } from 'react';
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

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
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
import { deleteVendor, toggleVendorStatus } from '@/lib/actions/vendors';
import { Vendor } from '@/types/database.types';

export function VendorsList({ initialVendors }: { initialVendors: Vendor[] }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete vendor "${name}"? This cannot be undone.`)) return;
    try {
      await deleteVendor(id);
      toast.success(`Vendor "${name}" deleted`);
      setVendors(prev => prev.filter(v => v.id !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete vendor');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const result = await toggleVendorStatus(id, !currentStatus);
      if (!result) throw new Error('Vendor not found');
      
      toast.success(`Vendor ${currentStatus ? 'deactivated' : 'activated'}`);
      setVendors(prev => prev.map(v => v.id === id ? { ...v, is_active: !currentStatus } : v));
    } catch (error: any) {
      console.error('Toggle error:', error);
      toast.error(error.message || 'Failed to update status');
    }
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
      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card rounded-xl p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <Building2 className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{vendors.length}</p>
            <p className="text-xs text-muted-foreground">Total Vendors</p>
          </div>
        </div>
        <div className="glass-card rounded-xl p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <ToggleRight className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{vendors.filter(v => v.is_active).length}</p>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
        </div>
        <div className="glass-card rounded-xl p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <ToggleLeft className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{vendors.filter(v => !v.is_active).length}</p>
            <p className="text-xs text-muted-foreground">Inactive</p>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name, contact or email..."
          className="h-11 pl-10 bg-card/70 border-border text-foreground focus:border-blue-500/50"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVendors.length === 0 ? (
          <div className="col-span-full py-20 text-center text-muted-foreground glass-card rounded-2xl border-dashed">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-slate-600" />
            <p className="font-semibold text-muted-foreground">No vendors found</p>
            <p className="text-sm mt-1">Add your first vendor to get started</p>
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
                          vendor.type === 'vendor' ? 'border-blue-500/30 text-blue-400' : 'border-amber-500/30 text-amber-400'
                        }`}>
                          {vendor.type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-full flex items-center justify-center outline-none">
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 glass-card border-border bg-card text-foreground">
                        <DropdownMenuItem 
                          className="cursor-pointer hover:bg-muted/50 gap-2"
                          onClick={() => router.push(`/vendors/${vendor.id}`)}
                        >
                          <Edit2 className="h-4 w-4 text-blue-400" /> Edit Vendor
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="cursor-pointer hover:bg-muted/50 gap-2"
                          onClick={() => handleToggleStatus(vendor.id, vendor.is_active)}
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
                          onClick={() => handleDelete(vendor.id, vendor.name)}
                        >
                          <Trash2 className="h-4 w-4" /> Delete Vendor
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-3 mt-6">
                    <div className="flex items-center gap-3 font-medium">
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
