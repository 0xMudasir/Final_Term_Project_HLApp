'use client';

export default function PageHeader({
  eyebrow,
  title,
  count,
  subtitle,
  action,
  gradient = 'from-brand-600 to-cyan-700',
}) {
  return (
    <div
      className={`relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 text-white shadow-lg`}
    >
      {/* decorative circles */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-8 right-24 h-28 w-28 rounded-full bg-white/[0.06]" />
      <div className="pointer-events-none absolute right-4 top-4 h-16 w-16 rounded-full bg-white/[0.08]" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-white/60">
              {eyebrow}
            </p>
          )}
          <h1 className="flex flex-wrap items-center gap-2.5 text-2xl font-bold tracking-tight leading-tight">
            {title}
            {count !== undefined && (
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-sm font-semibold backdrop-blur-sm">
                {count}
              </span>
            )}
          </h1>
          {subtitle && (
            <p className="mt-1 max-w-lg text-sm text-white/65 leading-relaxed">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
