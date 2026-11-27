import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'emerald' | 'amber';
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  pulse = false,
}) => {
  const styles = {
    default: 'bg-white/5 border-white/10 text-white/70',
    accent: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  }[variant];

  const dotColors = {
    default: 'bg-white/40',
    accent: 'bg-indigo-400',
    emerald: 'bg-emerald-400',
    amber: 'bg-amber-400',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono tracking-wider border backdrop-blur-md uppercase ${styles}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${dotColors} ${
          pulse ? 'animate-pulse' : ''
        }`}
      />
      {children}
    </span>
  );
};
