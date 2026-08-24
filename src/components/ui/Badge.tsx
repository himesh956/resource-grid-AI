import React from 'react';

export type BadgeVariant =
  | 'critical'
  | 'danger'
  | 'warning'
  | 'success'
  | 'info'
  | 'ai'
  | 'neutral'
  | 'outline';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = ''
}) => {
  const getStyles = () => {
    switch (variant) {
      case 'critical':
      case 'danger':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'warning':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'success':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'info':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'ai':
        return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'outline':
        return 'bg-transparent text-slate-700 border-slate-300';
      case 'neutral':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded-md border ${getStyles()} ${sizeClasses} ${className}`}
    >
      {children}
    </span>
  );
};
