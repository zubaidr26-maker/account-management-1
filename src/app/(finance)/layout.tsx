'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  ArrowRightLeft,
  Calculator,
  TrendingUp,
  FileX2,
  PlusCircle,
  ChevronLeft,
  Menu,
  LogOut,
  Bell,
} from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { useAppStore } from '@/lib/store';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/theme-toggle';
import { Logo } from '@/components/shared/logo';
import { GlobalSearch } from '@/components/shared/global-search';

const financeNavigation = [
  { name: 'My Workspace', href: '/finance', icon: Wallet },
  { name: 'Submit Request', href: '/finance/new-transaction', icon: PlusCircle },
  { name: 'My Submissions', href: '/finance/transactions', icon: ArrowRightLeft },
  { name: 'Tax Tools', href: '/finance/calculator', icon: Calculator },
  { name: 'Spending Trends', href: '/finance/trends', icon: TrendingUp },
  { name: 'Drafts & Alerts', href: '/finance/drafts', icon: FileX2 },
];

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { sidebarOpen, toggleSidebar } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: '/login' });
  };

  const user = session?.user;
  const displayName = mounted ? (user?.name || 'Finance User') : 'User';
  const displayRole = mounted ? ((user as any)?.role || 'authorized') : 'loading...';
  const initials = mounted ? (user?.name?.split(' ').map(n => n[0]).join('') || 'U') : 'U';

  const isNavActive = (href: string) => {
    if (href === '/finance') return pathname === '/finance';
    return pathname.startsWith(href);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 280 : 80 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="relative z-30 flex flex-col border-r border-border bg-sidebar backdrop-blur-2xl"
        >
          {/* Header & Toggle */}
          <div className="flex h-16 items-center justify-between px-4">
            <AnimatePresence mode="wait">
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <Logo size="sm" />
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={toggleSidebar}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="mt-1 flex-1 space-y-1 px-3">
            {financeNavigation.map((item) => {
              const isActive = isNavActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-foreground shadow-lg shadow-emerald-500/10 border border-emerald-500/15'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeFinanceNav"
                      className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-emerald-400 to-teal-500"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <item.icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-emerald-400' : ''}`} />
                  <AnimatePresence mode="wait">
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="whitespace-nowrap"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="border-t border-border p-3">
            <div className="flex items-center gap-3 rounded-xl p-2">
              <Avatar className="h-9 w-9 border border-border">
                <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-400 text-xs font-bold text-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <AnimatePresence mode="wait">
                {sidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 overflow-hidden"
                  >
                    <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                    <p className="truncate text-[10px] text-muted-foreground uppercase tracking-tight font-medium opacity-70">Authorized Access</p>
                  </motion.div>
                )}
              </AnimatePresence>
              {sidebarOpen && (
                <button
                  onClick={handleLogout}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </motion.aside>
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur-xl">
          <GlobalSearch />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground">
              <Bell className="h-5 w-5" />
            </button>
            <div className="hidden md:flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
              <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
              <span className="text-xs text-muted-foreground">Finance Mode</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 mesh-gradient">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
