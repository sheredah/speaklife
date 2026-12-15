'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Brain,
  Compass,
  FileText,
  Headphones,
  Home,
  MessageCircle,
  MessageSquareText,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Sunset,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import type { ThemeMode } from '@/content/schema/types';
import { useAudio } from '../audio/AudioProvider';
import { useTheme } from '../providers/ThemeProvider';
import { WhatShouldISayModal } from '../search/WhatShouldISayModal';

const SIDEBAR_ITEMS = [
  { href: '/dashboard', label: 'مساحتي اليوم', icon: Home },
  { href: '/situations', label: 'مكتبة المواقف', icon: Compass },
  { href: '/vocabulary', label: 'الكلمات والمواضيع (20)', icon: BookOpen },
  { href: '/simulator', label: 'محاكي المحادثة (AI Coach)', icon: MessageCircle },
  { href: '/shadowing', label: 'الاستماع والـ Shadowing', icon: Headphones },
  { href: '/mistakes', label: 'أخطاء المصريين الشائعة', icon: AlertTriangle },
  { href: '/review', label: 'المراجعة الذكية (SRS)', icon: Brain },
  { href: '/sentences', label: 'مكتبة الجمل والإنقاذ', icon: MessageSquareText },
  { href: '/reader', label: 'القارئ التفاعلي', icon: FileText },
  { href: '/library', label: 'مكتبتي الشخصية', icon: Bookmark },
  { href: '/quality', label: 'تقرير جودة المحتوى', icon: ShieldCheck },
];

// Strictly 5 primary items on Mobile Bottom Navigation
const MOBILE_NAV_ITEMS = [
  { href: '/dashboard', label: 'اليوم', icon: Home },
  { href: '/situations', label: 'المواقف', icon: Compass },
  { href: '/vocabulary', label: 'الكلمات', icon: BookOpen },
  { href: '/reader', label: 'القارئ', icon: FileText },
  { href: '/library', label: 'مكتبتي', icon: Bookmark },
];

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'فاتح', icon: Sun },
  { id: 'dark', label: 'داكن', icon: Moon },
  { id: 'comfort', label: 'راحة العين', icon: Sunset },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useAudio();
  const [searchOpen, setSearchOpen] = useState(false);

  const isMinimalShell = pathname === '/' || pathname.startsWith('/onboarding');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Topbar */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--border)] bg-[var(--surface)]/92 backdrop-blur px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <Link
            href={isMinimalShell ? '/' : '/dashboard'}
            className="flex items-center gap-1.5 sm:gap-2 shrink-0"
          >
            <span className="w-8 h-8 rounded-xl bg-[var(--primary)] text-white font-en font-bold text-sm flex items-center justify-center shadow-sm">
              SL
            </span>
            <span className="font-en font-bold text-sm sm:text-base tracking-tight">SpeakLife</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/70 hover:border-[var(--primary)] text-xs sm:text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition cursor-pointer min-w-0 max-w-full"
          >
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--primary)] shrink-0" />
            <span className="sm:hidden truncate">أقول إيه؟</span>
            <span className="hidden sm:inline truncate">أقول إيه هنا؟</span>
            <kbd
              dir="ltr"
              className="hidden sm:inline-block text-[10px] font-mono-en px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] shrink-0"
            >
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Accent switcher */}
          <button
            type="button"
            onClick={() => setAccent(accent === 'en-US' ? 'en-GB' : 'en-US')}
            title="تبديل لهجة النطق الافتراضية"
            className="px-2 sm:px-2.5 py-1.5 rounded-xl border border-[var(--border)] text-xs font-en font-semibold hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
          >
            {accent === 'en-US' ? 'US' : 'UK'}
          </button>

          {/* 3-theme switcher */}
          <div
            className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-0.5"
            role="group"
            aria-label="اختر المظهر"
          >
            {THEME_OPTIONS.map((t) => {
              const Icon = t.icon;
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  title={t.label}
                  aria-label={t.label}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition cursor-pointer ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--primary)] font-semibold shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Desktop Sidebar (RTL right) */}
        {!isMinimalShell && (
          <aside className="hidden lg:flex w-64 shrink-0 border-l border-[var(--border)] bg-[var(--surface)]/70 flex-col p-4 gap-1.5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-semibold'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="mt-auto pt-4 border-t border-[var(--border)] space-y-2">
              <div className="p-3 rounded-xl bg-[var(--surface-muted)]/70 text-xs text-[var(--text-muted)] space-y-1">
                <p className="font-semibold text-[var(--text)]">تعمل بياناتك محليًا 100%</p>
                <p>كل كلماتك وملاحظاتك وتقدمك محفوظ في جهازك بدون تسجيل إجباري.</p>
              </div>
            </div>
          </aside>
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0 main-safe-bottom">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Nav (Strictly 5 items) */}
      {!isMinimalShell && (
        <nav
          aria-label="التنقل الرئيسي"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur grid grid-cols-5"
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                  active ? 'text-[var(--primary)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      <WhatShouldISayModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
