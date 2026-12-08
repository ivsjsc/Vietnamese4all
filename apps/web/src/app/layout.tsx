import type { Metadata } from 'next';
import Link from 'next/link';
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
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${beVietnamPro.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] antialiased">
        <LearnerProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <footer className="border-t border-slate-200 bg-white py-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Vietnamese4all logo"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-lg"
                />
                <span className="font-semibold text-slate-700">Vietnamese4all</span>
                <span>· IVS Academy</span>
              </div>
              <div className="flex items-center gap-4">
                <Link href="/learn" className="hover:text-[#0F766E] hover:underline">
                  Curriculum
                </Link>
                <Link href="/privacy" className="hover:text-[#0F766E] hover:underline">
                  Privacy Policy
                </Link>
              </div>
            </div>
          </footer>
        </LearnerProvider>
      </body>
    </html>
  );
}
