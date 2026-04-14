'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Building2,
  ChevronRight,
  FileText,
  Lock,
  Receipt,
  Shield,
  Users2,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: Receipt,
    title: 'Transaction Management',
    description: 'Record, track, and approve financial transactions with automated tax calculations and multi-level approval workflows.',
    color: 'from-blue-500 to-cyan-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Interactive dashboards with live charts showing disbursement trends, payment breakdowns, and vendor performance.',
    color: 'from-emerald-500 to-teal-400',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Users2,
    title: 'Vendor Registry',
    description: 'Comprehensive vendor management with NTN/NIC tracking, bank details, and complete transaction history per vendor.',
    color: 'from-violet-500 to-purple-400',
    bg: 'bg-violet-500/10',
  },
  {
    icon: FileText,
    title: 'Intelligent Reports',
    description: 'Generate tax summaries, vendor-wise breakdowns, and transaction registers — export to PDF or Excel instantly.',
    color: 'from-amber-500 to-orange-400',
    bg: 'bg-amber-500/10',
  },
];

const stats = [
  { label: 'Transactions Processed', value: '10K+', suffix: '' },
  { label: 'Tax Compliance', value: '99.9', suffix: '%' },
  { label: 'Active Vendors', value: '500', suffix: '+' },
  { label: 'Reports Generated', value: '2K', suffix: '+' },
];

function AnimatedCounter({ target, suffix }: { target: string; suffix: string }) {
  const [count, setCount] = useState(0);
  const numericPart = parseInt(target.replace(/[^0-9]/g, ''));

  useEffect(() => {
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
  }, [numericPart]);

  const display = target.includes('K') ? `${(count / 1000).toFixed(count >= numericPart ? 0 : 1)}K` : count.toString();
  return <span>{target.includes('K') && count >= numericPart ? target.replace(suffix, '') : display}{suffix}</span>;
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0c1222] text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/8 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-teal-500/6 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] bg-violet-600/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-50 flex items-center justify-between px-6 md:px-12 lg:px-20 py-5 border-b border-white/5 backdrop-blur-xl bg-[#0c1222]/80">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 shadow-lg shadow-blue-500/25">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">AccuBooks</span>
            <span className="hidden sm:inline text-xs text-slate-500 ml-2">Finance Manager</span>
          </div>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
          <a href="#stats" className="text-sm text-slate-400 hover:text-white transition-colors">Why Us</a>
          <Link href="/login" className="text-sm text-slate-400 hover:text-white transition-colors">Sign In</Link>
          <Link
            href="/login"
            className="h-10 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 text-sm font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 hover:scale-105"
          >
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <Link href="/login" className="md:hidden h-10 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 text-sm font-semibold flex items-center">
          Login
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-16 md:pt-32 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-teal-500/20 bg-teal-500/5 text-teal-400 text-xs font-semibold mb-8 uppercase tracking-widest">
            <Zap className="h-3.5 w-3.5" /> Enterprise-Grade Financial Management
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] mb-6">
            Manage Finances with{' '}
            <span className="bg-gradient-to-r from-blue-400 via-teal-400 to-emerald-400 bg-clip-text text-transparent">
              Precision & Clarity
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto mb-10">
            A complete accounts management platform for recording transactions, computing taxes automatically, managing vendors, and generating compliance-ready financial reports.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="h-14 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 text-base font-bold flex items-center gap-3 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
            >
              Open Dashboard <ChevronRight className="h-5 w-5" />
            </Link>
            <Link
              href="/login"
              className="h-14 px-8 rounded-2xl border border-white/10 bg-white/5 text-base font-semibold flex items-center gap-3 hover:bg-white/10 transition-all duration-300"
            >
              <Lock className="h-4 w-4" /> Sign In
            </Link>
          </div>
        </motion.div>

        {/* Floating cards decoration */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-16 w-full max-w-5xl"
        >
          <div className="relative rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-sm p-1 shadow-2xl">
            <div className="rounded-2xl bg-gradient-to-br from-[#0e1629] to-[#111a2e] p-6 md:p-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {[
                  { label: 'Total Disbursed', value: 'PKR 8.92M', color: 'text-emerald-400', bar: 'from-emerald-500 to-teal-400' },
                  { label: 'Tax Deducted', value: 'PKR 1.25M', color: 'text-amber-400', bar: 'from-amber-500 to-orange-400' },
                  { label: 'Pending', value: '3 Approvals', color: 'text-blue-400', bar: 'from-blue-500 to-cyan-400' },
                  { label: 'Active Vendors', value: '9 Partners', color: 'text-violet-400', bar: 'from-violet-500 to-purple-400' },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="rounded-xl border border-white/5 bg-white/[0.03] p-4"
                  >
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">{item.label}</p>
                    <p className={`text-lg md:text-xl font-black ${item.color}`}>{item.value}</p>
                    <div className={`h-1 w-full rounded-full bg-gradient-to-r ${item.bar} mt-3 opacity-60`} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="text-center mb-16">
          <p className="text-sm font-bold text-teal-400 uppercase tracking-widest mb-3">Core Capabilities</p>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">
            Everything You Need to{' '}
            <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Stay in Control
            </span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 hover:border-white/15 hover:bg-white/[0.04] transition-all duration-500"
            >
              <div className={`h-14 w-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`h-7 w-7 bg-gradient-to-r ${feature.color} bg-clip-text`} style={{ color: feature.color.includes('blue') ? '#3b82f6' : feature.color.includes('emerald') ? '#10b981' : feature.color.includes('violet') ? '#8b5cf6' : '#f59e0b' }} />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="relative z-10 px-6 md:px-12 lg:px-20 py-20">
        <div className="max-w-5xl mx-auto rounded-3xl border border-white/[0.06] bg-gradient-to-br from-blue-600/10 via-transparent to-teal-600/10 p-10 md:p-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-3xl md:text-5xl font-black bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent mb-2">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Banner */}
      <section className="relative z-10 px-6 md:px-12 lg:px-20 py-16">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-8 rounded-3xl border border-white/[0.06] bg-white/[0.02] p-10 md:p-14">
          <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-teal-500/20 border border-blue-500/20">
            <Shield className="h-10 w-10 text-blue-400" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-2">Enterprise Security Built-In</h3>
            <p className="text-slate-400 leading-relaxed">
              Role-based access control, complete audit trails, and Row Level Security powered by Supabase ensure your financial data is protected at every layer. Every action is logged, every change is traceable.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 text-center px-6 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-5xl font-black mb-6">
            Ready to Streamline Your{' '}
            <span className="bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent">
              Financial Operations?
            </span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto mb-10 text-lg">
            Start managing transactions, tracking taxes, and generating reports — all from one unified platform.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex h-14 px-10 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 text-base font-bold items-center gap-3 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
          >
            Launch Dashboard <ArrowRight className="h-5 w-5" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 md:px-12 lg:px-20 py-10">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-teal-400">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-sm">AccuBooks</span>
            <span className="text-xs text-slate-600">© 2026</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <span>Built with Next.js & Supabase</span>
            <span>•</span>
            <span>Enterprise Finance Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
