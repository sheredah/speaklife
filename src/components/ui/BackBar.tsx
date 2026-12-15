import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

export function BackBar({
  href,
  label,
  rightSlot,
}: {
  href: string;
  label: string;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 mb-5">
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] transition"
      >
        <ArrowRight className="w-4 h-4" />
        <span>{label}</span>
      </Link>
      {rightSlot}
    </div>
  );
}
