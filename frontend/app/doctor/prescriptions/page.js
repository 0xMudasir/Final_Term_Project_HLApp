'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, FilePlus2, Pill, CalendarDays, FileText } from 'lucide-react';
import api from '@/lib/api';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

const blankMed = { name: '', dosage: '', frequency: '', duration: '' };

export default function DoctorPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [open, setOpen] = useState(false);
  const [appointmentId, setAppointmentId] = useState('');
  const [notes, setNotes] = useState('');
  const [meds, setMeds] = useState([{ ...blankMed }]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [p, a] = await Promise.all([api.get('/prescriptions'), api.get('/appointments')]);
      setPrescriptions(p.data.prescriptions);
      setAppointments(
        (a.data.appointments || []).filter((x) => ['confirmed', 'completed'].includes(x.status)),
      );
    } catch (e) {
      toast.error(e.displayMessage || 'Failed to load');
      setPrescriptions([]);
    }
  };

  useEffect(() => { load(); }, []);

  const updateMed = (i, field, value) =>
    setMeds((m) => m.map((med, idx) => (idx === i ? { ...med, [field]: value } : med)));
  const addMed = () => setMeds((m) => [...m, { ...blankMed }]);
  const removeMed = (i) => setMeds((m) => (m.length > 1 ? m.filter((_, idx) => idx !== i) : m));

  const openCreate = () => {
    setAppointmentId('');
    setNotes('');
    setMeds([{ ...blankMed }]);
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!appointmentId) return toast.error('Select an appointment');
    const cleaned = meds.filter((m) => m.name.trim());
    if (cleaned.length === 0) return toast.error('Add at least one medication');
    setSaving(true);
    try {
      await api.post('/prescriptions', { appointmentId, notes, medications: cleaned });
      toast.success('Prescription created');
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Failed to create');
    } finally {
      setSaving(false);
    }
  };

  if (!prescriptions) return <Loading />;

  const apptOptions = appointments.map((a) => ({
    value: a._id,
    label: `${a.patientId?.name || 'Patient'} — ${a.date} ${a.time}`,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Patient Care"
        title="Prescriptions"
        count={prescriptions.length}
        subtitle="Issue and track medication prescriptions for your patients."
        gradient="from-brand-600 to-cyan-700"
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
          >
            <FilePlus2 size={15} /> New Prescription
          </button>
        }
      />

      {prescriptions.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <FileText size={28} className="text-brand-500" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">No prescriptions issued yet</p>
          <p className="mt-1 text-sm text-ink-400">
            Issue prescriptions from within a confirmed appointment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {prescriptions.map((p) => (
            <PrescriptionCard key={p._id} prescription={p} />
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New Prescription">
        <form onSubmit={submit} className="space-y-3">
          <InputField
            label="Appointment"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            options={apptOptions}
            required
          />
          {apptOptions.length === 0 && (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700 ring-1 ring-amber-200">
              No confirmed or completed appointments available to prescribe for.
            </p>
          )}

          <div className="space-y-3">
            <p className="text-sm font-semibold text-ink-700">Medications</p>
            {meds.map((m, i) => (
              <div key={i} className="rounded-xl border border-ink-200/70 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-500">Medication {i + 1}</span>
                  {meds.length > 1 && (
                    <button type="button" onClick={() => removeMed(i)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline">
                      <Trash2 size={12} /> Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <InputField label="Name" value={m.name} onChange={(e) => updateMed(i, 'name', e.target.value)} placeholder="Paracetamol" />
                  <InputField label="Dosage" value={m.dosage} onChange={(e) => updateMed(i, 'dosage', e.target.value)} placeholder="500mg" />
                  <InputField label="Frequency" value={m.frequency} onChange={(e) => updateMed(i, 'frequency', e.target.value)} placeholder="Twice daily" />
                  <InputField label="Duration" value={m.duration} onChange={(e) => updateMed(i, 'duration', e.target.value)} placeholder="5 days" />
                </div>
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={addMed}>
              <Plus size={14} /> Add another medication
            </Button>
          </div>

          <InputField
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional instructions for patient"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>
              <FilePlus2 size={15} /> Create prescription
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function PrescriptionCard({ prescription: p }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-brand-50 to-teal-50 px-4 py-3.5 border-b border-ink-100">
        <div className="flex items-center gap-3">
          <Avatar name={p.patientId?.name} size={42} />
          <div>
            <p className="font-bold text-ink-800">{p.patientId?.name}</p>
            <p className="flex items-center gap-1 text-xs text-ink-500">
              <CalendarDays size={12} />
              {new Date(p.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
        {/* Rx badge */}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
          <span className="text-sm font-black italic leading-none">Rx</span>
        </div>
      </div>

      {/* Appointment context */}
      {p.appointmentId && (
        <div className="border-b border-ink-100 bg-ink-50/50 px-4 py-1.5 text-xs text-ink-400">
          Appt: {p.appointmentId.date} at {p.appointmentId.time}
        </div>
      )}

      {/* Medications */}
      <ul className="divide-y divide-ink-50 px-4 py-1.5 flex-1">
        {p.medications.map((m) => (
          <li key={m._id} className="flex items-start gap-3 py-2.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-50 ring-1 ring-emerald-100">
              <Pill size={13} className="text-emerald-600" />
            </span>
            <div className="text-sm">
              <span className="font-bold text-ink-800">{m.name}</span>
              <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5 text-xs text-ink-500">
                {m.dosage && <span>{m.dosage}</span>}
                {m.frequency && <span>&middot; {m.frequency}</span>}
                {m.duration && <span>&middot; {m.duration}</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {p.notes && (
        <div className="border-t border-ink-100 bg-amber-50/50 px-4 py-2.5 text-xs text-amber-800">
          <span className="font-semibold">Doctor&apos;s note:</span> {p.notes}
        </div>
      )}
    </div>
  );
}
