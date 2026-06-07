'use client';

import { Menu, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import NotificationBell from '@/components/NotificationBell';
import Avatar from '@/components/Avatar';
import Logo from '@/components/Logo';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-200/70 bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 md:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>
      <div className="md:hidden">
        <Logo size={28} />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <NotificationBell />
        <div className="hidden h-8 w-px bg-ink-200 sm:block" />
        <div className="hidden text-right sm:block">
          <div className="text-sm font-semibold text-ink-800">{user?.name}</div>
          <div className="text-xs capitalize text-ink-400">{user?.role}</div>
        </div>
        <Avatar name={user?.name} size={38} />
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-sm font-semibold text-ink-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          aria-label="Logout"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
