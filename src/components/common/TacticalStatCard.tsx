import React from 'react';
import { LucideIcon } from 'lucide-react';

interface TacticalStatCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  variant?: 'danger' | 'warning' | 'success' | 'info' | 'neutral';
  onClick?: () => void;
}

export const TacticalStatCard: React.FC<TacticalStatCardProps> = ({
  id,
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'neutral',
  onClick
}) => {
  const getColors = () => {
    switch (variant) {
      case 'danger':
        return {
          border: 'border-rose-500/40 hover:border-rose-500',
          bg: 'bg-slate-900/90',
          iconBg: 'bg-rose-950/60 text-rose-400 border border-rose-800/50',
          valColor: 'text-rose-400',
          accent: 'bg-rose-500'
        };
      case 'warning':
        return {
          border: 'border-amber-500/40 hover:border-amber-500',
          bg: 'bg-slate-900/90',
          iconBg: 'bg-amber-950/60 text-amber-400 border border-amber-800/50',
          valColor: 'text-amber-400',
          accent: 'bg-amber-500'
        };
      case 'success':
        return {
          border: 'border-emerald-500/40 hover:border-emerald-500',
          bg: 'bg-slate-900/90',
          iconBg: 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50',
          valColor: 'text-emerald-400',
          accent: 'bg-emerald-500'
        };
      case 'info':
        return {
          border: 'border-cyan-500/40 hover:border-cyan-500',
          bg: 'bg-slate-900/90',
          iconBg: 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/50',
          valColor: 'text-cyan-400',
          accent: 'bg-cyan-500'
        };
      default:
        return {
          border: 'border-slate-800 hover:border-slate-700',
          bg: 'bg-slate-900/90',
          iconBg: 'bg-slate-800/80 text-slate-300 border border-slate-700',
          valColor: 'text-slate-100',
          accent: 'bg-slate-500'
        };
    }
  };

  const colors = getColors();

  return (
    <div
      id={id}
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-200 ${colors.border} ${colors.bg} ${
        onClick ? 'cursor-pointer hover:scale-[1.01]' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className={`font-mono text-2xl font-bold tracking-tight ${colors.valColor}`}>
              {value}
            </span>
            {trend && <span className="text-xs font-medium text-slate-400 font-mono">{trend}</span>}
          </div>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className={`rounded-lg p-2.5 ${colors.iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${colors.accent}`} />
    </div>
  );
};
