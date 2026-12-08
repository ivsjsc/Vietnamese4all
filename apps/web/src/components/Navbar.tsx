'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Flame, LayoutDashboard, ShieldCheck, User, Volume2 } from 'lucide-react';
import { useLearner } from '@/lib/learner-store';

const NAV_LINKS = [
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/vocabulary', label: 'Vocabulary', icon: Volume2 },
  { href: '/progress', label: 'Progress', icon: LayoutDashboard },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/admin', label: 'CMS', icon: ShieldCheck },
];

export function Navbar() {
  const pathname = usePathname();
  const { state, setPreferredAccent } = useLearner();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Vietnamese4all app icon"
            width={38}
            height={38}
            className="h-9.5 w-9.5 shrink-0 rounded-xl shadow-xs"
          />
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              Vietnamese4all
            </span>
            <span className="block text-[11px] font-medium text-teal-700">IVS Academy</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-[#F0FDFA] text-[#0F766E]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold sm:flex"
            role="group"
            aria-label="Preferred Vietnamese accent"
          >
            <button
              type="button"
              onClick={() => setPreferredAccent('north')}
              className={`rounded-md px-2.5 py-1 transition ${
                state.preferredAccent === 'north'
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              North
            </button>
            <button
              type="button"
              onClick={() => setPreferredAccent('south')}
              className={`rounded-md px-2.5 py-1 transition ${
                state.preferredAccent === 'south'
                  ? 'bg-[#D97706] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              South
            </button>
          </div>

          <Link
            href="/progress"
            className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/80"
          >
            <Flame className="h-3.5 w-3.5 text-[#D97706]" />
            <span>{state.streakDays}d</span>
            <span className="text-amber-400">·</span>
            <span>{state.xpTotal} XP</span>
          </Link>
        </div>
      </div>

      {/* Mobile bottom-friendly quick nav */}
      <div className="flex items-center justify-around border-t border-slate-100 bg-white px-2 py-1.5 md:hidden">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
                active ? 'text-[#0F766E]' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
