'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Stethoscope,
  Users,
  CalendarDays,
  Clock3,
  ArrowUpRight,
  UserPlus,
  CalendarCheck,
} from 'lucide-react';
import { StatCard } from '@/components/Card';
import WelcomeBanner from '@/components/WelcomeBanner';
import Loading from '@/components/Loading';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

const quickActions = [
  { href: '/admin/doctors', label: 'Manage Doctors', desc: 'Add or update doctor profiles', icon: Stethoscope },
  { href: '/admin/patients', label: 'Manage Patients', desc: 'View and edit patient records', icon: UserPlus },
  { href: '/admin/appointments', label: 'Appointments', desc: 'Approve, assign & track visits', icon: CalendarCheck },
];

export default function AdminOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [d, p, a] = await Promise.all([
          api.get('/doctors'),
          api.get('/patients'),
          api.get('/appointments'),
        ]);
        const appts = a.data.appointments || [];
        setStats({
          doctors: d.data.count,
          patients: p.data.count,
          appointments: appts.length,
          pending: appts.filter((x) => x.status === 'pending').length,
        });
      } catch {
        setStats({ doctors: 0, patients: 0, appointments: 0, pending: 0 });
      }
    })();
  }, []);

  if (!stats) return <Loading />;

  return (
    <div>
      <WelcomeBanner
        gradient="from-violet-600 to-indigo-700"
        eyebrow="Admin Console"
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'} 👋`}
        subtitle="Here's a snapshot of your clinic today. Manage doctors, patients, and the full appointment workflow from one place."
        image="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800&q=80"
        stats={[
          { label: 'Doctors', value: stats.doctors },
          { label: 'Patients', value: stats.patients },
          { label: 'Appointments', value: stats.appointments },
        ]}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Doctors" value={stats.doctors} icon={<Stethoscope size={22} />} accent="brand" />
        <StatCard label="Patients" value={stats.patients} icon={<Users size={22} />} accent="green" />
        <StatCard label="Appointments" value={stats.appointments} icon={<CalendarDays size={22} />} accent="blue" />
        <StatCard label="Pending Approval" value={stats.pending} icon={<Clock3 size={22} />} accent="amber" />
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">
        Quick actions
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
