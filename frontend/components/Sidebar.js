'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Stethoscope, Users, CalendarDays,
  Pill, FileText, PlusCircle, HeartPulse, ClipboardList,
  Shield, Activity,
} from 'lucide-react';
import Logo from '@/components/Logo';

const navByRole = {
  admin: [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { href: '/admin/patients', label: 'Patients', icon: Users },
    { href: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
  ],
  doctor: [
    { href: '/doctor', label: 'Overview', icon: LayoutDashboard },
    { href: '/doctor/appointments', label: 'Appointments', icon: CalendarDays },
    { href: '/doctor/treatments', label: 'Treatments', icon: HeartPulse },
    { href: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
    { href: '/doctor/patients', label: 'Patients', icon: Users },
  ],
  patient: [
    { href: '/patient', label: 'Overview', icon: LayoutDashboard },
    { href: '/patient/book', label: 'Book Appointment', icon: PlusCircle },
    { href: '/patient/appointments', label: 'My Appointments', icon: CalendarDays },
    { href: '/patient/treatments', label: 'My Treatments', icon: HeartPulse },
    { href: '/patient/prescriptions', label: 'My Prescriptions', icon: Pill },
    { href: '/patient/medical-history', label: 'Medical History', icon: ClipboardList },
  ],
};

const roleTheme = {
  admin: {
    gradient: 'from-violet-600 to-indigo-700',
    active: 'bg-violet-50 text-violet-800',
    activeIcon: 'text-violet-600',
    bar: 'bg-violet-500',
    badge: 'bg-violet-100 text-violet-700',
    badgeIcon: Shield,
    label: 'Administrator',
  },
  doctor: {
    gradient: 'from-brand-600 to-cyan-700',
    active: 'bg-brand-50 text-brand-800',
    activeIcon: 'text-brand-600',
    bar: 'bg-brand-500',
    badge: 'bg-brand-100 text-brand-700',
    badgeIcon: Stethoscope,
    label: 'Physician',
  },
  patient: {
    gradient: 'from-sky-500 to-blue-600',
    active: 'bg-sky-50 text-sky-800',
    activeIcon: 'text-sky-600',
    bar: 'bg-sky-500',
    badge: 'bg-sky-100 text-sky-700',
    badgeIcon: Activity,
    label: 'Patient',
  },
};

function NavBody({ role, items, pathname, onNavigate }) {
  const theme = roleTheme[role] || roleTheme.doctor;
  const BadgeIcon = theme.badgeIcon;

  return (
    <div className="flex h-full flex-col">
      {/* Logo header with subtle gradient accent */}
      <div className="px-5 pt-5 pb-4">
        <Link href={`/${role}`} onClick={onNavigate}>
          <Logo />
        </Link>
      </div>

      {/* Role pill */}
      <div className="mx-3 mb-3">
        <div className={`flex items-center gap-2 rounded-xl px-3 py-2 ${theme.badge}`}>
          <BadgeIcon size={13} />
          <span className="text-xs font-semibold">{theme.label} Portal</span>
        </div>
      </div>

      {/* Nav section label */}
      <div className="px-5 pb-1 text-[10px] font-bold uppercase tracking-widest text-ink-300">
        Navigation
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-0.5 px-3 pb-3">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                active
                  ? `${theme.active} shadow-sm`
                  : 'text-ink-500 hover:bg-ink-100/80 hover:text-ink-800'
              }`}
            >
              {active && (
                <span
                  className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full ${theme.bar}`}
                />
              )}
              <Icon
                size={17}
                strokeWidth={2}
                className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  active ? theme.activeIcon : 'text-ink-400 group-hover:text-ink-600'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer role card */}
      <div className={`mx-3 mb-3 overflow-hidden rounded-2xl bg-gradient-to-br ${theme.gradient} p-3 text-white`}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <BadgeIcon size={14} />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white">{theme.label} Account</div>
            <div className="text-[11px] text-white/60 capitalize">Signed in as {role}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ role, mobileOpen, onClose }) {
  const pathname = usePathname();
  const items = navByRole[role] || [];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-ink-200/60 bg-white md:flex">
        <NavBody role={role} items={items} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
          />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col bg-white shadow-2xl">
            <NavBody role={role} items={items} pathname={pathname} onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
