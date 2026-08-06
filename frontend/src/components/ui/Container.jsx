import React from 'react';
import { cn } from '../../lib/cn';

export const Container = ({
  children,
  className,
  size = 'xl', // 'sm' | 'md' | 'lg' | 'xl' | 'full'
  ...props
}) => {
  const sizes = {
    sm: 'max-w-3xl',
    md: 'max-w-5xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-full',
  };

  return (
    <div
      className={cn("w-full mx-auto px-4 sm:px-6 lg:px-8", sizes[size], className)}
      {...props}
    >
      {children}
    </div>
  );
};
