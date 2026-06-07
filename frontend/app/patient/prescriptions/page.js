'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pill, CalendarDays, Stethoscope } from 'lucide-react';
import api from '@/lib/api';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

export default function PatientPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/prescriptions');
        setPrescriptions(data.prescriptions);
      } catch (e) {
        toast.error(e.displayMessage || 'Failed to load');
        setPrescriptions([]);
      }
    })();
  }, []);

  if (!prescriptions) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="My Health"
        title="My Prescriptions"
        count={prescriptions.length}
        subtitle="Your medication prescriptions from consultations with your doctors."
        gradient="from-sky-500 to-blue-600"
      />

      {prescriptions.length === 0 ? (
        <div className="surface flex flex-col items-center py-14 text-center">
          <Pill size={40} className="mb-3 text-ink-300" />
          <p className="font-medium text-ink-600">No prescriptions yet</p>
          <p className="mt-1 text-sm text-ink-400">
            Your prescriptions will appear here after a consultation.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {prescriptions.map((p) => (
            <div key={p._id} className="surface overflow-hidden">
              {/* Card header */}
              <div className="flex items-center justify-between border-b border-ink-200/70 bg-ink-50/60 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={p.doctorId?.name} size={38} />
                  <div>
                    <p className="font-semibold text-ink-800">Dr. {p.doctorId?.name}</p>
                    <p className="flex items-center gap-1 text-xs text-ink-500">
                      <Stethoscope size={12} /> {p.doctorId?.specialization}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-ink-400">
                  <CalendarDays size={12} />
                  {new Date(p.date).toLocaleDateString()}
                </div>
              </div>

              {/* Appointment reference */}
              {p.appointmentId && (
                <div className="border-b border-ink-100 bg-brand-50/30 px-4 py-2 text-xs text-brand-700">
                  Appointment: {p.appointmentId.date} at {p.appointmentId.time}
                </div>
              )}

              {/* Medications */}
              <ul className="divide-y divide-ink-100 px-4 py-1">
                {p.medications.map((m) => (
                  <li key={m._id} className="flex items-start gap-3 py-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                      <Pill size={14} />
                    </span>
                    <div className="text-sm">
                      <span className="font-semibold text-ink-800">{m.name}</span>
                      <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-ink-500">
                        {m.dosage && <span>Dosage: <b>{m.dosage}</b></span>}
                        {m.frequency && <span>Frequency: <b>{m.frequency}</b></span>}
                        {m.duration && <span>Duration: <b>{m.duration}</b></span>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {p.notes && (
                <div className="border-t border-ink-100 bg-amber-50/40 px-4 py-2.5 text-xs text-amber-800">
                  <span className="font-semibold">Doctor&apos;s note:</span> {p.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
