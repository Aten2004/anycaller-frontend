import React from 'react';
import { ArrowRight } from 'lucide-react';

interface GradientButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  showArrow?: boolean;
  variant?: 'primary' | 'outline';
  className?: string;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
}

export function GradientButton({
  children,
  onClick,
  showArrow = false,
  variant = 'primary',
  className = '',
  type = 'button',
  fullWidth = false
}: GradientButtonProps) {
  const baseClasses = fullWidth ? 'w-full' : '';

  const variantClasses = {
    primary: 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white hover:shadow-xl',
    outline: 'border-2 border-gray-300 text-gray-700 hover:border-blue-500 hover:text-blue-600 hover:shadow-lg'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`group rounded-full px-8 py-4 text-lg font-medium transition-all ${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      <span className="flex items-center justify-center">
        {children}
        {showArrow && <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />}
      </span>
    </button>
  );
}
