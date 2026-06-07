'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import {
  UserCheck, CheckCircle2, XCircle, Flag, HeartPulse,
  CalendarDays, Clock3, MessageSquare, Calendar,
} from 'lucide-react';
import api from '@/lib/api';
import Modal from '@/components/Modal';
import Badge from '@/components/Badge';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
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

const statusBg = {
  pending: 'bg-amber-50',
  confirmed: 'bg-emerald-50',
  rejected: 'bg-red-50',
  completed: 'bg-sky-50',
  ongoing: 'bg-brand-50',
};

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [managing, setManaging] = useState(null);
  const [doctorId, setDoctorId] = useState('');
  const [saving, setSaving] = useState(false);
  const [startingTreatment, setStartingTreatment] = useState(false);
  const router = useRouter();

  const load = async () => {
    try {
      const [a, d] = await Promise.all([api.get('/appointments'), api.get('/doctors')]);
      setAppointments(a.data.appointments);
      setDoctors(d.data.doctors);
    } catch (e) {
      toast.error(e.displayMessage || 'Failed to load appointments');
      setAppointments([]);
    }
  };

  useEffect(() => { load(); }, []);

  const openManage = (appt) => {
    setManaging(appt);
    setDoctorId(appt.doctorId?._id || '');
  };

  const updateStatus = async (status) => {
    setSaving(true);
    try {
      const body = { status };
      if (doctorId) body.doctorId = doctorId;
      await api.put(`/appointments/${managing._id}/status`, body);
      toast.success(`Appointment ${status}`);
      setManaging(null);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const assignOnly = async () => {
    if (!doctorId) return toast.error('Select a doctor first');
    setSaving(true);
    try {
      await api.put(`/appointments/${managing._id}/status`, { doctorId });
      toast.success('Doctor assigned');
      setManaging(null);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Assign failed');
    } finally {
      setSaving(false);
    }
  };

  const startTreatment = async () => {
    setStartingTreatment(true);
    try {
      await api.post('/treatments', { appointmentId: managing._id });
      toast.success('Treatment started');
      setManaging(null);
      router.push('/admin/appointments');
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Could not start treatment');
    } finally {
      setStartingTreatment(false);
    }
  };

  if (!appointments) return <Loading />;

  const pending = appointments.filter((a) => a.status === 'pending').length;
  const confirmed = appointments.filter((a) => a.status === 'confirmed').length;
  const completed = appointments.filter((a) => a.status === 'completed').length;
  const rejected = appointments.filter((a) => a.status === 'rejected').length;

  const doctorOptions = doctors.map((d) => ({
    value: d._id,
    label: `Dr. ${d.name} — ${d.specialization}`,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Appointments"
        title="All Appointments"
        count={appointments.length}
        subtitle="Review, assign doctors, confirm, and manage every appointment request."
        gradient="from-violet-600 to-indigo-700"
      />

      {/* Stats strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Pending', value: pending, color: 'from-amber-50 to-amber-100', text: 'text-amber-700', dot: 'bg-amber-400' },
          { label: 'Confirmed', value: confirmed, color: 'from-emerald-50 to-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-400' },
          { label: 'Completed', value: completed, color: 'from-sky-50 to-sky-100', text: 'text-sky-700', dot: 'bg-sky-400' },
          { label: 'Rejected', value: rejected, color: 'from-red-50 to-red-100', text: 'text-red-600', dot: 'bg-red-400' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl bg-gradient-to-br ${s.color} p-4`}>
            <div className="flex items-center gap-2 mb-1">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              <span className={`text-xs font-semibold uppercase tracking-wide ${s.text}`}>{s.label}</span>
            </div>
            <div className={`text-3xl font-bold ${s.text}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Appointment cards */}
      {appointments.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-violet-50">
            <Calendar size={28} className="text-violet-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">No appointments yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <AppointmentCard key={a._id} appointment={a} onManage={() => openManage(a)} />
          ))}
        </div>
      )}

      {/* Manage Modal */}
      <Modal open={!!managing} onClose={() => setManaging(null)} title="Manage Appointment">
        {managing && (
          <div className="space-y-4">
            {/* Patient summary */}
            <div className="overflow-hidden rounded-xl border border-ink-200/70">
              <div className={`flex items-center gap-3 px-4 py-3 ${statusBg[managing.status] || 'bg-ink-50'}`}>
                <Avatar name={managing.patientId?.name} size={44} />
                <div>
                  <p className="font-bold text-ink-800">{managing.patientId?.name}</p>
                  <p className="flex items-center gap-1 text-xs text-ink-500">
                    <CalendarDays size={12} /> {managing.date} at {managing.time}
                  </p>
                </div>
                <div className="ml-auto"><Badge status={managing.status} /></div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-ink-100">
                <div className="p-3">
                  <div className="text-xs text-ink-400">Reason</div>
                  <div className="mt-0.5 text-sm font-medium text-ink-700">{managing.reason || '—'}</div>
                </div>
                <div className="p-3">
                  <div className="text-xs text-ink-400">Assigned Doctor</div>
                  <div className="mt-0.5 text-sm font-medium text-ink-700">
                    {managing.doctorId?.name ? `Dr. ${managing.doctorId.name}` : 'Unassigned'}
                  </div>
                </div>
              </div>
            </div>

            <InputField
              label="Assign / Change Doctor"
              name="doctorId"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              options={doctorOptions}
            />

            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="secondary" onClick={assignOnly} loading={saving}>
                <UserCheck size={15} /> Assign only
              </Button>
              <Button onClick={() => updateStatus('confirmed')} loading={saving}>
                <CheckCircle2 size={15} /> Confirm
              </Button>
              <Button variant="danger" onClick={() => updateStatus('rejected')} loading={saving}>
                <XCircle size={15} /> Reject
              </Button>
              <Button variant="outline" onClick={() => updateStatus('completed')} loading={saving}>
                <Flag size={15} /> Mark completed
              </Button>
            </div>

            {managing.status === 'confirmed' && (
              <div className="rounded-xl border border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50 p-4">
                <p className="mb-2 font-semibold text-violet-800">Ready to begin treatment?</p>
                <p className="mb-3 text-sm text-violet-600">
                  This appointment is confirmed. Start the treatment cycle to track checkups, follow-ups, and prescriptions.
                </p>
                <Button onClick={startTreatment} loading={startingTreatment}>
                  <HeartPulse size={15} /> Start Treatment Cycle
                </Button>
              </div>
            )}
            <p className="text-xs text-ink-400">A doctor must be assigned before confirming.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function AppointmentCard({ appointment: a, onManage }) {
  const borderClass = statusBorder[a.status] || 'border-l-ink-300';

  return (
    <div
      className={`surface border-l-4 ${borderClass} transition-shadow hover:shadow-lift`}
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        {/* Patient */}
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-2.5 min-w-[160px]">
            <Avatar name={a.patientId?.name} size={38} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink-800 text-sm">{a.patientId?.name || '—'}</p>
              <p className="text-xs text-ink-400">Patient</p>
            </div>
          </div>

          {/* Doctor */}
          <div className="flex items-center gap-2 min-w-[160px]">
            {a.doctorId?.name ? (
              <>
                <Avatar name={a.doctorId.name} size={32} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-700">Dr. {a.doctorId.name}</p>
                  <p className="text-xs text-ink-400 truncate">{a.doctorId.specialization}</p>
                </div>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                <Clock3 size={11} /> Unassigned
              </span>
            )}
          </div>

          {/* Date / reason */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={13} className="text-ink-400" />
              {a.date} &middot; {a.time}
            </span>
            {a.reason && (
              <span className="flex items-center gap-1.5 max-w-[200px] truncate">
                <MessageSquare size={13} className="shrink-0 text-ink-400" />
                {a.reason}
              </span>
            )}
          </div>
        </div>

        {/* Status + action */}
        <div className="flex shrink-0 items-center gap-3">
          <Badge status={a.status} />
          <button
            onClick={onManage}
            className="rounded-lg bg-ink-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-700"
          >
            Manage
          </button>
        </div>
      </div>
    </div>
  );
}
