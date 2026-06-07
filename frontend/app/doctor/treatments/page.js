'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Stethoscope, CalendarDays, Repeat2, Pill, Plus, Trash2,
  FilePlus2, CheckCircle2, HeartPulse, ArrowRight,
} from 'lucide-react';
import api from '@/lib/api';
import Badge from '@/components/Badge';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

const blankMed = { name: '', dosage: '', frequency: '', duration: '' };

export default function DoctorTreatmentsPage() {
  const [treatments, setTreatments] = useState(null);
  const [active, setActive] = useState(null);
  const [checkup, setCheckup] = useState({ date: '', notes: '', vitals: '' });
  const [followUp, setFollowUp] = useState({ date: '', notes: '' });
  const [busy, setBusy] = useState(false);

  const [rxList, setRxList] = useState([]);
  const [meds, setMeds] = useState([{ ...blankMed }]);
  const [rxNotes, setRxNotes] = useState('');
  const [rxSaving, setRxSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/treatments');
      setTreatments(data.treatments);
      setActive((cur) => (cur ? data.treatments.find((t) => t._id === cur._id) || null : null));
    } catch (e) {
      toast.error(e.displayMessage || 'Failed to load');
      setTreatments([]);
    }
  };

  useEffect(() => { load(); }, []);

  const apptId = active?.appointmentId?._id;
  useEffect(() => {
    if (!apptId) { setRxList([]); return; }
    (async () => {
      try {
        const { data } = await api.get('/prescriptions', { params: { appointmentId: apptId } });
        setRxList(data.prescriptions || []);
      } catch { setRxList([]); }
    })();
    setMeds([{ ...blankMed }]);
    setRxNotes('');
  }, [apptId]);

  const addCheckup = async () => {
    if (!checkup.date) return toast.error('Checkup date is required');
    setBusy(true);
    try {
      await api.put(`/treatments/${active._id}`, { checkup });
      toast.success('Checkup added');
      setCheckup({ date: '', notes: '', vitals: '' });
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Failed');
    } finally { setBusy(false); }
  };

  const addFollowUp = async () => {
    if (!followUp.date) return toast.error('Follow-up date is required');
    setBusy(true);
    try {
      await api.put(`/treatments/${active._id}`, { followUp });
      toast.success('Follow-up scheduled');
      setFollowUp({ date: '', notes: '' });
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Failed');
    } finally { setBusy(false); }
  };

  const complete = async () => {
    setBusy(true);
    try {
      await api.put(`/treatments/${active._id}`, { status: 'completed' });
      toast.success('Treatment completed');
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Failed');
    } finally { setBusy(false); }
  };

  const updateMed = (i, field, value) =>
    setMeds((m) => m.map((med, idx) => (idx === i ? { ...med, [field]: value } : med)));
  const addMed = () => setMeds((m) => [...m, { ...blankMed }]);
  const removeMed = (i) => setMeds((m) => (m.length > 1 ? m.filter((_, idx) => idx !== i) : m));

  const addPrescription = async () => {
    const cleaned = meds.filter((m) => m.name.trim());
    if (cleaned.length === 0) return toast.error('Add at least one medication');
    setRxSaving(true);
    try {
      await api.post('/prescriptions', { appointmentId: apptId, notes: rxNotes, medications: cleaned });
      toast.success('Prescription added');
      setMeds([{ ...blankMed }]);
      setRxNotes('');
      const { data } = await api.get('/prescriptions', { params: { appointmentId: apptId } });
      setRxList(data.prescriptions || []);
    } catch (err) {
      toast.error(err.displayMessage || 'Failed to add prescription');
    } finally { setRxSaving(false); }
  };

  if (!treatments) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="Patient Care"
        title="Treatments"
        count={treatments.length}
        subtitle="Manage treatment cycles — log checkups, schedule follow-ups, and write prescriptions."
        gradient="from-brand-600 to-cyan-700"
      />

      {treatments.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <HeartPulse size={28} className="text-brand-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">No active treatments</p>
          <p className="mt-1 text-sm text-ink-400">
            Start a treatment from a confirmed appointment to begin tracking patient care.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {treatments.map((t) => (
            <TreatmentCard key={t._id} treatment={t} onManage={() => setActive(t)} />
          ))}
        </div>
      )}

      {/* Manage Treatment Modal */}
      <Modal open={!!active} onClose={() => setActive(null)} title="Manage Treatment">
        {active && (
          <div className="space-y-5">
            {/* Patient summary */}
            <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-brand-50 to-teal-50 p-4 ring-1 ring-brand-100">
              <Avatar name={active.patientId?.name} size={48} />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink-800 truncate">{active.patientId?.name}</p>
                <p className="mt-0.5 flex items-center gap-2 text-xs text-ink-500">
                  <CalendarDays size={12} />
                  {active.appointmentId?.date} {active.appointmentId?.time}
                </p>
              </div>
              <Badge status={active.status} />
            </div>

            {/* Existing checkups */}
            <SectionBlock icon={<Stethoscope size={15} className="text-brand-600" />} title="Checkups" count={active.checkups?.length}>
              {active.checkups?.length ? (
                <ul className="space-y-1.5">
                  {active.checkups.map((c) => (
                    <li key={c._id} className="rounded-xl bg-ink-50 px-3 py-2 text-sm">
                      <span className="font-semibold text-ink-700">{c.date}</span>
                      {c.notes && <span className="text-ink-500"> — {c.notes}</span>}
                      {c.vitals && (
                        <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100">
                          {c.vitals}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-400 italic">No checkups recorded yet</p>
              )}
            </SectionBlock>

            {/* Existing follow-ups */}
            <SectionBlock icon={<Repeat2 size={15} className="text-sky-600" />} title="Follow-ups" count={active.followUps?.length}>
              {active.followUps?.length ? (
                <ul className="space-y-1.5">
                  {active.followUps.map((f) => (
                    <li key={f._id} className="rounded-xl bg-ink-50 px-3 py-2 text-sm">
                      <span className="font-semibold text-ink-700">{f.date}</span>
                      {f.notes && <span className="text-ink-500"> — {f.notes}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-400 italic">No follow-ups scheduled yet</p>
              )}
            </SectionBlock>

            {/* Existing prescriptions */}
            <SectionBlock icon={<Pill size={15} className="text-emerald-600" />} title="Prescriptions" count={rxList.length}>
              {rxList.length ? (
                <ul className="space-y-2">
                  {rxList.map((p) => (
                    <li key={p._id} className="rounded-xl border border-ink-200/70 bg-white p-3">
                      <div className="mb-1.5 text-[11px] font-medium text-ink-400">
                        {new Date(p.date).toLocaleDateString()}
                      </div>
                      <ul className="space-y-1">
                        {p.medications.map((m) => (
                          <li key={m._id} className="flex items-center gap-2 text-sm">
                            <Pill size={13} className="shrink-0 text-emerald-500" />
                            <span className="font-semibold text-ink-800">{m.name}</span>
                            <span className="text-ink-400">
                              {[m.dosage, m.frequency, m.duration].filter(Boolean).join(' · ')}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {p.notes && <p className="mt-1.5 text-xs text-ink-500">Note: {p.notes}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-400 italic">No prescriptions issued yet</p>
              )}
            </SectionBlock>

            {/* Write prescription */}
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-teal-50/60 p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-700">
                <FilePlus2 size={16} /> Write a Prescription
              </h4>
              <div className="space-y-3">
                {meds.map((m, i) => (
                  <div key={i} className="rounded-xl border border-ink-200/70 bg-white p-3">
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
                <InputField label="Notes" value={rxNotes} onChange={(e) => setRxNotes(e.target.value)} placeholder="Optional patient instructions" />
                <Button onClick={addPrescription} loading={rxSaving} className="w-full justify-center">
                  <FilePlus2 size={15} /> Add prescription
                </Button>
              </div>
            </div>

            {active.status !== 'completed' && (
              <>
                {/* Add checkup */}
                <div className="rounded-2xl border border-ink-200/70 p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink-700">
                    <Stethoscope size={15} className="text-brand-600" /> Add Checkup
                  </h4>
                  <div className="space-y-2.5">
                    <InputField label="Date" type="date" value={checkup.date} onChange={(e) => setCheckup({ ...checkup, date: e.target.value })} />
                    <InputField label="Notes" value={checkup.notes} onChange={(e) => setCheckup({ ...checkup, notes: e.target.value })} />
                    <InputField label="Vitals" value={checkup.vitals} onChange={(e) => setCheckup({ ...checkup, vitals: e.target.value })} placeholder="BP 120/80, Temp 98.6°F" />
                    <Button onClick={addCheckup} loading={busy}>Add checkup</Button>
                  </div>
                </div>

                {/* Add follow-up */}
                <div className="rounded-2xl border border-ink-200/70 p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink-700">
                    <Repeat2 size={15} className="text-sky-600" /> Schedule Follow-up
                  </h4>
                  <div className="space-y-2.5">
                    <InputField label="Date" type="date" value={followUp.date} onChange={(e) => setFollowUp({ ...followUp, date: e.target.value })} />
                    <InputField label="Notes" value={followUp.notes} onChange={(e) => setFollowUp({ ...followUp, notes: e.target.value })} />
                    <Button onClick={addFollowUp} loading={busy}>Schedule follow-up</Button>
                  </div>
                </div>

                <Button variant="outline" onClick={complete} loading={busy} className="w-full justify-center">
                  <CheckCircle2 size={16} /> Mark treatment as completed
                </Button>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function TreatmentCard({ treatment: t, onManage }) {
  const isOngoing = t.status === 'ongoing';

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      {/* Header */}
      <div className={`flex items-start justify-between px-5 py-4 ${isOngoing ? 'bg-gradient-to-br from-brand-50 to-teal-50' : 'bg-gradient-to-br from-sky-50 to-ink-50'}`}>
        <div className="flex items-center gap-3">
          <Avatar name={t.patientId?.name} size={52} />
          <div className="min-w-0">
            <h3 className="truncate font-bold text-ink-900 leading-snug">{t.patientId?.name || '—'}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
              <CalendarDays size={12} />
              {t.appointmentId?.date} &middot; {t.appointmentId?.time}
            </p>
          </div>
        </div>
        <Badge status={t.status} />
      </div>

      {/* Stats */}
      <div className="flex divide-x divide-ink-100 border-t border-ink-100 border-b px-0">
        <div className="flex flex-1 items-center gap-2 px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50">
            <Stethoscope size={14} className="text-brand-600" />
          </span>
          <div>
            <div className="text-lg font-bold text-ink-800">{t.checkups?.length || 0}</div>
            <div className="text-[11px] text-ink-400">Checkups</div>
          </div>
        </div>
        <div className="flex flex-1 items-center gap-2 px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-50">
            <Repeat2 size={14} className="text-sky-600" />
          </span>
          <div>
            <div className="text-lg font-bold text-ink-800">{t.followUps?.length || 0}</div>
            <div className="text-[11px] text-ink-400">Follow-ups</div>
          </div>
        </div>
        <div className="flex flex-1 items-center gap-2 px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50">
            <Pill size={14} className="text-emerald-600" />
          </span>
          <div>
            <div className="text-[11px] text-ink-400">Rx available</div>
          </div>
        </div>
      </div>

      {/* Manage button */}
      <button
        onClick={onManage}
        className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
      >
        Manage Treatment <ArrowRight size={14} />
      </button>
    </div>
  );
}

function SectionBlock({ icon, title, count, children }) {
  return (
    <div>
      <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink-700">
        {icon} {title}
        {count !== undefined && count > 0 && (
          <span className="ml-auto rounded-full bg-ink-100 px-2 py-0.5 text-xs font-semibold text-ink-500">
            {count}
          </span>
        )}
      </h4>
      {children}
    </div>
  );
}
