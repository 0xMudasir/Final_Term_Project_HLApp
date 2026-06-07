'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { CalendarDays, PlusCircle, XCircle, Clock3, MessageSquare, Calendar } from 'lucide-react';
import api from '@/lib/api';
import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

const statusBorder = {
  pending: 'border-l-amber-400',
  confirmed: 'border-l-emerald-400',
  rejected: 'border-l-red-400',
  completed: 'border-l-sky-400',
  ongoing: 'border-l-brand-400',
};

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments);
    } catch (e) {
      toast.error(e.displayMessage || 'Failed to load');
      setAppointments([]);
    }
  };

  useEffect(() => { load(); }, []);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.delete(`/appointments/${cancelTarget._id}`);
      toast.success('Appointment cancelled');
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Cancel failed');
    } finally {
      setCancelling(false);
    }
  };

  if (!appointments) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="My Health"
        title="My Appointments"
        count={appointments.length}
        subtitle="Track your appointment requests, confirmations, and visit history."
        gradient="from-sky-500 to-blue-600"
        action={
          <Link href="/patient/book">
            <button className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25">
              <PlusCircle size={15} /> Book New
            </button>
          </Link>
        }
      />

      {appointments.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50">
            <Calendar size={28} className="text-sky-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">No appointments yet</p>
          <p className="mt-1 text-sm text-ink-400">
            Ready to see a doctor? Book your first appointment today.
          </p>
          <Link
            href="/patient/book"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            <PlusCircle size={15} /> Book an appointment
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <PatientAppointmentCard
              key={a._id}
              appointment={a}
              onCancel={() => setCancelTarget(a)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
        loading={cancelling}
        title="Cancel appointment?"
        message={`Cancel your appointment on ${cancelTarget?.date} at ${cancelTarget?.time}? This cannot be undone.`}
        confirmLabel="Yes, cancel it"
        variant="warning"
      />
    </div>
  );
}

function PatientAppointmentCard({ appointment: a, onCancel }) {
  const borderClass = statusBorder[a.status] || 'border-l-ink-300';

  return (
    <div className={`surface border-l-4 ${borderClass} transition-shadow hover:shadow-lift`}>
      <div className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Doctor info */}
          <div className="flex items-start gap-3">
            {a.doctorId?.name ? (
              <>
                <Avatar name={a.doctorId.name} size={48} />
                <div>
                  <p className="font-bold text-ink-900">Dr. {a.doctorId.name}</p>
                  <p className="text-xs font-medium text-brand-600">{a.doctorId.specialization}</p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 ring-1 ring-amber-200">
                  <Clock3 size={20} className="text-amber-500" />
                </div>
                <div>
                  <p className="font-semibold text-ink-700">Doctor to be assigned</p>
                  <p className="text-xs text-ink-400">Admin will assign a doctor shortly</p>
                </div>
              </div>
            )}
          </div>
          <Badge status={a.status} />
        </div>

        {/* Date / reason / cancel */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-ink-100 pt-3 text-sm text-ink-500">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} className="text-ink-400" />
            {a.date} &middot; {a.time}
          </span>
          {a.reason && (
            <span className="flex max-w-xs items-center gap-1.5 truncate">
              <MessageSquare size={13} className="shrink-0 text-ink-400" />
              {a.reason}
            </span>
          )}
          {a.status === 'pending' && (
            <button
              onClick={onCancel}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              <XCircle size={13} /> Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
