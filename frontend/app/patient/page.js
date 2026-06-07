'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  CheckCircle2,
  HeartPulse,
  Pill,
  ArrowUpRight,
  PlusCircle,
} from 'lucide-react';
import { StatCard } from '@/components/Card';
import WelcomeBanner from '@/components/WelcomeBanner';
import Loading from '@/components/Loading';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

const quickActions = [
  { href: '/patient/book', label: 'Book Appointment', desc: 'Find a doctor and pick a time', icon: PlusCircle },
  { href: '/patient/appointments', label: 'My Appointments', desc: 'Track status & history', icon: CalendarDays },
  { href: '/patient/treatments', label: 'My Treatments', desc: 'Checkups & follow-ups', icon: HeartPulse },
  { href: '/patient/prescriptions', label: 'My Prescriptions', desc: 'Medications & dosage', icon: Pill },
];

export default function PatientOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [a, t, p] = await Promise.all([
          api.get('/appointments'),
          api.get('/treatments'),
          api.get('/prescriptions'),
        ]);
        const appts = a.data.appointments || [];
        setStats({
          appointments: appts.length,
          upcoming: appts.filter((x) => x.status === 'confirmed').length,
          treatments: t.data.count,
          prescriptions: p.data.count,
        });
      } catch {
        setStats({ appointments: 0, upcoming: 0, treatments: 0, prescriptions: 0 });
      }
    })();
  }, []);

  if (!stats) return <Loading />;

  return (
    <div>
      <WelcomeBanner
        gradient="from-sky-500 to-blue-700"
        eyebrow="Patient Portal"
        title={`Hello, ${user?.name?.split(' ')[0] || 'there'} 👋`}
        subtitle="Stay on top of your care — book appointments, follow your treatments, and view prescriptions anytime."
        image="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80"
        cta={{ href: '/patient/book', label: 'Book an appointment', icon: PlusCircle }}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Appointments" value={stats.appointments} icon={<CalendarDays size={22} />} accent="blue" />
        <StatCard label="Confirmed" value={stats.upcoming} icon={<CheckCircle2 size={22} />} accent="green" />
        <StatCard label="Treatments" value={stats.treatments} icon={<HeartPulse size={22} />} accent="brand" />
        <StatCard label="Prescriptions" value={stats.prescriptions} icon={<Pill size={22} />} accent="amber" />
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">
        Quick actions
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.href}
              href={q.href}
              className="surface group flex items-start gap-4 p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-transform duration-200 group-hover:scale-110">
                <Icon size={20} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1 font-semibold text-ink-900">
                  {q.label}
                  <ArrowUpRight size={15} className="text-ink-300 transition group-hover:text-brand-600" />
                </div>
                <p className="mt-0.5 text-sm text-ink-500">{q.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
