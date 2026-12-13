import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Loader2 } from 'lucide-react';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'gold';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

const variantStyles = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm disabled:bg-brand-300 dark:bg-brand-600 dark:hover:bg-brand-500',
  secondary:
    'bg-primary-100 text-brand-900 hover:bg-primary-200 active:bg-primary-300 dark:bg-primary-900/60 dark:text-primary-300 dark:hover:bg-primary-800/80',
  outline:
    'border border-primary-200 text-primary-700 hover:bg-primary-50 dark:border-primary-700 dark:text-primary-200 dark:hover:bg-primary-900/50',
  ghost:
    'text-gray-700 hover:bg-primary-50/70 hover:text-brand-700 dark:text-gray-300 dark:hover:bg-primary-900/40 dark:hover:text-primary-300',
  destructive:
    'bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200 border border-primary-200/90 dark:bg-primary-950/60 dark:text-primary-300 dark:border-primary-800/80 dark:hover:bg-primary-900/60 shadow-xs font-semibold disabled:opacity-50',
  gold:
    'bg-gradient-to-r from-amber-500 to-gold-600 text-white font-medium hover:from-amber-600 hover:to-gold-700 shadow-sm shadow-gold-500/20',
} as const;

const sizeStyles = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-xl',
  lg: 'h-12 px-6 text-base rounded-2xl',
  icon: 'h-10 w-10 p-2 rounded-xl flex items-center justify-center',
} as const;

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  className?: string;
} = {}) {
  return cn(
    'inline-flex items-center justify-center font-medium transition-all duration-200 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    variantStyles[variant],
    sizeStyles[size],
    className,
  );
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={buttonVariants({ variant, size, className })}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
