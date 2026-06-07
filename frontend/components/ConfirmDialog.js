'use client';

import { AlertTriangle, Trash2 } from 'lucide-react';
import Button from '@/components/Button';

/**
 * Professional confirm dialog — replaces window.confirm().
 *
 * Props:
 *   open      boolean
 *   onClose   () => void
 *   onConfirm () => void
 *   title     string
 *   message   string
 *   variant   'danger' | 'warning'   default: 'danger'
 *   confirmLabel  string              default: 'Delete'
 *   loading   boolean
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  variant = 'danger',
  confirmLabel = 'Delete',
  loading = false,
}) {
  if (!open) return null;

  const iconBg = variant === 'danger' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}>
            {variant === 'danger' ? <Trash2 size={22} /> : <AlertTriangle size={22} />}
          </div>
          <h3 className="text-base font-semibold text-ink-900">{title}</h3>
          <p className="mt-1.5 text-sm text-ink-500">{message}</p>
        </div>
        <div className="flex justify-end gap-2 border-t border-ink-200/70 bg-ink-50/60 px-6 py-4">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
