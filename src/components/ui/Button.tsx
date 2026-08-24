import React from 'react';
import { LucideIcon } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'outline' | 'ghost' | 'ai';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm border border-slate-900 active:bg-slate-950';
      case 'secondary':
        return 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 active:bg-slate-300';
      case 'danger':
        return 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm border border-rose-600 active:bg-rose-800';
      case 'success':
        return 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm border border-emerald-600 active:bg-emerald-800';
      case 'ai':
        return 'bg-violet-600 text-white hover:bg-violet-700 shadow-sm border border-violet-600 active:bg-violet-800';
      case 'outline':
        return 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 shadow-sm active:bg-slate-100';
      case 'ghost':
        return 'bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent';
      default:
        return 'bg-slate-900 text-white hover:bg-slate-800';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-2.5 py-1 text-xs gap-1.5 rounded-lg';
      case 'lg':
        return 'px-5 py-2.5 text-sm font-semibold gap-2 rounded-xl';
      case 'md':
      default:
        return 'px-3.5 py-1.5 text-xs font-semibold gap-2 rounded-lg';
    }
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${getVariantStyles()} ${getSizeStyles()} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        Icon && iconPosition === 'left' && <Icon className="h-3.5 w-3.5 shrink-0" />
      )}
      <span>{children}</span>
      {!loading && Icon && iconPosition === 'right' && <Icon className="h-3.5 w-3.5 shrink-0" />}
    </button>
  );
};
