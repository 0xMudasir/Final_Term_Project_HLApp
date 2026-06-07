'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Clock3,
  HeartPulse,
  FileText,
  ArrowUpRight,
  Users,
} from 'lucide-react';
import { StatCard } from '@/components/Card';
import WelcomeBanner from '@/components/WelcomeBanner';
import Loading from '@/components/Loading';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

const quickActions = [
  { href: '/doctor/appointments', label: 'Appointments', desc: 'Review and update visits', icon: CalendarDays },
  { href: '/doctor/treatments', label: 'Treatments', desc: 'Record checkups & follow-ups', icon: HeartPulse },
  { href: '/doctor/prescriptions', label: 'Prescriptions', desc: 'Prescribe medications', icon: FileText },
  { href: '/doctor/patients', label: 'Patients', desc: 'View patient records', icon: Users },
];

export default function DoctorOverview() {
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
          pending: appts.filter((x) => x.status === 'pending').length,
          treatments: t.data.count,
          prescriptions: p.data.count,
        });
      } catch {
        setStats({ appointments: 0, pending: 0, treatments: 0, prescriptions: 0 });
      }
    })();
  }, []);

  if (!stats) return <Loading />;

  return (
    <div>
      <WelcomeBanner
        eyebrow="Doctor Portal"
        title={`Good to see you, Dr. ${user?.name?.split(' ').slice(-1)[0] || ''}`}
        subtitle="Your day at a glance — pending approvals, active treatments, and prescriptions, all in one calm view."
        image="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80"
        stats={[
          { label: 'Appointments', value: stats.appointments },
          { label: 'Pending', value: stats.pending },
          { label: 'Treatments', value: stats.treatments },
        ]}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Appointments" value={stats.appointments} icon={<CalendarDays size={22} />} accent="blue" />
        <StatCard label="Pending" value={stats.pending} icon={<Clock3 size={22} />} accent="amber" />
        <StatCard label="Treatments" value={stats.treatments} icon={<HeartPulse size={22} />} accent="brand" />
        <StatCard label="Prescriptions" value={stats.prescriptions} icon={<FileText size={22} />} accent="green" />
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
