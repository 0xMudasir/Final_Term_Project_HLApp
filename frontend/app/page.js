import Link from 'next/link';
import {
  CalendarDays,
  HeartPulse,
  FileText,
  BellRing,
  ShieldCheck,
  LayoutDashboard,
  Stethoscope,
  Users,
  ShieldHalf,
  Star,
  ArrowRight,
} from 'lucide-react';
import Logo from '@/components/Logo';

const features = [
  { icon: CalendarDays, title: 'Smart Appointments', desc: 'Patients book in seconds; admins and doctors approve, assign, and track every visit.' },
  { icon: HeartPulse, title: 'Treatment Cycles', desc: 'Record checkups with vitals, schedule follow-ups, and keep care continuous.' },
  { icon: FileText, title: 'Digital Prescriptions', desc: 'Medications with dosage, frequency, and duration — linked to each appointment.' },
  { icon: BellRing, title: 'Real-time Alerts', desc: 'In-app bell and email notifications on every booking, confirmation, and follow-up.' },
  { icon: ShieldCheck, title: 'Secure & Role-based', desc: 'JWT auth, bcrypt-hashed passwords, and strict access control for every role.' },
  { icon: LayoutDashboard, title: 'Clear Dashboards', desc: 'Tailored overviews for admins, doctors, and patients — the right data at a glance.' },
];

const roles = [
  { icon: ShieldHalf, title: 'Admin', desc: 'Manage doctors, patients, and the full clinical workflow.' },
  { icon: Stethoscope, title: 'Doctor', desc: 'Handle appointments, treatments, and prescriptions.' },
  { icon: Users, title: 'Patient', desc: 'Book visits and follow your treatment journey.' },
];

const metrics = [
  { value: '15+', label: 'Specialist doctors' },
  { value: '24/7', label: 'Appointment access' },
  { value: '100%', label: 'Secure & private' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-ink-50 text-ink-800">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-ink-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:shadow-lift hover:brightness-105"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-mesh">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-in-up text-center lg:text-left">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Healthcare, simplified
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl xl:text-6xl">
              The modern way to manage{' '}
              <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
                appointments &amp; treatments
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-500 lg:mx-0">
              A secure, role-based platform where patients book appointments, doctors deliver care,
              and admins keep everything running — prescriptions, follow-ups, and real-time alerts
              built in.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/register"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient px-7 py-3.5 text-base font-semibold text-white shadow-lift transition hover:brightness-105 sm:w-auto"
              >
                Create free account
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-7 py-3.5 text-base font-semibold text-ink-700 shadow-soft transition hover:border-brand-300 hover:text-brand-700 sm:w-auto"
              >
                Sign in
              </Link>
            </div>
            <div className="mt-8 flex items-center justify-center gap-1.5 text-sm text-ink-400 lg:justify-start">
              <span className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={15} className="fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span className="ml-1">Loved by patients &amp; clinicians</span>
            </div>
          </div>

          {/* Hero image */}
          <div className="relative mx-auto hidden w-full max-w-md animate-fade-in lg:block">
            <div className="absolute -inset-4 rounded-[2rem] bg-brand-gradient opacity-20 blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80"
              alt="Doctor welcoming a patient"
              className="relative w-full rounded-[2rem] object-cover shadow-2xl ring-1 ring-ink-200/50"
            />
            {/* Floating stat card */}
            <div className="absolute -bottom-6 -left-6 flex animate-float items-center gap-3 rounded-2xl border border-ink-200/70 bg-white/90 p-4 shadow-card backdrop-blur">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <HeartPulse size={20} />
              </span>
              <div>
                <div className="text-sm font-bold text-ink-900">Care, on time</div>
                <div className="text-xs text-ink-500">Follow-ups never missed</div>
              </div>
            </div>
            {/* Floating notification card */}
            <div className="absolute -right-5 top-8 flex items-center gap-2.5 rounded-2xl border border-ink-200/70 bg-white/90 px-4 py-3 shadow-card backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <BellRing size={18} />
              </span>
              <div className="text-xs">
                <div className="font-semibold text-ink-900">Appointment confirmed</div>
                <div className="text-ink-500">Dr. Sarah · 10:30 AM</div>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics strip */}
        <div className="mx-auto max-w-6xl px-6 pb-16">
          <div className="surface grid grid-cols-3 divide-x divide-ink-200/70 p-2">
            {metrics.map((m) => (
              <div key={m.label} className="px-2 py-3 text-center sm:py-4">
                <div className="text-2xl font-extrabold tracking-tight text-brand-600 sm:text-3xl">
                  {m.value}
                </div>
                <div className="mt-0.5 text-xs text-ink-500 sm:text-sm">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles strip */}
      <section className="mx-auto max-w-6xl px-6 pt-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="surface flex items-start gap-3 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Icon size={20} />
                </span>
                <div>
                  <div className="font-semibold text-ink-900">{r.title}</div>
                  <p className="mt-0.5 text-sm text-ink-500">{r.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Everything you need</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            One platform for the whole care journey
          </h2>
          <p className="mt-3 text-ink-500">
            From the first booking to the final follow-up, HealthLink keeps patients, doctors, and
            admins in sync.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="surface group p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-transform duration-200 group-hover:scale-110">
                  <Icon size={24} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-ink-900">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient px-8 py-14 text-center shadow-lift sm:px-16">
          <div className="absolute inset-0 bg-brand-mesh opacity-40" />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to get started?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-50">
              Join HealthLink today and bring clarity to every appointment, treatment, and
              prescription.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-brand-700 shadow-soft transition hover:bg-brand-50"
            >
              Create your account
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-ink-500 sm:flex-row">
          <Logo size={28} />
          <p>Healthcare Appointment &amp; Treatment Management System</p>
          <p>© {new Date().getFullYear()} HealthLink</p>
        </div>
      </footer>
    </main>
  );
}
