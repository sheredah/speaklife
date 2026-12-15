export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type LearningGoal =
  | 'everyday'
  | 'work'
  | 'interviews'
  | 'it_support'
  | 'networking'
  | 'cybersecurity'
  | 'travel';

export type DailyMinutes = 5 | 10 | 15 | 30;

export type ThemeMode = 'light' | 'dark' | 'comfort';

export type AccentCode = 'en-US' | 'en-GB';

export type ContentStatus = 'draft' | 'reviewed' | 'approved';

export type RegisterKind = 'formal' | 'neutral' | 'informal';

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

export const CEFR_LABELS_AR: Record<CefrLevel, string> = {
  A1: 'مبتدئ (A1)',
  A2: 'أساسي (A2)',
  B1: 'متوسط (B1)',
  B2: 'متوسط متقدم (B2)',
};

export const LEARNING_GOALS_META: Record<
  LearningGoal,
  { labelAr: string; labelEn: string; descAr: string }
> = {
  everyday: {
    labelAr: 'الحياة اليومية والصحاب',
    labelEn: 'Everyday English',
    descAr: 'روتينك، كلامك مع أهلك وصحابك، مشاعرك، وحكي المواقف.',
  },
  work: {
    labelAr: 'إنجليزي الشغل والاجتماعات',
    labelEn: 'Work & Professional Life',
    descAr: 'المدير، الزملاء، الاجتماعات، الإيميلات، وطلب الإجازة.',
  },
  interviews: {
    labelAr: 'مقابلات العمل (Interviews)',
    labelEn: 'Job Interviews',
    descAr: 'تقديم نفسك، أسئلة HR وTech، وبناء إجابتك بنفسك.',
  },
  it_support: {
    labelAr: 'الدعم الفني (IT Support)',
    labelEn: 'IT Support & Help Desk',
    descAr: 'استلام Tickets، حل مشاكل Printer/VPN/Windows، والتصعيد.',
  },
  networking: {
    labelAr: 'الشبكات (Networking)',
    labelEn: 'Networking English',
    descAr: 'شرح Topology، DNS/DHCP، Packet Loss، والـ Firewall.',
  },
  cybersecurity: {
    labelAr: 'الأمن السيبراني (Cybersecurity)',
    labelEn: 'Cybersecurity English',
    descAr: 'شرح الثغرات، SOC Alerts، وتبسيط المخاطر لغير المتخصصين.',
  },
  travel: {
    labelAr: 'السفر والمطاعم والمواقف العامة',
    labelEn: 'Travel & Outside Life',
    descAr: 'المطار، الفنادق، المطاعم، التسوق، والطبيب.',
  },
};
