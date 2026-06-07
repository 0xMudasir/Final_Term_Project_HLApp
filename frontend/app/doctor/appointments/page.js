'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, HeartPulse, Flag, CalendarDays, MessageSquare, Calendar } from 'lucide-react';
import api from '@/lib/api';
import Badge from '@/components/Badge';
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

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState(null);
  const [busy, setBusy] = useState(null);
  const router = useRouter();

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

  const setStatus = async (id, status) => {
    setBusy(id + status);
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast.success(`Marked ${status}`);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Update failed');
    } finally {
      setBusy(null);
    }
  };

  const startTreatment = async (appt) => {
    setBusy(appt._id + 'treat');
    try {
      await api.post('/treatments', { appointmentId: appt._id });
      toast.success('Treatment started');
      router.push('/doctor/treatments');
    } catch (err) {
      toast.error(err.displayMessage || 'Could not start treatment');
    } finally {
      setBusy(null);
    }
  };

  if (!appointments) return <Loading />;

  const pending = appointments.filter((a) => a.status === 'pending').length;
  const confirmed = appointments.filter((a) => a.status === 'confirmed').length;

  return (
    <div>
      <PageHeader
        eyebrow="My Schedule"
        title="Appointments"
        count={appointments.length}
        subtitle="Review patient appointments, confirm, and start treatment cycles."
        gradient="from-brand-600 to-cyan-700"
      />

      {/* Quick stats */}
      {appointments.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-3">
          {[
            { label: 'Pending review', value: pending, classes: 'bg-amber-50 text-amber-700 ring-amber-200' },
            { label: 'Confirmed', value: confirmed, classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
          ].map((s) => (
            <div key={s.label} className={`flex items-center gap-2 rounded-full px-4 py-1.5 ring-1 ${s.classes}`}>
              <span className="text-lg font-bold">{s.value}</span>
              <span className="text-xs font-medium">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <Calendar size={28} className="text-brand-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">No appointments assigned yet</p>
          <p className="mt-1 text-sm text-ink-400">New appointments from admin will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <DoctorAppointmentCard
              key={a._id}
              appointment={a}
              busy={busy}
              onStatus={setStatus}
              onStartTreatment={startTreatment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DoctorAppointmentCard({ appointment: a, busy, onStatus, onStartTreatment }) {
  const borderClass = statusBorder[a.status] || 'border-l-ink-300';

  return (
    <div className={`surface border-l-4 ${borderClass} transition-shadow hover:shadow-lift`}>
      <div className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          {/* Left: Patient info */}
          <div className="flex items-start gap-3 min-w-0">
            <Avatar name={a.patientId?.name} size={48} />
            <div className="min-w-0">
              <h3 className="font-bold text-ink-900 truncate">{a.patientId?.name || '—'}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-500">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={13} className="text-ink-400" />
                  {a.date} &middot; {a.time}
                </span>
                {a.reason && (
                  <span className="flex items-center gap-1 max-w-xs truncate">
                    <MessageSquare size={13} className="shrink-0 text-ink-400" />
                    {a.reason}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Status */}
          <Badge status={a.status} />
        </div>

        {/* Action buttons */}
        <div className="mt-3 flex flex-wrap gap-2 border-t border-ink-100 pt-3">
          {a.status === 'pending' && (
            <>
              <button
                disabled={!!busy}
                onClick={() => onStatus(a._id, 'confirmed')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <CheckCircle2 size={14} /> Confirm
              </button>
              <button
                disabled={!!busy}
                onClick={() => onStatus(a._id, 'rejected')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
              >
                <XCircle size={14} /> Decline
              </button>
            </>
          )}
          {a.status === 'confirmed' && (
            <>
              <button
                disabled={!!busy}
                onClick={() => onStartTreatment(a)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
              >
                <HeartPulse size={14} /> Start Treatment
              </button>
              <button
                disabled={!!busy}
                onClick={() => onStatus(a._id, 'completed')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 disabled:opacity-50"
              >
                <Flag size={14} /> Mark Complete
              </button>
            </>
          )}
          {(a.status === 'completed' || a.status === 'rejected') && (
            <span className="text-xs text-ink-400 italic">No actions available</span>
          )}
        </div>
      </div>
    </div>
  );
}
