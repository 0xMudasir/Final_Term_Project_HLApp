'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  User,
  Droplets,
  Phone,
  MapPin,
  CalendarDays,
  HeartPulse,
  Pill,
  Stethoscope,
  Repeat2,
  ShieldAlert,
  ClipboardList,
} from 'lucide-react';
import api from '@/lib/api';
import Loading from '@/components/Loading';
import Badge from '@/components/Badge';
import Avatar from '@/components/Avatar';
import { useAuth } from '@/context/AuthContext';

const bloodGroupColors = {
  'A+': 'bg-rose-50 text-rose-700 ring-rose-200',
  'A-': 'bg-rose-50 text-rose-700 ring-rose-200',
  'B+': 'bg-orange-50 text-orange-700 ring-orange-200',
  'B-': 'bg-orange-50 text-orange-700 ring-orange-200',
  'AB+': 'bg-purple-50 text-purple-700 ring-purple-200',
  'AB-': 'bg-purple-50 text-purple-700 ring-purple-200',
  'O+': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'O-': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

function Section({ icon: Icon, title, children, color = 'brand' }) {
  const colors = {
    brand: 'bg-sky-50 text-sky-600 ring-sky-100',
    sky: 'bg-sky-50 text-sky-600 ring-sky-100',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  };
  return (
    <div className="surface p-5">
      <h2 className="mb-4 flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wider text-ink-500">
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ring-1 ${colors[color]}`}>
          <Icon size={15} />
        </span>
        {title}
      </h2>
      {children}
    </div>
  );
}

export default function MedicalHistoryPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [treatments, setTreatments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [patRes, tRes, pRes, aRes] = await Promise.all([
          api.get('/patients/me'),
          api.get('/treatments'),
          api.get('/prescriptions'),
          api.get('/appointments'),
        ]);
        setProfile(patRes.data.patient);
        setTreatments(tRes.data.treatments || []);
        setPrescriptions(pRes.data.prescriptions || []);
        setAppointments(aRes.data.appointments || []);
      } catch {
        toast.error('Failed to load medical history');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Loading label="Loading your medical history…" />;

  const totalCheckups = treatments.reduce((s, t) => s + (t.checkups?.length || 0), 0);
  const totalFollowUps = treatments.reduce((s, t) => s + (t.followUps?.length || 0), 0);
  const totalMeds = prescriptions.reduce((s, p) => s + (p.medications?.length || 0), 0);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 to-blue-700 p-6 shadow-lift sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-8 right-24 h-28 w-28 rounded-full bg-white/[0.06]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
          <Avatar name={user?.name} size={72} ring={false} className="ring-4 ring-white/40" />
          <div className="flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              <ClipboardList size={12} /> Medical Record
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">{user?.name}</h1>
            <p className="text-white/65">{user?.email}</p>
          </div>
          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Appointments', value: appointments.length },
              { label: 'Treatments', value: treatments.length },
              { label: 'Checkups', value: totalCheckups },
              { label: 'Medications', value: totalMeds },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white/15 p-3 text-center backdrop-blur">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-white/65">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Profile Info */}
        <Section icon={User} title="Patient Profile">
          {profile ? (
            <dl className="space-y-3 text-sm">
              {[
                { icon: User, label: 'Full Name', val: profile.name },
                { icon: CalendarDays, label: 'Age', val: `${profile.age} years` },
                { icon: User, label: 'Gender', val: profile.gender, cap: true },
                { icon: Phone, label: 'Phone', val: profile.phone },
                { icon: MapPin, label: 'Address', val: profile.address || '—' },
              ].map(({ icon: Ic, label, val, cap }) => (
                <div key={label} className="flex items-start gap-2.5">
                  <Ic size={15} className="mt-0.5 shrink-0 text-ink-400" />
                  <div>
                    <dt className="text-xs font-medium text-ink-400">{label}</dt>
                    <dd className={`font-medium text-ink-800 ${cap ? 'capitalize' : ''}`}>{val}</dd>
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-2.5">
                <Droplets size={15} className="mt-0.5 shrink-0 text-ink-400" />
                <div>
                  <dt className="text-xs font-medium text-ink-400">Blood Group</dt>
                  <dd>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-sm font-bold ring-1 ring-inset ${bloodGroupColors[profile.bloodGroup] || 'bg-ink-100 text-ink-700'}`}>
                      {profile.bloodGroup}
                    </span>
                  </dd>
                </div>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-ink-400">Profile not set up yet.</p>
          )}
        </Section>

        {/* Medical Conditions */}
        <Section icon={ShieldAlert} title="Medical Conditions" color="amber">
          {profile?.medicalHistory?.length ? (
            <div className="flex flex-wrap gap-2">
              {profile.medicalHistory.map((cond) => (
                <span
                  key={cond}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800 ring-1 ring-inset ring-amber-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {cond}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-400">No recorded conditions.</p>
          )}
        </Section>

        {/* Appointment Summary */}
        <Section icon={CalendarDays} title="Appointment Summary" color="sky">
          {appointments.length === 0 ? (
            <p className="text-sm text-ink-400">No appointments yet.</p>
          ) : (
            <div className="space-y-2">
              {['pending', 'confirmed', 'completed', 'rejected'].map((s) => {
                const count = appointments.filter((a) => a.status === s).length;
                if (!count) return null;
                return (
                  <div key={s} className="flex items-center justify-between">
                    <Badge status={s} />
                    <span className="text-sm font-semibold text-ink-700">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </div>

      {/* Treatment Timeline */}
      <Section icon={HeartPulse} title="Treatment History" color="brand">
        {treatments.length === 0 ? (
          <p className="text-sm text-ink-400">No treatments yet.</p>
        ) : (
          <div className="space-y-4">
            {treatments.map((t) => (
              <div key={t._id} className="overflow-hidden rounded-xl border border-ink-200/70">
                {/* Treatment header */}
                <div className="flex flex-col justify-between gap-2 border-b border-ink-200/70 bg-ink-50/60 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <Avatar name={t.doctorId?.name} size={36} />
                    <div>
                      <p className="font-semibold text-ink-800">Dr. {t.doctorId?.name}</p>
                      <p className="text-xs text-ink-500">{t.doctorId?.specialization}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-ink-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} /> {t.appointmentId?.date}
                    </span>
                    <Badge status={t.status} />
                  </div>
                </div>

                <div className="grid gap-0 divide-y divide-ink-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  {/* Checkups */}
                  <div className="p-4">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
                      <Stethoscope size={13} /> Checkups ({t.checkups?.length || 0})
                    </h4>
                    {t.checkups?.length ? (
                      <ul className="space-y-1.5">
                        {t.checkups.map((c) => (
                          <li key={c._id} className="rounded-lg bg-ink-50 px-3 py-2 text-sm">
                            <span className="font-medium text-ink-700">{c.date}</span>
                            {c.notes && <span className="text-ink-500"> — {c.notes}</span>}
                            {c.vitals && (
                              <div className="mt-0.5 text-xs text-brand-600">{c.vitals}</div>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-ink-400">None recorded</p>
                    )}
                  </div>

                  {/* Follow-ups */}
                  <div className="p-4">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
                      <Repeat2 size={13} /> Follow-ups ({t.followUps?.length || 0})
                    </h4>
                    {t.followUps?.length ? (
                      <ul className="space-y-1.5">
                        {t.followUps.map((f) => (
                          <li key={f._id} className="rounded-lg bg-ink-50 px-3 py-2 text-sm">
                            <span className="font-medium text-ink-700">{f.date}</span>
                            {f.notes && <span className="text-ink-500"> — {f.notes}</span>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-ink-400">None scheduled</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Prescription History */}
      <Section icon={Pill} title="Prescription History" color="emerald">
        {prescriptions.length === 0 ? (
          <p className="text-sm text-ink-400">No prescriptions yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {prescriptions.map((p) => (
              <div key={p._id} className="overflow-hidden rounded-xl border border-ink-200/70">
                <div className="flex items-center justify-between border-b border-ink-200/70 bg-ink-50/60 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={p.doctorId?.name} size={32} />
                    <div>
                      <p className="text-sm font-semibold text-ink-800">Dr. {p.doctorId?.name}</p>
                      <p className="text-xs text-ink-500">{p.doctorId?.specialization}</p>
                    </div>
                  </div>
                  <span className="text-xs text-ink-400">
                    {new Date(p.date).toLocaleDateString()}
                  </span>
                </div>
                <ul className="divide-y divide-ink-100 px-4 py-2">
                  {p.medications.map((m) => (
                    <li key={m._id} className="flex items-center gap-2 py-2 text-sm">
                      <Pill size={14} className="shrink-0 text-emerald-500" />
                      <span className="font-medium text-ink-800">{m.name}</span>
                      <span className="text-ink-400">
                        {[m.dosage, m.frequency, m.duration].filter(Boolean).join(' · ')}
                      </span>
                    </li>
                  ))}
                </ul>
                {p.notes && (
                  <p className="border-t border-ink-100 px-4 py-2 text-xs text-ink-500">
                    Note: {p.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
