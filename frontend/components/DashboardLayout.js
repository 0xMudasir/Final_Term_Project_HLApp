'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Loading from '@/components/Loading';

/**
 * Shared chrome for all role dashboards: sidebar + top navbar + content area.
 * Route protection is handled by middleware.js; this also waits for the user
 * to load so child pages can rely on `useAuth().user` being present.
 */
export default function DashboardLayout({ role, children }) {
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading || !user) {
    return (
      <div className="min-h-screen">
        <Loading label="Loading your dashboard…" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-ink-50">
      <Sidebar role={role} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 animate-fade-in p-6">{children}</main>
      </div>
    </div>
  );
}
