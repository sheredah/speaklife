import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Card } from './Card';

export function EmptyState({
  icon,
  title,
  description,
  action,
  backHref,
  backLabel = 'رجوع',
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <Card className="p-8 text-center flex flex-col items-center justify-center gap-4">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[var(--surface-muted)] flex items-center justify-center text-[var(--primary)]">
          {icon}
        </div>
      )}
      <div className="space-y-1.5 max-w-md">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {action}
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{backLabel}</span>
          </Link>
        )}
      </div>
    </Card>
  );
}
