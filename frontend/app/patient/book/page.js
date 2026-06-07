'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { CalendarDays, Clock, Stethoscope, CheckCircle2, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { getSpecialtyTheme } from '@/lib/specialtyTheme';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState(null);
  const [selected, setSelected] = useState(null); // selected doctor object
  const [form, setForm] = useState({ date: '', time: '', reason: '' });
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/doctors');
        setDoctors(data.doctors);
      } catch {
        setDoctors([]);
      }
    })();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.date || !form.time) return toast.error('Date and time are required');
    setSaving(true);
    try {
      const payload = { date: form.date, time: form.time, reason: form.reason };
      if (selected) payload.doctorId = selected._id;
      await api.post('/appointments', payload);
      toast.success('Appointment requested! Awaiting approval.');
      router.push('/patient/appointments');
    } catch (err) {
      toast.error(err.displayMessage || 'Booking failed');
    } finally {
      setSaving(false);
    }
  };

  if (!doctors) return <Loading />;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Patient Services"
        title="Book an Appointment"
        subtitle="Choose a doctor, pick a date and time, and we'll handle the rest."
        gradient="from-sky-500 to-blue-600"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Step 1 — Doctor selection */}
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ink-500">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">1</span>
            Choose a Doctor
          </h2>

          <div className="space-y-2">
            {/* Any doctor option */}
            <button
              type="button"
              onClick={() => setSelected(null)}
              className={`group w-full rounded-xl border px-4 py-3 text-left transition-all duration-150 ${
                selected === null
                  ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-300'
                  : 'border-ink-200 bg-white hover:border-brand-300 hover:bg-brand-50/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-100 text-ink-500">
                    <Stethoscope size={18} />
                  </span>
                  <div>
                    <div className="font-semibold text-ink-800">Let admin assign</div>
                    <div className="text-xs text-ink-500">Any available doctor</div>
                  </div>
                </div>
                {selected === null && <CheckCircle2 size={20} className="text-brand-600" />}
              </div>
            </button>

            {/* Individual doctors */}
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {doctors.map((d) => {
                const theme = getSpecialtyTheme(d.specialization);
                const SpecIcon = theme.icon;
                const isSelected = selected?._id === d._id;
                return (
                  <button
                    key={d._id}
                    type="button"
                    onClick={() => setSelected(d)}
                    className={`group w-full overflow-hidden rounded-xl border text-left transition-all duration-150 ${
                      isSelected
                        ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-300'
                        : 'border-ink-200 bg-white hover:border-brand-200 hover:shadow-soft'
                    }`}
                  >
                    {/* Specialty color strip */}
                    <div className={`h-1 w-full bg-gradient-to-r ${theme.gradient}`} />
                    <div className="px-4 py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <Avatar name={d.name} size={44} ring={false} />
                            {/* Specialty icon badge on avatar */}
                            <span className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${theme.iconBg}`}>
                              <SpecIcon size={10} className={theme.iconColor} />
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-ink-800">Dr. {d.name}</div>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${theme.badge}`}>
                              <SpecIcon size={10} />
                              {d.specialization}
                            </span>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          {isSelected ? (
                            <CheckCircle2 size={20} className="text-brand-600" />
                          ) : (
                            <div className="rounded-lg bg-emerald-50 px-2 py-1 text-center">
                              <div className="text-[10px] font-medium text-emerald-600">Fee</div>
                              <div className="text-xs font-bold text-emerald-700">Rs {d.fee}</div>
                            </div>
                          )}
                        </div>
                      </div>
                      {d.availability?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1 pl-[56px]">
                          {d.availability.map((day) => (
                            <span key={day} className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-500">
                              {day}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 2 — Date / time / reason */}
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ink-500">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">2</span>
            Appointment Details
          </h2>

          <form onSubmit={submit} className="surface p-5">
            {/* Selected doctor summary */}
            {selected ? (() => {
              const theme = getSpecialtyTheme(selected.specialization);
              const SpecIcon = theme.icon;
              return (
                <div className="mb-4 overflow-hidden rounded-xl ring-1 ring-ink-200">
                  <div className={`h-1 w-full bg-gradient-to-r ${theme.gradient}`} />
                  <div className="flex items-center gap-3 bg-white p-3">
                    <div className="relative shrink-0">
                      <Avatar name={selected.name} size={44} ring={false} />
                      <span className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${theme.iconBg}`}>
                        <SpecIcon size={10} className={theme.iconColor} />
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-ink-800">Dr. {selected.name}</div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${theme.badge}`}>
                        <SpecIcon size={10} /> {selected.specialization}
                      </span>
                      <div className="mt-0.5 text-xs text-ink-500">Consultation fee: Rs {selected.fee}</div>
                    </div>
                  </div>
                </div>
              );
            })() : (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-ink-50 p-3 text-sm text-ink-500 ring-1 ring-ink-200">
                <Stethoscope size={16} /> Admin will assign the best available doctor
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <InputField
                    label="Date"
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                  <CalendarDays size={15} className="pointer-events-none absolute right-3 top-9 text-ink-400" />
                </div>
                <div className="relative">
                  <InputField
                    label="Time"
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                  <Clock size={15} className="pointer-events-none absolute right-3 top-9 text-ink-400" />
                </div>
              </div>

              <InputField
                label="Reason for visit"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="e.g. Persistent headache, routine checkup…"
              />

              <Button type="submit" loading={saving} className="w-full justify-center">
                Request Appointment <ChevronRight size={16} />
              </Button>

              <p className="text-center text-xs text-ink-400">
                Your request will be reviewed and confirmed by admin.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
