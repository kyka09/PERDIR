import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { Navbar } from '@/components/Navbar';
import { MiniPlayer } from '@/components/MiniPlayer';
import { PwaRegister } from '@/components/PwaRegister';
import { MobileRuntime } from '@/components/MobileRuntime';

export const metadata: Metadata = {
  title: 'PrepPerdir — Cours Audio & Révision PERDIR 2027',
  description:
    'Plateforme complète de cours audio (Lecture + Analyse pédagogique), fiches développement construit, quiz de 30 questions et annales à correction stricte.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#4f46e5',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AppProvider>
          <MobileRuntime />
          <Navbar />
          <main className="container">{children}</main>
          <MiniPlayer />
          <PwaRegister />
        </AppProvider>
      </body>
    </html>
  );
}
