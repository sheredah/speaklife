import {
  Activity,
  AlertTriangle,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  Bus,
  CheckCircle2,
  Clock,
  Cloud,
  CloudSun,
  Coffee,
  Compass,
  Cpu,
  Dumbbell,
  FileText,
  Film,
  Fuel,
  Globe,
  GraduationCap,
  Heart,
  HeartHandshake,
  HelpCircle,
  Home,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MessageSquare,
  Network,
  Plane,
  Printer,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smile,
  Sparkles,
  Stethoscope,
  Terminal,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import type { VocabularyEntry } from '@/content/schema/vocabulary.schema';

const ICON_MAP = {
  activity: Activity,
  alert: AlertTriangle,
  award: Award,
  book: BookOpen,
  brain: Brain,
  briefcase: Briefcase,
  building: Building2,
  bus: Bus,
  check: CheckCircle2,
  clock: Clock,
  cloud: Cloud,
  cloudSun: CloudSun,
  coffee: Coffee,
  compass: Compass,
  cpu: Cpu,
  dumbbell: Dumbbell,
  file: FileText,
  film: Film,
  fuel: Fuel,
  globe: Globe,
  graduationCap: GraduationCap,
  handshake: HeartHandshake,
  heart: Heart,
  help: HelpCircle,
  home: Home,
  key: KeyRound,
  layers: Layers,
  lock: Lock,
  mail: Mail,
  message: MessageSquare,
  network: Network,
  plane: Plane,
  printer: Printer,
  search: Search,
  server: Server,
  shieldAlert: ShieldAlert,
  shield: ShieldCheck,
  shoppingBag: ShoppingBag,
  smile: Smile,
  sparkles: Sparkles,
  stethoscope: Stethoscope,
  terminal: Terminal,
  ticket: Ticket,
  trend: TrendingUp,
  userCheck: UserCheck,
  users: Users,
  utensils: Utensils,
  wallet: Wallet,
  wifi: Wifi,
  wrench: Wrench,
  zap: Zap,
} as const;

const KIND_LABELS: Record<VocabularyEntry['visual']['kind'], string> = {
  concrete: 'مشهد ملموس',
  action: 'فعل وحركة',
  emotion: 'شعور وحالة',
  concept: 'مفهوم في سياق',
};

const PALETTE_CLASSES: Record<string, string> = {
  indigo: 'from-indigo-500/15 via-blue-500/10 to-transparent border-indigo-500/25 text-[var(--primary)]',
  emerald: 'from-emerald-500/15 via-teal-500/10 to-transparent border-emerald-500/25 text-[var(--emerald)]',
  amber: 'from-amber-500/15 via-orange-500/10 to-transparent border-amber-500/25 text-[var(--amber)]',
  rose: 'from-rose-500/15 via-pink-500/10 to-transparent border-rose-500/25 text-[var(--rose)]',
  sky: 'from-sky-500/15 via-cyan-500/10 to-transparent border-sky-500/25 text-[var(--primary)]',
  violet: 'from-violet-500/15 via-purple-500/10 to-transparent border-violet-500/25 text-[var(--primary)]',
};

export function WordVisual({
  visual,
  headword,
  compact = false,
}: {
  visual: VocabularyEntry['visual'];
  headword: string;
  compact?: boolean;
}) {
  const Icon = ICON_MAP[visual.icon as keyof typeof ICON_MAP] ?? Sparkles;
  const paletteStyle = PALETTE_CLASSES[visual.palette] ?? PALETTE_CLASSES.indigo;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${paletteStyle} ${
        compact ? 'p-3' : 'p-4 sm:p-5'
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 240 100"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        preserveAspectRatio="none"
      >
        <circle cx="210" cy="20" r="46" fill="currentColor" opacity="0.22" />
        <circle cx="30" cy="90" r="34" fill="currentColor" opacity="0.16" />
        <path
          d="M0 75 Q 70 45 140 70 T 240 55"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
      </svg>

      <div className="relative flex items-center gap-3.5">
        <div
          className={`rounded-2xl bg-[var(--surface)]/90 border border-[var(--border)] shadow-sm flex items-center justify-center shrink-0 ${
            compact ? 'w-11 h-11' : 'w-14 h-14'
          }`}
        >
          <Icon className={compact ? 'w-5 h-5' : 'w-7 h-7'} />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--surface)]/85 border border-[var(--border)] text-[var(--text-muted)]">
              {KIND_LABELS[visual.kind]}
            </span>
            <span dir="ltr" className="text-xs font-en font-semibold text-[var(--text)] opacity-80">
              {headword}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text)] leading-snug">{visual.sceneAr}</p>
        </div>
      </div>
    </div>
  );
}
