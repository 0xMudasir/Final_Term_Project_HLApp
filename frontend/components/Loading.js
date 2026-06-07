'use client';

export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-ink-400">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-brand-100" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
      <span className="mt-3 text-sm font-medium">{label}</span>
    </div>
  );
}
