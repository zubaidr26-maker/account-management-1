'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileBarChart,
  LayoutDashboard,
  Lock,
  Menu,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users2,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Logo } from '@/components/shared/logo';

/* ─────────────── DATA ─────────────── */

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' },
];

const features = [
  {
    icon: LayoutDashboard,
    title: 'Real-Time Dashboard',
    description: 'Live KPI cards showing transactions, disbursements, and tax deductions with animated trend indicators.',
    bg: 'bg-blue-500/10',
    iconColor: '#3b82f6',
  },
  {
    icon: ArrowRightLeft,
    title: 'Transaction Hub',
    description: 'Create and track disbursements with automated WHT, income tax, and sales tax calculations.',
    bg: 'bg-emerald-500/10',
    iconColor: '#10b981',
  },
  {
    icon: Users2,
    title: 'Vendor Registry',
    description: 'Comprehensive profiles with NTN/NIC tracking, bank details, and full transaction histories.',
    bg: 'bg-violet-500/10',
    iconColor: '#8b5cf6',
  },
  {
    icon: FileBarChart,
    title: 'Intelligent Reports',
    description: 'Generate transaction registers and tax summaries. Export to PDF or Excel with one click.',
    bg: 'bg-amber-500/10',
    iconColor: '#f59e0b',
  },
  {
    icon: UserCog,
    title: 'Role Management',
    description: 'Manage access with role-based permissions — Admin, Accountant, and Viewer tiers.',
    bg: 'bg-rose-500/10',
    iconColor: '#f43f5e',
  },
  {
    icon: Settings,
    title: 'System Config',
    description: 'Customize tax rates, organization profiles, and branding from a central dashboard.',
    bg: 'bg-indigo-500/10',
    iconColor: '#6366f1',
  },
];

const steps = [
  { title: 'Register Vendors', desc: 'Add profiles with NTN and bank details.', icon: Users2, color: 'from-blue-500 to-cyan-500' },
  { title: 'Record Payments', desc: 'Automatic tax calculation based on rates.', icon: Receipt, color: 'from-emerald-500 to-teal-500' },
  { title: 'Approve Work', desc: 'Verify before processing disbursements.', icon: CheckCircle2, color: 'from-amber-500 to-orange-500' },
  { title: 'Export Reports', desc: 'Instant PDF and Excel financial summaries.', icon: FileBarChart, color: 'from-violet-500 to-purple-500' },
];

const faqs = [
  { q: 'How does tax calculation work?', a: 'AccuBooks automatically calculates Withholding, Income, and Sales taxes based on the rates you configure in settings.' },
  { q: 'Is my data secure?', a: 'Yes. We use Supabase Row Level Security (RLS) and JWT authentication to ensure your financial data is isolated and protected.' },
  { q: 'Can I export to Excel?', a: 'Absolutely. All reports can be exported to Excel, and transaction registers are available in PDF format.' },
];

/* ─────────────── COMPONENTS ─────────────── */

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`rounded-2xl border transition-all ${open ? 'border-blue-500/30 bg-blue-500/5' : 'border-border bg-accent/30'}`}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between p-6 text-left">
        <span className="text-sm font-semibold">{q}</span>
        <ChevronDown className={`h-4 w-4 transition-all ${open ? 'rotate-180 text-blue-400' : ''}`} />
      </button>
      {open && <p className="px-6 pb-6 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </div>
  );
}

/* ─────────────── PAGE ─────────────── */

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.98]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── Animated BG ── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500/5 rounded-full blur-[120px]" />
      </div>

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 transition-all ${scrolled ? 'bg-background/80 backdrop-blur-xl border-b border-border shadow-sm' : 'bg-transparent'}`}>
        <Logo />
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.label}</a>
          ))}
          <ThemeToggle />
          <Link href="/login" className="text-sm font-medium">Sign In</Link>
          <Link href="/signup" className="h-10 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 text-sm font-semibold text-white flex items-center gap-2">Get Started</Link>
        </div>
        <div className="lg:hidden flex items-center gap-4">
          <ThemeToggle />
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><Menu /></button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 pt-20 bg-background flex flex-col items-center gap-6 p-8 lg:hidden">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">{l.label}</a>
          ))}
          <Link href="/login" className="w-full h-12 rounded-xl border flex items-center justify-center">Sign In</Link>
          <Link href="/signup" className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 flex items-center justify-center font-bold text-white">Get Started</Link>
          <button onClick={() => setMobileMenuOpen(false)} className="p-2 border rounded-full mt-4"><X /></button>
        </div>
      )}

      {/* ── Hero ── */}
      <section ref={heroRef} className="relative z-10 text-center px-6 pt-32 pb-16">
        <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-teal-500/20 bg-teal-500/5 text-teal-500 text-xs font-bold mb-8 uppercase tracking-widest">
            <Sparkles className="h-3 w-3" /> Enterprise-Grade Accounts
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight mb-8">
            The Smarter Way to <span className="bg-gradient-to-r from-blue-500 via-teal-400 to-emerald-500 bg-clip-text text-transparent">Manage Finances</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Record transactions, automate tax compliance, and generate instant reports with enterprise-grade security for your business.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="h-14 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 text-base font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 hover:scale-105 transition-all">
              Start Free Trial <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/login" className="h-14 px-8 rounded-2xl border bg-accent/30 text-base font-semibold flex items-center gap-3">
              <Lock className="h-4 w-4" /> Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── Dashboard Preview ── */}
      <section className="relative z-10 px-6 pb-24">
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-5xl mx-auto rounded-3xl border border-border bg-accent/20 p-2 shadow-2xl">
          <div className="rounded-2xl bg-background overflow-hidden border">
            <div className="flex items-center gap-2 px-5 py-3 border-b bg-accent/10">
              <div className="flex gap-1.5"><div className="h-3 w-3 rounded-full bg-rose-500/50" /><div className="h-3 w-3 rounded-full bg-amber-500/50" /><div className="h-3 w-3 rounded-full bg-emerald-500/50" /></div>
              <div className="flex-1 text-center text-[10px] text-muted-foreground font-mono bg-accent/20 mx-auto max-w-[200px] rounded py-0.5 border">accubooks.app/dashboard</div>
            </div>
            <div className="p-6 bg-gradient-to-br from-background to-accent/20">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {['M7.5', 'M6.2', 'K840', '3'].map((v, i) => (
                  <div key={i} className="rounded-xl border bg-background/50 p-4">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Status {i+1}</p>
                    <p className="text-lg font-black">{v}</p>
                  </div>
                ))}
              </div>
              <div className="h-24 flex items-end gap-1 px-2">{[30, 50, 40, 70, 60, 90, 80, 100, 70, 85].map((h, i) => <div key={i} className="flex-1 bg-blue-500/30 rounded-t" style={{ height: `${h}%` }} />)}</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="relative z-10 py-24 px-6 bg-accent/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black mb-4">Powerful Features</h2>
            <p className="text-muted-foreground">Everything you need to stay in control of your financial data.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="p-8 rounded-2xl border bg-background hover:border-blue-500/30 transition-all group">
                <div className={`h-12 w-12 rounded-xl ${f.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-all`}>
                  <f.icon className="h-6 w-6" style={{ color: f.iconColor }} />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section id="how-it-works" className="py-24 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16"><h2 className="text-4xl md:text-5xl font-black">Simple Workflow</h2></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            {steps.map((s, i) => (
              <div key={i} className="text-center relative">
                <div className={`h-20 w-20 rounded-3xl bg-gradient-to-br ${s.color} flex items-center justify-center mx-auto mb-6 shadow-lg shadow-black/5`}><s.icon className="h-8 w-8 text-white" /></div>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
                {i < 3 && <div className="hidden lg:block absolute top-10 left-[70%] w-full h-[1px] bg-border" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security ── */}
      <section id="security" className="py-24 px-6 bg-emerald-500/5 border-y">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12 text-center md:text-left">
          <div className="h-20 w-20 flex-shrink-0 bg-emerald-500/20 rounded-2xl flex items-center justify-center"><ShieldCheck className="h-10 w-10 text-emerald-500" /></div>
          <div>
            <h2 className="text-3xl font-black mb-4">Enterprise-Grade Security</h2>
            <p className="text-muted-foreground leading-relaxed">Built on Supabase with Row Level Security (RLS), your financial data is fully isolated, encrypted, and accessible only to authorized roles.</p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-black text-center mb-16">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto rounded-3xl border bg-gradient-to-br from-blue-600/10 to-teal-600/10 p-12 md:p-20 text-center">
          <h2 className="text-3xl md:text-5xl font-black mb-8">Ready to Scale Your Finance?</h2>
          <Link href="/signup" className="h-14 px-10 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 text-lg font-bold text-white inline-flex items-center gap-3 hover:scale-105 transition-all">Get Started Free <ArrowRight /></Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div><Logo size="md" /><p className="text-sm text-muted-foreground mt-4">The ultimate financial management platform for modern businesses.</p></div>
          <div><h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-muted-foreground">Product</h4><div className="flex flex-col gap-2 text-sm text-muted-foreground"><Link href="/dashboard" className="hover:text-foreground">Dashboard</Link><Link href="/transactions" className="hover:text-foreground">Transactions</Link><Link href="/reports" className="hover:text-foreground">Reports</Link></div></div>
          <div><h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-muted-foreground">Legal</h4><div className="flex flex-col gap-2 text-sm text-muted-foreground"><a href="#" className="hover:text-foreground">Privacy</a><a href="#" className="hover:text-foreground">Terms</a><a href="#" className="hover:text-foreground">Security</a></div></div>
        </div>
        <div className="max-w-6xl mx-auto pt-8 border-t flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground gap-4">
          <p>© 2026 AccuBooks. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
