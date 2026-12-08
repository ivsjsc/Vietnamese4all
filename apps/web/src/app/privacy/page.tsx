import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy — Vietnamese4all (IVS Academy)',
  description:
    'Privacy Policy and Google Play Data Safety disclosure for Vietnamese4all mobile and web applications.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
      <div className="flex items-start gap-4 border-b border-slate-100 pb-6">
        <img
          src="/logo.png"
          alt="Vietnamese4all app icon"
          width={52}
          height={52}
          className="h-13 w-13 shrink-0 rounded-2xl shadow-xs"
        />
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-4 w-4" />
            IVS Academy · Official Privacy Policy
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Privacy Policy — Vietnamese4all
          </h1>
          <p className="text-xs text-slate-500">
            Effective Date: December 8, 2026 · Android Package:{' '}
            <code>vn.edu.ivsacademy.vietnamese4all</code>
          </p>
        </div>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">1. Overview</h2>
        <p>
          Vietnamese4all is developed and operated by <strong>IVS Academy</strong> (
          <code>ivsacademy.edu.vn</code>). We respect learner privacy and follow a strict
          privacy-by-default design across our Web and Android applications.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          2. Microphone & Voice Recording Data (<code>android.permission.RECORD_AUDIO</code>)
        </h2>
        <p>
          Vietnamese4all requests microphone permission <strong>only when you initiate a speaking
          or voice recording activity</strong> so you can practice Vietnamese pronunciation and
          compare your voice with native Northern and Southern speakers.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Voice recordings are capped at 120 seconds and stored privately on your device by default.</li>
          <li>We never record audio in the background.</li>
          <li>
            Recordings are never shared with third-party AI or speech providers unless you
            explicitly enable the optional <em>AI Speech Feedback Consent</em> toggle in Profile.
          </li>
          <li>
            When cloud sync is enabled, private learner recordings are retained for a maximum of 90
            days or deleted immediately upon your request.
          </li>
        </ul>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">3. Data Stored & Security</h2>
        <p>
          Learning progress (completed lessons, XP, daily streak) and preferences (preferred
          Vietnamese dialect, playback speed, daily goal) are stored securely on your device
          (encrypted via Android Keystore / <code>expo-secure-store</code> on Android). We do not
          sell user data or display third-party advertising.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">4. Data Deletion & User Controls</h2>
        <p>
          You can clear individual voice recordings at any time inside a lesson, or erase all
          stored learning progress, preferences, and local data immediately from the{' '}
          <strong>Profile → Delete / Reset Local Data</strong> screen in the Android and Web apps.
          For cloud account deletion requests, contact us at{' '}
          <a
            href="mailto:info@ivsacademy.edu.vn"
            className="font-semibold text-[#0F766E] hover:underline"
          >
            info@ivsacademy.edu.vn
          </a>
          .
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">5. Contact Information</h2>
        <p>
          <strong>IVS Academy</strong>
          <br />
          Email:{' '}
          <a
            href="mailto:info@ivsacademy.edu.vn"
            className="font-semibold text-[#0F766E] hover:underline"
          >
            info@ivsacademy.edu.vn
          </a>
        </p>
      </section>
    </div>
  );
}
