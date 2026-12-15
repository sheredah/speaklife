import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ServiceWorkerRegistrar } from '@/components/providers/ServiceWorkerRegistrar';
import { AudioProvider } from '@/components/audio/AudioProvider';
import { AppShell } from '@/components/layout/AppShell';
import { MiniAudioPlayer } from '@/components/audio/MiniAudioPlayer';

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
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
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
