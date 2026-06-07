'use client';

/**
 * HealthLink brand mark — a rounded "pulse + cross" glyph in the brand gradient.
 * `size` controls the glyph; `wordmark` toggles the text label.
 */
export default function Logo({ size = 36, wordmark = true, className = '', light = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className="relative inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-gradient shadow-lift"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: size * 0.6, height: size * 0.6 }}
          aria-hidden="true"
        >
          {/* heartbeat pulse */}
          <path d="M2 12h3l2.5-6 4 13 3-8 1.5 3H22" opacity="0.95" />
        </svg>
      </span>
      {wordmark && (
        <span
          className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}
        >
          Health<span className={light ? 'text-brand-200' : 'text-brand-600'}>Link</span>
        </span>
      )}
    </span>
  );
}
