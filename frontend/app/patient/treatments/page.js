'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays, Stethoscope, Repeat2, HeartPulse } from 'lucide-react';
import api from '@/lib/api';
import Card from '@/components/Card';
import Badge from '@/components/Badge';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

export default function PatientTreatmentsPage() {
  const [treatments, setTreatments] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/treatments');
        setTreatments(data.treatments);
      } catch (e) {
        toast.error(e.displayMessage || 'Failed to load');
        setTreatments([]);
      }
    })();
  }, []);

  if (!treatments) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="My Health"
        title="My Treatments"
        count={treatments.length}
        subtitle="View active treatment plans, checkups, and scheduled follow-ups."
        gradient="from-sky-500 to-blue-600"
      />

      {treatments.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center py-10 text-center">
            <HeartPulse size={36} className="mb-2 text-ink-300" />
            <p className="text-sm text-ink-400">No treatment records yet.</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {treatments.map((t) => (
            <div key={t._id} className="surface overflow-hidden">
              {/* Header */}
              <div className="flex flex-col justify-between gap-2 border-b border-ink-200/70 bg-ink-50/60 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <Avatar name={t.doctorId?.name} size={44} />
                  <div>
                    <p className="font-semibold text-ink-900">
                      Dr. {t.doctorId?.name?.replace(/^Dr\.?\s*/i, '')}
                    </p>
                    <p className="text-sm text-ink-500">{t.doctorId?.specialization}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-ink-500">
                    <CalendarDays size={13} />
                    {t.appointmentId?.date} at {t.appointmentId?.time}
                  </span>
                  <Badge status={t.status} />
                </div>
              </div>

              <div className="grid gap-0 divide-y divide-ink-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                {/* Checkups */}
                <div className="p-5">
                  <h4 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
                    <Stethoscope size={13} /> Checkups ({t.checkups?.length || 0})
                  </h4>
                  {t.checkups?.length ? (
                    <ul className="space-y-2">
                      {t.checkups.map((c) => (
                        <li key={c._id} className="rounded-xl bg-ink-50 px-3 py-2.5 text-sm">
                          <div className="font-semibold text-ink-800">{c.date}</div>
                          {c.notes && <div className="mt-0.5 text-ink-500">{c.notes}</div>}
                          {c.vitals && (
                            <div className="mt-1 inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100">
                              {c.vitals}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-ink-400">None recorded yet</p>
                  )}
                </div>

                {/* Follow-ups */}
                <div className="p-5">
                  <h4 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
                    <Repeat2 size={13} /> Follow-ups ({t.followUps?.length || 0})
                  </h4>
                  {t.followUps?.length ? (
                    <ul className="space-y-2">
                      {t.followUps.map((f) => (
                        <li key={f._id} className="rounded-xl bg-ink-50 px-3 py-2.5 text-sm">
                          <div className="font-semibold text-ink-800">{f.date}</div>
                          {f.notes && <div className="mt-0.5 text-ink-500">{f.notes}</div>}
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
    </div>
  );
}
