'use client';

import React from 'react';
import { onLoginClick } from '@/lib/oauth';

interface CyberLoginButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary';
  children?: React.ReactNode;
}

export function CyberLoginButton({
  className = '',
  size = 'md',
  variant = 'primary',
  children = '登录 / 注册'
}: CyberLoginButtonProps) {
  const baseClasses = 'px-4 py-2 text-sm font-bold rounded-lg shadow-sm transition-colors';

  const variantClasses = {
    primary: 'bg-primary text-white hover:bg-amber-700',
    secondary: 'bg-white dark:bg-surface-dark border border-gray-200 dark:border-border-dark hover:bg-gray-50 dark:hover:bg-gray-700'
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-8 py-3 text-lg'
  };

  return (
    <button
      className={`top-login ${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      onClick={onLoginClick}
    >
      {children}
    </button>
  );
}
