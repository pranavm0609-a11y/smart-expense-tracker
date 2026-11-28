import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const DashboardCard = ({ title, value, subtext, icon: Icon, type = 'default', trend = null }) => {
  const getStyles = () => {
    switch (type) {
      case 'income':
        return {
          iconBg: 'bg-emerald-500/15 text-emerald-500',
          border: 'hover:border-emerald-400/40 dark:hover:border-emerald-600/40',
          accent: 'from-emerald-500 to-emerald-400',
          glow: 'shadow-emerald-500/10',
        };
      case 'expense':
        return {
          iconBg: 'bg-rose-500/15 text-rose-500',
          border: 'hover:border-rose-400/40 dark:hover:border-rose-600/40',
          accent: 'from-rose-500 to-rose-400',
          glow: 'shadow-rose-500/10',
        };
      case 'balance':
        return {
          iconBg: 'bg-teal-500/15 text-teal-500',
          border: 'hover:border-teal-400/40 dark:hover:border-teal-600/40',
          accent: 'from-teal-500 to-teal-400',
          glow: 'shadow-teal-500/10',
        };
      case 'budget':
        return {
          iconBg: 'bg-indigo-500/15 text-indigo-500',
          border: 'hover:border-indigo-400/40 dark:hover:border-indigo-600/40',
          accent: 'from-indigo-500 to-indigo-400',
          glow: 'shadow-indigo-500/10',
        };
      default:
        return {
          iconBg: 'bg-slate-500/15 text-slate-500',
          border: 'hover:border-slate-400/40 dark:hover:border-slate-600/40',
          accent: 'from-slate-500 to-slate-400',
          glow: 'shadow-slate-500/10',
        };
    }
  };

  const styles = getStyles();

  return (
    <div className={`
      relative bg-white dark:bg-[#1e293b] 
      border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm
      transition-all duration-300 hover:shadow-lg hover:translate-y-[-2px] ${styles.glow}
      ${styles.border}
    `}>
      {/* Accent strip */}
      <div className={`absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl bg-gradient-to-r ${styles.accent}`} />

      {/* Top row: title + icon */}
      <div className="flex items-start justify-between gap-3 mt-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 leading-tight">
          {title}
        </span>
        {/* Icon box — fixed size, never shrinks */}
        <div
          className={`flex items-center justify-center w-9 h-9 rounded-xl ${styles.iconBg} flex-shrink-0`}
          style={{ minWidth: '2.25rem', minHeight: '2.25rem' }}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Value — auto-scales font so it never overflows */}
      <div className="mt-3">
        <h3
          className="font-bold tracking-tight text-slate-800 dark:text-slate-100 break-words leading-tight"
          style={{ fontSize: 'clamp(1.25rem, 3vw, 1.875rem)' }}
        >
          {value}
        </h3>
      </div>

      {/* Bottom row: trend + subtext */}
      <div className="mt-3 flex items-center gap-2 flex-wrap">
        {trend && (
          <span className={`
            inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-lg
            ${trend.value >= 0
              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400'}
          `}>
            {trend.value >= 0
              ? <TrendingUp className="w-3.5 h-3.5 mr-1" />
              : <TrendingDown className="w-3.5 h-3.5 mr-1" />}
            {Math.abs(trend.value)}%
          </span>
        )}
        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          {subtext}
        </span>
      </div>
    </div>
  );
};

export default DashboardCard;
