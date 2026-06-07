'use client';

const variants = {
  primary:
    'bg-brand-gradient text-white shadow-soft hover:shadow-lift hover:brightness-105 focus-visible:ring-brand-500',
  secondary:
    'bg-ink-100 text-ink-700 hover:bg-ink-200 focus-visible:ring-ink-400',
  danger:
    'bg-red-600 text-white shadow-soft hover:bg-red-700 focus-visible:ring-red-500',
  outline:
    'border border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-brand-500',
  ghost:
    'text-ink-600 hover:bg-ink-100 focus-visible:ring-ink-400',
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
      )}
      {loading ? 'Please wait…' : children}
    </button>
  );
}
