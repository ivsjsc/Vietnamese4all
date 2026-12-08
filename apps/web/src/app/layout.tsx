import type { Metadata } from 'next';
import { Inter, Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { LearnerProvider } from '@/lib/learner-store';
import { Navbar } from '@/components/Navbar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vietnamese4all — IVS Academy Vietnamese Learning Platform',
  description:
    'Learn real-life Vietnamese with English-first guidance, Northern & Southern accent audio, speaking practice, and structured A0–A2 lessons.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${beVietnamPro.variable}`}>
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        <LearnerProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">{children}</main>
        </LearnerProvider>
      </body>
    </html>
  );
}
