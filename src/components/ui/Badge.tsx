import type { ReactNode } from 'react';

type Tone = 'neutral' | 'primary' | 'emerald' | 'amber' | 'rose';

const TONE_CLASSES: Record<Tone, string> = {
  neutral: 'bg-[var(--surface-muted)] text-[var(--text-muted)] border-[var(--border)]',
  primary: 'bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/20',
  emerald: 'bg-[var(--emerald-soft)] text-[var(--emerald)] border-[var(--emerald)]/25',
  amber: 'bg-[var(--amber-soft)] text-[var(--amber)] border-[var(--amber)]/25',
  rose: 'bg-[var(--rose-soft)] text-[var(--rose)] border-[var(--rose)]/25',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
