import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ServiceWorkerRegistrar } from '@/components/providers/ServiceWorkerRegistrar';
import { AudioProvider } from '@/components/audio/AudioProvider';
import { AppShell } from '@/components/layout/AppShell';
import { MiniAudioPlayer } from '@/components/audio/MiniAudioPlayer';

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ar',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-en',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: 'SpeakLife | تعلّم الإنجليزية لمواقف حياتك الحقيقية',
  description:
    'منصة تعلم إنجليزية شخصية من A1 إلى B2: مواقف حياتية ومهنية، كلمات بالسياق ومواضيع، محاكي محادثة، ومراجعة ذكية أوفلاين.',
  manifest: `${basePath}/manifest.webmanifest`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="light"
      suppressHydrationWarning
      className={`${ibmArabic.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <ServiceWorkerRegistrar />
          <AudioProvider>
            <AppShell>{children}</AppShell>
            <MiniAudioPlayer />
          </AudioProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
