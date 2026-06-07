'use client';

/**
 * Real, deterministic avatar generated from a person's name via DiceBear.
 * Falls back to a gradient monogram if the image fails to load.
 */
import { useState } from 'react';

function avatarUrl(name, style = 'notionists-neutral') {
  const seed = encodeURIComponent((name || 'User').trim() || 'User');
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&backgroundColor=ccfbf1,99f6e4,a7f3d0&radius=50`;
}

export default function Avatar({ name, size = 40, style, className = '', ring = true }) {
  const [failed, setFailed] = useState(false);
  const initial = (name?.charAt(0) || '?').toUpperCase();
  const ringCls = ring ? 'ring-2 ring-white shadow-soft' : '';

  if (failed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-gradient font-semibold text-white ${ringCls} ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {initial}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={avatarUrl(name, style)}
      alt={name || 'User avatar'}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full bg-brand-50 object-cover ${ringCls} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
