'use client';

import Link from 'next/link';

/**
 * Eye-catching gradient hero shown at the top of each role dashboard.
 * `image` is an Unsplash URL; it sits on the right on larger screens.
 */
export default function WelcomeBanner({
  eyebrow,
  title,
  subtitle,
  image,
  cta,
  stats,
  gradient, // e.g. "from-violet-600 to-indigo-700" — defaults to brand teal
}) {
  const Icon = cta?.icon;
  const bgClass = gradient
    ? `bg-gradient-to-br ${gradient}`
    : 'bg-brand-gradient';
  return (
    <div className={`relative mb-6 overflow-hidden rounded-3xl ${bgClass} shadow-lift`}>
      <div className="absolute inset-0 bg-brand-mesh opacity-40" />
      <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
              {eyebrow}
            </span>
          )}
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-md text-white/75">{subtitle}</p>}

          {cta && (
            <Link
              href={cta.href}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-ink-800 shadow-soft transition hover:bg-ink-50"
            >
              {Icon && <Icon size={16} />}
              {cta.label}
            </Link>
          )}

          {stats && (
            <div className="mt-6 flex flex-wrap gap-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-white">{s.value}</div>
                  <div className="text-xs uppercase tracking-wide text-white/65">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {image && (
          <div className="relative hidden shrink-0 md:block">
            <div className="absolute inset-0 rounded-2xl bg-white/20 blur-md" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              className="relative h-40 w-64 rounded-2xl object-cover shadow-2xl ring-4 ring-white/30 lg:h-44 lg:w-80"
            />
          </div>
        )}
      </div>
    </div>
  );
}
