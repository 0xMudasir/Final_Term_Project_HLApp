'use client';

import Link from 'next/link';
import { CalendarDays, HeartPulse, ShieldCheck } from 'lucide-react';

const highlights = [
  { icon: CalendarDays, text: 'Book & manage appointments in seconds' },
  { icon: HeartPulse, text: 'Track treatments, vitals & follow-ups' },
  { icon: ShieldCheck, text: 'Secure, role-based access for every user' },
];

export default function AuthBrandPanel() {
  return (
    <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
      {/* Real medical photo background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=80"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-brand-gradient opacity-90" />
      <div className="absolute inset-0 bg-brand-mesh opacity-40" />
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

      <div className="relative">
        <Link href="/" className="flex items-center gap-2.5 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <HeartPulse size={22} className="text-white" />
          </span>
          <span className="text-xl font-bold tracking-tight">HealthLink</span>
        </Link>
      </div>

      <div className="relative">
        <h2 className="max-w-sm text-3xl font-bold leading-tight text-white">
          Healthcare management, beautifully simplified.
        </h2>
        <p className="mt-4 max-w-sm text-brand-50/90">
          One secure platform connecting patients, doctors, and admins across the entire care
          journey.
        </p>

        <ul className="mt-8 space-y-3">
          {highlights.map((h) => {
            const Icon = h.icon;
            return (
              <li key={h.text} className="flex items-center gap-3 text-brand-50">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
                  <Icon size={18} className="text-white" />
                </span>
                <span className="text-sm">{h.text}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative text-sm text-brand-50/70">
        © {new Date().getFullYear()} HealthLink · Built for better care
      </div>
    </div>
  );
}
