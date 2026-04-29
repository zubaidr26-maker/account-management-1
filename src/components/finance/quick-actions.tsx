'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Plus, UserPlus, FileBarChart, Calculator } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const actions = [
  {
    title: 'New Transaction',
    description: 'Record a new disbursement',
    href: '/transactions/new',
    icon: Plus,
    gradient: 'from-blue-500 to-cyan-500',
    shadow: 'shadow-blue-500/20',
  },
  {
    title: 'Add Vendor',
    description: 'Register a new vendor',
    href: '/vendors/new',
    icon: UserPlus,
    gradient: 'from-emerald-500 to-teal-500',
    shadow: 'shadow-emerald-500/20',
  },
  {
    title: 'View Reports',
    description: 'Generate financial reports',
    href: '/reports',
    icon: FileBarChart,
    gradient: 'from-violet-500 to-purple-500',
    shadow: 'shadow-violet-500/20',
  },
];

interface QuickActionsProps {
  onOpenCalculator?: () => void;
}

export function QuickActions({ onOpenCalculator }: QuickActionsProps) {
  return (
    <Card className="glass-card h-full">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-foreground">Quick Actions</CardTitle>
        <CardDescription className="text-muted-foreground">Common workflows at your fingertips</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action, idx) => (
            <Link key={action.title} href={action.href}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`p-4 rounded-xl border border-border bg-accent/30 hover:border-blue-500/20 transition-colors cursor-pointer group`}
              >
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3 shadow-lg ${action.shadow} group-hover:scale-110 transition-transform`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <p className="text-sm font-bold text-foreground">{action.title}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{action.description}</p>
              </motion.div>
            </Link>
          ))}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenCalculator}
            className="p-4 rounded-xl border border-border bg-accent/30 hover:border-amber-500/20 transition-colors cursor-pointer group"
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mb-3 shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
              <Calculator className="h-5 w-5 text-white" />
            </div>
            <p className="text-sm font-bold text-foreground">Tax Calculator</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Quick tax estimation</p>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
}
