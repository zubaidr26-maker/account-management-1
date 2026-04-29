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
import { getUsers, updateUserRole, toggleUserStatus, createUser } from '@/lib/actions/users';
import { toast } from 'sonner';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    department: 'General',
    role: 'user'
  });

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleStatusToggle = async (userId: string, currentStatus: boolean) => {
    try {
      await toggleUserStatus(userId, !currentStatus);
      toast.success(`User ${currentStatus ? 'deactivated' : 'reactivated'} successfully`);
      loadUsers();
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateUserRole(userId, newRole);
      toast.success(`User role updated to ${newRole}`);
      loadUsers();
    } catch (err) {
      toast.error('Failed to update user role');
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (formData.fullName.length < 3) {
      toast.error('Full name must be at least 3 characters');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsCreating(true);
    try {
      const result = await createUser(formData);
      if (result.success) {
        toast.success('Member added successfully');
        setIsAddModalOpen(false);
        setFormData({
          fullName: '',
          email: '',
          password: '',
          department: 'General',
          role: 'user'
        });
        loadUsers();
      } else {
        toast.error(result.error || 'Failed to add member');
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsCreating(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20 gap-1"><ShieldCheck className="h-3 w-3" /> Admin</Badge>;
      default:
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 gap-1"><ShieldAlert className="h-3 w-3" /> User</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Manage system access, roles, and department assignments for team members.">
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogTrigger render={
            <Button className="h-10 bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-500/20 hover:scale-105 transition-transform">
              <UserPlus className="mr-2 h-4 w-4" /> Add Member
            </Button>
          } />
          <DialogContent className="sm:max-w-[425px] glass-card border-border bg-card text-foreground">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-blue-400" /> Add New Member
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Create a new user by assigning their credentials and role.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddUser} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  placeholder="John Doe" 
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="bg-muted/50 border-border focus:border-blue-500/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="john@example.com" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="bg-muted/50 border-border focus:border-blue-500/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="bg-muted/50 border-border focus:border-blue-500/50"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select 
                    value={formData.department} 
                    onValueChange={(v) => setFormData({...formData, department: v})}
                  >
                    <SelectTrigger className="bg-muted/50 border-border">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-border bg-card text-foreground">
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="Audit">Audit</SelectItem>
                      <SelectItem value="Operations">Operations</SelectItem>
                      <SelectItem value="HR">HR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={(v) => setFormData({...formData, role: v})}
                  >
                    <SelectTrigger className="bg-muted/50 border-border">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-border bg-card text-foreground">
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button 
                  type="submit" 
                  disabled={isCreating}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-11"
                >
                  {isCreating ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding...</>
                  ) : 'Create Member Account'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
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
                        <DropdownMenuLabel>Change Role</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'admin')} className="cursor-pointer hover:bg-muted/50 gap-2"><ShieldCheck className="h-4 w-4 text-blue-400" /> Make Admin</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'user')} className="cursor-pointer hover:bg-muted/50 gap-2"><ShieldAlert className="h-4 w-4 text-emerald-400" /> Make User</DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-muted/50" />
                        <DropdownMenuItem 
                          onClick={() => handleStatusToggle(user.id, user.is_active)}
                          className={`cursor-pointer gap-2 ${user.is_active ? 'text-red-400 hover:bg-red-500/10' : 'text-emerald-400 hover:bg-emerald-500/10'}`}
                        >
                          {user.is_active ? <><UserX className="h-4 w-4" /> Deactivate Account</> : <><UserCheck className="h-4 w-4" /> Reactivate Account</>}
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
            Users are managed via NextAuth.js and stored in the enterprise database. All permission changes are recorded in system audit logs.
          </p>
        </div>
      </div>
    </div>
  );
}
