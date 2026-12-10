import React from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: number | string;
  helper?: string;
  icon: React.ReactNode;
  accent?: 'navy' | 'blue' | 'amber' | 'emerald';
}

export function StatCard({
  label,
  value,
  helper,
  icon,
  accent = 'navy',
}: StatCardProps) {
  const iconBg =
    accent === 'blue'
      ? 'bg-blue-50 text-blue-600'
      : accent === 'amber'
        ? 'bg-amber-50 text-amber-600'
        : accent === 'emerald'
          ? 'bg-emerald-50 text-emerald-600'
          : 'bg-slate-100 text-slate-700';

  return (
    <Card className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          {value}
        </p>
        {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
        {icon}
      </div>
    </Card>
  );
}
