import type { ReactNode } from 'react';

interface EnTextProps {
  children: ReactNode;
  mono?: boolean;
  className?: string;
  as?: 'span' | 'p' | 'div';
}

export function EnText({
  children,
  mono = false,
  className = '',
  as: Tag = 'span',
}: EnTextProps) {
  return (
    <Tag
      dir="ltr"
      className={`[unicode-bidi:isolate] ${mono ? 'font-mono-en' : 'font-en'} ${className}`}
    >
      {children}
    </Tag>
  );
}
