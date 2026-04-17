'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowRightLeft,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  FileBarChart,
  FileSpreadsheet,
  FileText,
  Globe,
  History,
  Layers,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  PieChart,
  Receipt,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCog,
  Users2,
  X,
  Zap,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

/* ─────────────── DATA ─────────────── */

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Modules', href: '#modules' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' },
];

const heroStats = [
  { label: 'Uptime', value: '99.9%' },
  { label: 'Tax Accuracy', value: '100%' },
  { label: 'Faster Reports', value: '10×' },
];

const features = [
  {
    icon: LayoutDashboard,
    title: 'Real-Time Dashboard',
    description:
      'Live KPI cards showing total transactions, disbursed amounts, tax deductions, and pending approvals — with animated trend indicators and interactive charts.',
    color: 'from-blue-500 to-cyan-400',
    bg: 'bg-blue-500/10',
    iconColor: '#3b82f6',
  },
  {
    icon: ArrowRightLeft,
    title: 'Transaction Management',
    description:
      'Create, track, and approve financial disbursements with automated WHT, income tax, and sales tax calculations. Multi-level approval workflows with complete audit trails.',
    color: 'from-emerald-500 to-teal-400',
    bg: 'bg-emerald-500/10',
    iconColor: '#10b981',
  },
  {
    icon: Users2,
    title: 'Vendor Registry',
    description:
      'Comprehensive vendor profiles with NTN/NIC tracking, bank details (IBAN, account info), contact management, and complete transaction history per vendor.',
    color: 'from-violet-500 to-purple-400',
    bg: 'bg-violet-500/10',
    iconColor: '#8b5cf6',
  },
  {
    icon: FileBarChart,
    title: 'Intelligent Reports',
    description:
      'Generate transaction registers, vendor-wise summaries, tax breakdown reports, and payment mode analysis — export to PDF or Excel with one click.',
    color: 'from-amber-500 to-orange-400',
    bg: 'bg-amber-500/10',
    iconColor: '#f59e0b',
  },
  {
    icon: UserCog,
    title: 'User & Role Management',
    description:
      'Manage team access with role-based permissions — Admin, Accountant, and Viewer tiers. Invite members, track activity, and control department assignments.',
    color: 'from-rose-500 to-pink-400',
    bg: 'bg-rose-500/10',
    iconColor: '#f43f5e',
  },
  {
    icon: Settings,
    title: 'System Configuration',
    description:
      'Customize organization profile, manage tax categories & rates, configure branding, and review complete audit logs with tamper-proof integrity checks.',
    color: 'from-indigo-500 to-blue-400',
    bg: 'bg-indigo-500/10',
    iconColor: '#6366f1',
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Register Vendors',
    description: 'Add vendor profiles with NTN, bank details, and contact information to your registry.',
    icon: Users2,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    step: '02',
    title: 'Create Transactions',
    description: 'Record financial disbursements with automatic tax calculation based on configured rates.',
    icon: Receipt,
    color: 'from-emerald-500 to-teal-500',
  },
  {
    step: '03',
    title: 'Approve & Process',
    description: 'Multi-level approval workflow ensures every transaction is verified before processing.',
    icon: CheckCircle2,
    color: 'from-amber-500 to-orange-500',
  },
  {
    step: '04',
    title: 'Generate Reports',
    description: 'Export comprehensive financial reports, tax summaries, and vendor analytics instantly.',
    icon: FileBarChart,
    color: 'from-violet-500 to-purple-500',
  },
];

const modules = [
  {
    title: 'Financial Dashboard',
    description: 'Bird\'s-eye view of your entire financial operation with real-time KPI tracking.',
    features: ['Total Transaction volume', 'Net Disbursement tracking', 'Tax deduction summaries', 'Pending approval queue', 'Disbursement trend charts', 'Payment mode breakdowns'],
    icon: LayoutDashboard,
    gradient: 'from-blue-600 to-cyan-500',
    image: null,
  },
  {
    title: 'Transaction Register',
    description: 'End-to-end transaction lifecycle management with automated compliance.',
    features: ['Auto-generated transaction numbers', 'WHT / Income / Sales tax calc', 'Cheque & bank transfer support', 'Status-based filtering', 'Bulk approval workflows', 'Net payment computation'],
    icon: ArrowRightLeft,
    gradient: 'from-emerald-600 to-teal-500',
    image: null,
  },
  {
    title: 'Vendor Management',
    description: 'Centralized vendor information hub connected to every financial touchpoint.',
    features: ['NTN & NIC verification', 'Bank details with IBAN', 'Contact & address records', 'Vendor-linked transactions', 'Active/inactive status toggle', 'Full payment history'],
    icon: Users2,
    gradient: 'from-violet-600 to-purple-500',
    image: null,
  },
  {
    title: 'Reporting Engine',
    description: 'Four specialized report types with flexible date, vendor, and status filters.',
    features: ['Transaction Register export', 'Vendor-wise summary', 'Tax Summary (WHT/Income/Sales)', 'Payment mode analysis', 'PDF & Excel export', 'Real-time data preview'],
    icon: FileBarChart,
    gradient: 'from-amber-600 to-orange-500',
    image: null,
  },
];

const securityFeatures = [
  {
    icon: ShieldCheck,
    title: 'Row Level Security',
    description: 'Every database table is protected with Supabase RLS policies ensuring data isolation.',
  },
  {
    icon: Lock,
    title: 'JWT Authentication',
    description: 'Supabase Auth with auto-refreshing JWT tokens and secure session management via SSR middleware.',
  },
  {
    icon: History,
    title: 'Complete Audit Trail',
    description: 'Every INSERT, UPDATE, and DELETE on transactions is automatically logged with timestamp and integrity verification.',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    description: 'Admin, Accountant, and Viewer permissions control who can create, approve, or only view transactions.',
  },
];

const techStack = [
  { name: 'Next.js 15', description: 'React framework with SSR', color: 'text-foreground' },
  { name: 'Supabase', description: 'PostgreSQL + Auth + RLS', color: 'text-emerald-400' },
  { name: 'TypeScript', description: 'Type-safe codebase', color: 'text-blue-400' },
  { name: 'Tailwind CSS', description: 'Utility-first styling', color: 'text-cyan-400' },
  { name: 'Framer Motion', description: 'Smooth animations', color: 'text-violet-400' },
  { name: 'Zod + RHF', description: 'Form validation', color: 'text-amber-400' },
];

const faqs = [
  {
    q: 'What tax types does AccuBooks handle?',
    a: 'AccuBooks automatically calculates Withholding Tax (WHT), Income Tax, and Sales Tax based on configurable rate categories. All deductions are reflected in the net payable amount.',
  },
  {
    q: 'Can multiple users work simultaneously?',
    a: 'Yes. AccuBooks supports multi-user access with Admin, Accountant, and Viewer roles. Each user sees only what their permissions allow, enforced at the database level via Row Level Security.',
  },
  {
    q: 'What export formats are available for reports?',
    a: 'You can export Transaction Registers as PDF and all other reports (vendor summaries, tax breakdowns, payment mode analysis) in Excel format — ready for sharing or archival.',
  },
  {
    q: 'How is financial data secured?',
    a: 'Data is secured with Supabase PostgreSQL with Row Level Security, JWT-based authentication, complete audit logging, and role-based access control. Every action is traceable.',
  },
  {
    q: 'Is the system suitable for Pakistani tax compliance?',
    a: 'Absolutely. AccuBooks is designed for PKR-based financial operations with NTN/NIC-based vendor tracking and Pakistan-specific tax category management for WHT, income, and sales tax.',
  },
  {
    q: 'Can I customize tax rates and organization info?',
    a: 'Yes. The Settings page allows admins to manage organization profile, add/edit/delete tax categories with custom rates, update branding, and review security configurations.',
  },
];

const stats = [
  { label: 'Transactions Processed', value: '10K', suffix: '+' },
  { label: 'Tax Compliance', value: '99.9', suffix: '%' },
  { label: 'Active Vendors', value: '500', suffix: '+' },
  { label: 'Reports Generated', value: '2K', suffix: '+' },
];

/* ─────────────── COMPONENTS ─────────────── */

function AnimatedCounter({ target, suffix }: { target: string; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const numericPart = parseInt(target.replace(/[^0-9]/g, ''));

  useEffect(() => {
    if (!isInView) return;
    let current = 0;
    const increment = numericPart / 60;
    const timer = setInterval(() => {
      current += increment;
      if (current >= numericPart) {
        setCount(numericPart);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 20);
    return () => clearInterval(timer);
  }, [numericPart, isInView]);

  const display = target.includes('K')
    ? `${(count / 1000).toFixed(count >= numericPart ? 0 : 1)}K`
    : count.toString();

  return (
    <span ref={ref}>
      {target.includes('K') && count >= numericPart ? target.replace(suffix, '') : display}
      {suffix}
    </span>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      className={`rounded-2xl border transition-all duration-300 ${
        open ? 'border-blue-500/30 bg-blue-500/5' : 'border-border bg-accent/30 hover:border-border/80'
      }`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-6 text-left"
      >
        <span className="text-sm font-semibold text-foreground pr-4">{q}</span>
        <ChevronDown
          className={`h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform duration-300 ${
            open ? 'rotate-180 text-blue-400' : ''
          }`}
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <p className="px-6 pb-6 text-sm text-muted-foreground leading-relaxed">{a}</p>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────── PAGE ─────────────── */

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">

      {/* ── Animated Background ── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/8 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-teal-500/6 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] bg-violet-600/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '4s' }} />
        <div className="absolute bottom-[30%] left-[15%] w-[25%] h-[25%] bg-amber-500/4 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '6s' }} />
      </div>

      {/* ── Navbar ── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 lg:px-20 py-4 transition-all duration-500 ${
          scrolled
            ? 'bg-background/90 backdrop-blur-xl border-b border-border shadow-lg shadow-black/5'
            : 'bg-transparent'
        }`}
      >
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 shadow-lg shadow-blue-500/25">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">AccuBooks</span>
            <span className="hidden sm:inline text-xs text-muted-foreground ml-2">Finance Manager</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors relative group"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <ThemeToggle />
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">
            Sign In
          </Link>
          <Link
            href="/signup"
            className="h-10 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 text-sm font-semibold text-white flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 hover:scale-105"
          >
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-3">
          <ThemeToggle />
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg hover:bg-accent">
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed inset-0 z-40 pt-20 bg-background/98 backdrop-blur-xl lg:hidden"
        >
          <div className="flex flex-col items-center gap-6 p-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg font-medium text-foreground hover:text-blue-400 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-3 w-full max-w-xs mt-4">
              <Link
                href="/login"
                className="h-12 rounded-xl border border-border text-center flex items-center justify-center font-medium hover:bg-accent transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="h-12 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 text-center flex items-center justify-center font-bold text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* ══════════════════════════════════════════════ */}
      {/* ── HERO SECTION ── */}
      {/* ══════════════════════════════════════════════ */}
      <section ref={heroRef} className="relative z-10 flex flex-col items-center text-center px-6 pt-28 pb-8 md:pt-40 md:pb-12">
        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="max-w-5xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-teal-500/20 bg-teal-500/5 text-teal-500 dark:text-teal-400 text-xs font-semibold mb-8 uppercase tracking-widest"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Enterprise-Grade Financial Management
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-[5.5rem] font-black tracking-tight leading-[1.05] mb-8"
          >
            The Smarter Way to{' '}
            <span className="relative">
              <span className="bg-gradient-to-r from-blue-500 via-teal-400 to-emerald-500 bg-clip-text text-transparent">
                Manage Finances
              </span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full origin-left"
              />
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-10 font-medium"
          >
            AccuBooks is a complete accounts management platform for recording transactions, automating
            Pakistani tax compliance (WHT, Income & Sales Tax), managing vendors, and generating
            instant financial reports — all secured with enterprise-grade Row Level Security.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <Link
              href="/signup"
              className="h-14 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 text-base font-bold text-white flex items-center gap-3 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
            >
              Start Free Account <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/login"
              className="h-14 px-8 rounded-2xl border border-border bg-muted/50 text-base font-semibold flex items-center gap-3 hover:bg-muted transition-all duration-300"
            >
              <Lock className="h-4 w-4" /> Sign In to Dashboard
            </Link>
          </motion.div>

          {/* Hero Mini Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex items-center justify-center gap-8 md:gap-12"
          >
            {heroStats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl md:text-3xl font-black bg-gradient-to-r from-blue-500 to-teal-400 bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── Dashboard Preview Card ── */}
      <section className="relative z-10 px-6 md:px-12 lg:px-20 pb-20 md:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-6xl mx-auto"
        >
          <div className="relative rounded-3xl border border-border bg-accent/20 backdrop-blur-sm p-1.5 shadow-2xl shadow-blue-500/5">
            {/* Window chrome */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
              <div className="flex gap-2">
                <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="flex items-center gap-2 px-4 py-1 rounded-lg bg-muted/50 border border-border text-[10px] text-muted-foreground font-mono">
                  <Lock className="h-3 w-3 text-emerald-400" />
                  accubooks.app/dashboard
                </div>
              </div>
            </div>

            {/* Dashboard Preview Content */}
            <div className="rounded-b-2xl bg-gradient-to-br from-sidebar to-card p-6 md:p-8">
              {/* Top bar preview */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center">
                    <Building2 className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">AccuBooks</p>
                    <p className="text-[9px] text-muted-foreground">Finance Manager</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-8 px-3 rounded-lg bg-accent/50 border border-border flex items-center gap-2 text-[10px] text-muted-foreground">
                    <Search className="h-3 w-3" /> Search...
                  </div>
                  <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
                {[
                  { label: 'Total Transactions', value: 'PKR 12.5M', color: 'text-blue-400', trend: '+12.5%', bar: 'from-blue-500 to-cyan-400' },
                  { label: 'Net Disbursed', value: 'PKR 10.8M', color: 'text-emerald-400', trend: '+8.2%', bar: 'from-emerald-500 to-teal-400' },
                  { label: 'Tax Deducted', value: 'PKR 1.7M', color: 'text-amber-400', trend: '+4.1%', bar: 'from-amber-500 to-orange-400' },
                  { label: 'Pending Approvals', value: '3', color: 'text-rose-400', trend: '-15.4%', bar: 'from-rose-500 to-pink-400' },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="rounded-xl border border-border bg-accent/50 p-4"
                  >
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold mb-2">{item.label}</p>
                    <div className="flex items-end justify-between">
                      <p className={`text-base md:text-lg font-black ${item.color}`}>{item.value}</p>
                      <span className={`text-[9px] font-bold ${item.trend.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.trend}
                      </span>
                    </div>
                    <div className={`h-1 w-full rounded-full bg-gradient-to-r ${item.bar} mt-3 opacity-60`} />
                  </motion.div>
                ))}
              </div>

              {/* Chart placeholder */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-xl border border-border bg-accent/30 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Disbursement Trends</p>
                    <p className="text-[9px] text-muted-foreground">FY 2025-26</p>
                  </div>
                  {/* SVG Chart */}
                  <div className="h-32 flex items-end gap-1.5">
                    {[35, 55, 45, 70, 60, 80, 75, 90, 65, 85, 95, 70].map((h, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${h}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-blue-500/80 to-teal-400/60"
                      />
                    ))}
                  </div>
                  <div className="flex justify-between mt-2">
                    {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m) => (
                      <span key={m} className="text-[7px] text-muted-foreground font-mono">{m}</span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-accent/30 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Payment Modes</p>
                  <div className="space-y-3">
                    {[
                      { mode: 'Bank Transfer', pct: 65, color: 'bg-blue-500' },
                      { mode: 'Cheque', pct: 25, color: 'bg-emerald-500' },
                      { mode: 'Cash', pct: 10, color: 'bg-amber-500' },
                    ].map((item) => (
                      <div key={item.mode}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-foreground font-medium">{item.mode}</span>
                          <span className="text-[10px] text-muted-foreground font-bold">{item.pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${item.pct}%` }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.5, duration: 0.8 }}
                            className={`h-full rounded-full ${item.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-border">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Recent Activity</p>
                    {[
                      { text: 'TXN-2026-042 approved', time: '2m ago', color: 'bg-emerald-400' },
                      { text: 'New vendor registered', time: '15m ago', color: 'bg-blue-400' },
                      { text: 'Report exported (PDF)', time: '1h ago', color: 'bg-amber-400' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 py-1.5">
                        <div className={`h-1.5 w-1.5 rounded-full ${item.color}`} />
                        <span className="text-[10px] text-foreground flex-1 truncate">{item.text}</span>
                        <span className="text-[9px] text-muted-foreground">{item.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── TRUSTED BY / STATS BAR ── */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 px-6 md:px-12 lg:px-20 py-16">
        <div className="max-w-6xl mx-auto rounded-3xl border border-border bg-gradient-to-br from-blue-600/10 via-transparent to-teal-600/10 p-8 md:p-14">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] mb-10"
          >
            Trusted by finance teams for accuracy & compliance
          </motion.p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-3xl md:text-5xl font-black bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mb-2">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── FEATURES GRID ── */}
      {/* ══════════════════════════════════════════════ */}
      <section id="features" className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-sm font-bold text-teal-500 dark:text-teal-400 uppercase tracking-widest mb-3">Core Capabilities</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-4">
              Everything You Need to{' '}
              <span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">
                Stay in Control
              </span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Six powerful modules working together to give you complete financial transparency and compliance.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group relative rounded-2xl border border-border bg-accent/30 p-7 hover:border-blue-500/20 hover:bg-accent/60 transition-all duration-500 hover:shadow-lg hover:shadow-blue-500/5"
              >
                <div
                  className={`h-14 w-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="h-7 w-7" style={{ color: feature.iconColor }} />
                </div>
                <h3 className="text-lg font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">{feature.description}</p>
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── HOW IT WORKS ── */}
      {/* ══════════════════════════════════════════════ */}
      <section id="how-it-works" className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-sm font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest mb-3">Simple Workflow</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight">
              How{' '}
              <span className="bg-gradient-to-r from-teal-400 to-emerald-500 bg-clip-text text-transparent">
                AccuBooks
              </span>{' '}
              Works
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                {i < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[calc(50%+3rem)] w-[calc(100%-3rem)] h-[2px] bg-gradient-to-r from-border to-transparent" />
                )}
                <div className="text-center">
                  <div className={`h-24 w-24 rounded-3xl bg-gradient-to-br ${step.color} mx-auto mb-6 flex items-center justify-center shadow-xl`}>
                    <step.icon className="h-10 w-10 text-white" />
                  </div>
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] block mb-2">
                    Step {step.step}
                  </span>
                  <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── MODULE DEEP DIVES ── */}
      {/* ══════════════════════════════════════════════ */}
      <section id="modules" className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-sm font-bold text-violet-500 dark:text-violet-400 uppercase tracking-widest mb-3">Platform Modules</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight">
              Deep Dive into{' '}
              <span className="bg-gradient-to-r from-violet-500 to-purple-500 bg-clip-text text-transparent">
                Every Module
              </span>
            </h2>
          </motion.div>

          <div className="space-y-8">
            {modules.map((mod, i) => (
              <motion.div
                key={mod.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="group rounded-3xl border border-border bg-accent/20 overflow-hidden hover:border-blue-500/20 transition-all duration-500"
              >
                <div className={`flex flex-col ${i % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
                  {/* Left: Feature preview */}
                  <div className={`lg:w-5/12 p-8 md:p-10 bg-gradient-to-br ${mod.gradient} flex flex-col justify-center items-center relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-black/10" />
                    <div className="relative z-10 text-center">
                      <mod.icon className="h-16 w-16 text-white/90 mx-auto mb-4" />
                      <h3 className="text-2xl font-black text-white mb-2">{mod.title}</h3>
                      <p className="text-sm text-white/80 max-w-xs">{mod.description}</p>
                    </div>
                    {/* Decorative circles */}
                    <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/5" />
                    <div className="absolute -left-5 -top-5 w-24 h-24 rounded-full bg-white/5" />
                  </div>

                  {/* Right: Feature list */}
                  <div className="lg:w-7/12 p-8 md:p-10 flex flex-col justify-center">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {mod.features.map((feat) => (
                        <div key={feat} className="flex items-start gap-3">
                          <div className={`h-6 w-6 rounded-lg bg-gradient-to-br ${mod.gradient} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                            <Check className="h-3.5 w-3.5 text-white" />
                          </div>
                          <span className="text-sm text-foreground font-medium">{feat}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-8">
                      <Link
                        href="/signup"
                        className="inline-flex items-center gap-2 text-sm font-bold text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors group/link"
                      >
                        Explore {mod.title}
                        <ArrowRight className="h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── SECURITY SECTION ── */}
      {/* ══════════════════════════════════════════════ */}
      <section id="security" className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-sm font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-widest mb-3">Enterprise Security</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-4">
              Built with Security{' '}
              <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                at Every Layer
              </span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              From database-level row security to complete audit trails, every financial action is protected, logged, and traceable.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {securityFeatures.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-5 p-6 rounded-2xl border border-border bg-accent/30 hover:bg-emerald-500/5 hover:border-emerald-500/20 transition-all duration-500"
              >
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/15">
                  <feat.icon className="h-7 w-7 text-emerald-500 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold mb-1">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Security banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-10 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-8 text-center"
          >
            <p className="text-sm text-muted-foreground">
              <span className="font-bold text-emerald-500 dark:text-emerald-400">Every action is logged. </span>
              All INSERT, UPDATE, and DELETE operations on transactions are automatically captured in the audit trail with timestamp
              and integrity verification — ensuring complete transparency and regulatory compliance.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── TECH STACK ── */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 px-6 md:px-12 lg:px-20 py-16">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-3">Built With</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight">
              Modern Tech Stack
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {techStack.map((tech, i) => (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center p-5 rounded-2xl border border-border bg-accent/30 hover:bg-accent/60 transition-all duration-300"
              >
                <p className={`text-sm font-bold ${tech.color} mb-1`}>{tech.name}</p>
                <p className="text-[10px] text-muted-foreground">{tech.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── FAQ SECTION ── */}
      {/* ══════════════════════════════════════════════ */}
      <section id="faq" className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-sm font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest mb-3">Common Questions</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">
              Frequently Asked{' '}
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                Questions
              </span>
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <FaqItem q={faq.q} a={faq.a} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── FINAL CTA ── */}
      {/* ══════════════════════════════════════════════ */}
      <section className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="rounded-3xl border border-border bg-gradient-to-br from-blue-600/10 via-accent/30 to-teal-600/10 p-10 md:p-16 relative overflow-hidden">
            {/* BG decoration */}
            <div className="absolute top-0 left-0 w-40 h-40 rounded-full bg-blue-500/10 blur-[80px]" />
            <div className="absolute bottom-0 right-0 w-40 h-40 rounded-full bg-teal-500/10 blur-[80px]" />

            <div className="relative z-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 mx-auto mb-6 shadow-xl shadow-blue-500/25">
                <Building2 className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl md:text-5xl font-black mb-4">
                Ready to Streamline Your{' '}
                <span className="bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent">
                  Financial Operations?
                </span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto mb-10 text-lg">
                Join finance teams who trust AccuBooks for transaction management, automated tax compliance, vendor tracking, and instant report generation.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="h-14 px-10 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 text-base font-bold text-white flex items-center gap-3 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
                >
                  Create Free Account <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="h-14 px-10 rounded-2xl border border-border bg-muted/50 text-base font-semibold flex items-center gap-3 hover:bg-muted transition-all duration-300"
                >
                  Sign In <ChevronRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* ── FOOTER ── */}
      {/* ══════════════════════════════════════════════ */}
      <footer className="relative z-10 border-t border-border px-6 md:px-12 lg:px-20 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-400">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-lg">AccuBooks</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Enterprise-grade accounts management platform for financial transparency and tax compliance.
              </p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
                <span className="text-xs text-muted-foreground">All systems operational</span>
              </div>
            </div>

            {/* Platform */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Platform</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Dashboard', href: '/dashboard' },
                  { label: 'Transactions', href: '/transactions' },
                  { label: 'Vendors', href: '/vendors' },
                  { label: 'Reports', href: '/reports' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Account</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Sign In', href: '/login' },
                  { label: 'Create Account', href: '/signup' },
                  { label: 'User Management', href: '/users' },
                  { label: 'Settings', href: '/settings' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Features */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Features</h4>
              <ul className="space-y-3">
                {[
                  'Transaction Management',
                  'Tax Automation',
                  'Vendor Registry',
                  'Report Generation',
                  'Audit Trails',
                  'Role-Based Access',
                ].map((item) => (
                  <li key={item}>
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>© 2026 AccuBooks</span>
              <span>•</span>
              <span>Built with Next.js & Supabase</span>
              <span>•</span>
              <span>Enterprise Finance Platform</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <a href="#" className="hover:text-foreground transition-colors">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
