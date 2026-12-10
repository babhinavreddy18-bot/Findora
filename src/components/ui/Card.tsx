import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  children,
  className = '',
  padding = 'md',
  ...props
}: CardProps) {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-6 sm:p-8'
          : 'p-5';

  return (
    <div
      className={`rounded-2xl border border-white/[0.1] bg-gradient-to-b from-[#17171C]/95 to-[#101013]/95 text-white backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_16px_36px_rgba(0,0,0,0.45)] transition-all duration-200 hover:border-[#C6F432]/30 ${padClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
