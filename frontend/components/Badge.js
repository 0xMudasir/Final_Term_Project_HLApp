'use client';

const styles = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200/70',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  rejected: 'bg-red-50 text-red-700 ring-red-200/70',
  completed: 'bg-sky-50 text-sky-700 ring-sky-200/70',
  ongoing: 'bg-amber-50 text-amber-700 ring-amber-200/70',
  default: 'bg-ink-100 text-ink-600 ring-ink-200/70',
};

const dots = {
  pending: 'bg-amber-500',
  confirmed: 'bg-emerald-500',
  rejected: 'bg-red-500',
  completed: 'bg-sky-500',
  ongoing: 'bg-amber-500',
  default: 'bg-ink-400',
};

export default function Badge({ status }) {
  const cls = styles[status] || styles.default;
  const dot = dots[status] || dots.default;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}
