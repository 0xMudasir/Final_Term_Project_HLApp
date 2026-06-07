'use client';

import { useEffect, useState, useRef } from 'react';
import { Bell, BellOff } from 'lucide-react';
import api from '@/lib/api';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const load = async () => {
    try {
      const { data } = await api.get('/notifications');
      setItems(data.notifications || []);
      setUnread(data.unread || 0);
    } catch {
      // silent — bell just stays empty
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 20000); // poll every 20s (mobile-alert simulation)
    return () => clearInterval(id);
  }, []);

  // close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      load();
    } catch {
      /* noop */
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-700"
        aria-label="Notifications"
      >
        <Bell size={20} className={unread > 0 ? 'text-brand-600' : ''} />
        {unread > 0 && (
          <span className="absolute -right-0 -top-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-card animate-fade-in-up">
          <div className="flex items-center justify-between border-b border-ink-200/70 bg-ink-50/60 px-4 py-3">
            <span className="text-sm font-semibold text-ink-700">Notifications</span>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs font-semibold text-brand-700 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-8 text-center">
                <BellOff size={24} className="mb-1.5 text-ink-300" />
                <p className="text-sm text-ink-400">No notifications yet</p>
              </div>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  className={`relative border-b border-ink-100 px-4 py-3 text-sm transition-colors last:border-0 hover:bg-ink-50 ${
                    n.isRead ? 'bg-white' : 'bg-brand-50/40'
                  }`}
                >
                  {!n.isRead && (
                    <span className="absolute left-1.5 top-4 h-1.5 w-1.5 rounded-full bg-brand-500" />
                  )}
                  <p className="text-ink-700">{n.message}</p>
                  <p className="mt-1 text-xs text-ink-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
