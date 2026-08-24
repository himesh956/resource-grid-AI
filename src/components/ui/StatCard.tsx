import React from 'react';
import { LucideIcon } from 'lucide-react';

export type StatVariant = 'danger' | 'warning' | 'success' | 'info' | 'ai' | 'neutral';

interface StatCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  variant?: StatVariant;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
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
          iconBg: 'bg-rose-50 text-rose-600 border border-rose-100',
          valColor: 'text-rose-600',
          accent: 'border-l-4 border-l-rose-500'
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-50 text-amber-600 border border-amber-100',
          valColor: 'text-amber-700',
          accent: 'border-l-4 border-l-amber-500'
        };
      case 'success':
        return {
          iconBg: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
          valColor: 'text-emerald-700',
          accent: 'border-l-4 border-l-emerald-500'
        };
      case 'info':
        return {
          iconBg: 'bg-sky-50 text-sky-600 border border-sky-100',
          valColor: 'text-sky-700',
          accent: 'border-l-4 border-l-sky-500'
        };
      case 'ai':
        return {
          iconBg: 'bg-violet-50 text-violet-600 border border-violet-100',
          valColor: 'text-violet-700',
          accent: 'border-l-4 border-l-violet-500'
        };
      default:
        return {
          iconBg: 'bg-slate-100 text-slate-600 border border-slate-200',
          valColor: 'text-slate-900',
          accent: ''
        };
    }
  };

  const style = getColors();

  return (
    <div
      id={id}
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm transition-all duration-150 ${style.accent} ${
        onClick ? 'cursor-pointer hover:border-slate-300 hover:shadow' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold tracking-tight ${style.valColor}`}>
              {value}
            </span>
            {trend && <span className="text-xs font-medium text-slate-400">{trend}</span>}
          </div>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className={`rounded-lg p-2.5 shrink-0 ${style.iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};
