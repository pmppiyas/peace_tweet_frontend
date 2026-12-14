import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
}

export function Container({
  className,
  size = 'lg',
  children,
  ...props
}: ContainerProps) {
  const sizeStyles = {
    sm: 'max-w-3xl',
    md: 'max-w-5xl',
    lg: 'max-w-7xl',
    xl: 'max-w-7xl',
    '2xl': 'max-w-7xl',
    '3xl': 'max-w-7xl',
    full: 'max-w-full',
  };


  return (
    <div
      className={cn(
        'mx-auto w-full px-3 sm:px-4 lg:px-8',
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
