'use client';

export default function Card({ title, action, children, className = '' }) {
  return (
    <div className={`surface p-5 transition-shadow duration-200 hover:shadow-lift/0 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-ink-800">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

const accents = {
  brand: {
    chip: 'bg-brand-50 text-brand-700 ring-brand-100',
    bar: 'from-brand-400 to-brand-600',
  },
  amber: {
    chip: 'bg-amber-50 text-amber-700 ring-amber-100',
    bar: 'from-amber-400 to-amber-500',
  },
  green: {
    chip: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    bar: 'from-emerald-400 to-emerald-600',
  },
  blue: {
    chip: 'bg-sky-50 text-sky-700 ring-sky-100',
    bar: 'from-sky-400 to-sky-600',
  },
};

export function StatCard({ label, value, icon, accent = 'brand' }) {
  const a = accents[accent] || accents.brand;
  return (
    <div className="surface group relative overflow-hidden p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <span
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${a.bar} opacity-80`}
      />
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ring-1 ${a.chip}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-2xl font-bold tracking-tight text-ink-900">{value}</div>
          <div className="truncate text-sm text-ink-500">{label}</div>
        </div>
      </div>
    </div>
  );
}
