'use client';

import { motion } from 'framer-motion';
import { 
  type LucideIcon, 
  ArrowRightLeft, 
  Banknote, 
  Receipt, 
  Clock,
  Building2,
  Users,
  CheckCircle2,
  AlertCircle,
  Calendar,
  History,
  Trash2,
  TrendingUp
} from 'lucide-react';

const icons = {
  'arrow-right-left': ArrowRightLeft,
  'banknote': Banknote,
  'receipt': Receipt,
  'clock': Clock,
  'building': Building2,
  'users': Users,
  'check-circle': CheckCircle2,
  'alert-circle': AlertCircle,
  'calendar': Calendar,
  'history': History,
  'trash': Trash2,
  'trending-up': TrendingUp,
};

export type StatIconName = keyof typeof icons;

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: StatIconName;
  trend?: { value: number; label: string };
  gradient: string;
  glassClass?: string;
  delay?: number;
}

export function StatCard({ title, value, subtitle, icon, trend, gradient, glassClass, delay = 0 }: StatCardProps) {
  const Icon = icon ? (icons[icon] || TrendingUp) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`group relative overflow-hidden rounded-2xl border border-border p-6 backdrop-blur-xl transition-all duration-300 hover:border-primary/30 hover:shadow-xl ${glassClass || 'bg-card/70'}`}
    >
      {/* Gradient accent strip at top */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${gradient} opacity-60`} />
      
      {/* Gradient glow background */}
      <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${gradient} opacity-15 blur-3xl transition-all duration-500 group-hover:opacity-25 group-hover:blur-2xl`} />
      
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0 space-y-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider truncate">{title}</p>
          <p className="text-lg md:text-xl font-black tracking-tight text-foreground">{value}</p>
          {subtitle && <p className="text-[10px] text-muted-foreground truncate">{subtitle}</p>}
          {trend && (
            <div className="flex items-center gap-1.5 pt-1">
              <span className={`text-[10px] font-black ${trend.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-[10px] text-muted-foreground">{trend.label}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} shadow-lg shadow-${gradient.split('-')[1]}-500/25`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
