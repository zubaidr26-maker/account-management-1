'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  UserPlus, Search, MoreVertical, Shield, Mail, 
  UserCheck, UserX, History, ShieldCheck, ShieldAlert, ShieldQuestion, Loader2
} from 'lucide-react';

import { PageHeader } from '@/components/shared/page-header';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getUsers } from '@/lib/actions/users';
import { toast } from 'sonner';

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err) {
        toast.error('Failed to load users');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20 gap-1"><ShieldCheck className="h-3 w-3" /> Admin</Badge>;
      case 'accountant':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 gap-1"><ShieldAlert className="h-3 w-3" /> Accountant</Badge>;
      default:
        return <Badge className="bg-slate-500/10 text-muted-foreground border-slate-500/20 hover:bg-slate-500/20 gap-1"><ShieldQuestion className="h-3 w-3" /> Viewer</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Manage system access, roles, and department assignments for team members.">
        <Button className="h-10 bg-gradient-to-r from-blue-600 to-teal-500 text-foreground shadow-lg shadow-blue-500/20">
          <UserPlus className="mr-2 h-4 w-4" /> Invite Member
        </Button>
      </PageHeader>

      <Card className="glass-card">
        <CardContent className="p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name or department..." className="h-10 pl-10 bg-muted/50 border-border text-foreground focus:border-blue-500/50"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <UserX className="h-10 w-10 mb-3 opacity-50" />
            <p className="text-sm">{users.length === 0 ? 'No registered users yet. Users will appear here after they sign up.' : 'No users match your search.'}</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="pl-6 py-4 text-muted-foreground font-bold text-[10px] uppercase">User Profile</TableHead>
                <TableHead className="py-4 text-muted-foreground font-bold text-[10px] uppercase">Department</TableHead>
                <TableHead className="py-4 text-muted-foreground font-bold text-[10px] uppercase">Role</TableHead>
                <TableHead className="py-4 text-muted-foreground font-bold text-[10px] uppercase">Joined</TableHead>
                <TableHead className="py-4 text-muted-foreground font-bold text-[10px] uppercase text-center">Status</TableHead>
                <TableHead className="pr-6 py-4 text-right w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="border-border hover:bg-accent/50 transition-colors group">
                  <TableCell className="pl-6 py-5">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-border">
                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-foreground font-bold text-xs">
                          {user.full_name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-foreground group-hover:text-blue-400 transition-colors">{user.full_name || 'Unnamed User'}</span>
                        <span className="text-[10px] text-muted-foreground">ID: {user.id.substring(0, 8)}...</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-5"><span className="text-xs font-medium text-muted-foreground">{user.department || 'Unassigned'}</span></TableCell>
                  <TableCell className="py-5">{getRoleBadge(user.role)}</TableCell>
                  <TableCell className="py-5">
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <History className="h-3 w-3" />
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell className="py-5 text-center">
                    <Badge variant="outline" className={`text-[10px] h-5 font-bold uppercase tracking-wider ${
                      user.is_active ? 'border-emerald-500/30 text-emerald-400' : 'border-slate-500/30 text-muted-foreground'
                    }`}>{user.is_active ? 'Active' : 'Inactive'}</Badge>
                  </TableCell>
                  <TableCell className="pr-6 py-5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className={cn(buttonVariants({ variant: 'ghost' }), "h-8 w-8 p-0 text-muted-foreground hover:text-foreground rounded-full")}>
                        <MoreVertical className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 glass-card border-border bg-card text-foreground">
                        <DropdownMenuLabel>User Actions</DropdownMenuLabel>
                        <DropdownMenuItem className="cursor-pointer hover:bg-muted/50 gap-2"><UserCheck className="h-4 w-4 text-blue-400" /> Edit Profile</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer hover:bg-muted/50 gap-2"><Shield className="h-4 w-4 text-amber-400" /> Change Role</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer hover:bg-muted/50 gap-2"><Mail className="h-4 w-4 text-emerald-400" /> Send Password Reset</DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-muted/50" />
                        <DropdownMenuItem className={`cursor-pointer gap-2 ${user.is_active ? 'text-red-400 hover:bg-red-500/10' : 'text-emerald-400 hover:bg-emerald-500/10'}`}>
                          {user.is_active ? <><UserX className="h-4 w-4" /> Deactivate</> : <><UserCheck className="h-4 w-4" /> Reactivate</>}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/10 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-blue-400 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-blue-300">Security Note</h4>
          <p className="text-xs text-blue-200/60 leading-relaxed mt-1">
            Users are created through Supabase Authentication. All permission changes are recorded in system audit logs.
          </p>
        </div>
      </div>
    </div>
  );
}
