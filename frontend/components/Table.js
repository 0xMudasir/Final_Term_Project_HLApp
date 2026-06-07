'use client';

/**
 * Lightweight table. Pass `headers` (array of strings) and table rows as children.
 */
export default function Table({ headers = [], children, empty = 'No records found.' }) {
  const isEmpty = !children || (Array.isArray(children) && children.length === 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-ink-200 text-xs uppercase tracking-wider text-ink-400">
            {headers.map((h) => (
              <th key={h} className="px-3 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100 [&>tr]:transition-colors [&>tr:hover]:bg-ink-50/70">
          {children}
        </tbody>
      </table>
      {isEmpty && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-2 text-3xl opacity-50">🗂️</div>
          <p className="text-sm text-ink-400">{empty}</p>
        </div>
      )}
    </div>
  );
}
