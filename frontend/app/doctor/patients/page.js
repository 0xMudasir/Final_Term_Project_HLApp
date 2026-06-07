'use client';

import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Phone, MapPin, Search, Users, Activity } from 'lucide-react';
import api from '@/lib/api';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

const bloodColors = {
  'A+':  'bg-rose-50 text-rose-700 ring-rose-200',
  'A-':  'bg-rose-50 text-rose-700 ring-rose-200',
  'B+':  'bg-orange-50 text-orange-700 ring-orange-200',
  'B-':  'bg-orange-50 text-orange-700 ring-orange-200',
  'AB+': 'bg-purple-50 text-purple-700 ring-purple-200',
  'AB-': 'bg-purple-50 text-purple-700 ring-purple-200',
  'O+':  'bg-red-50 text-red-700 ring-red-200',
  'O-':  'bg-red-50 text-red-700 ring-red-200',
};

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/patients');
        setPatients(data.patients);
      } catch (e) {
        toast.error(e.displayMessage || 'Failed to load patients');
        setPatients([]);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!patients) return [];
    const q = search.toLowerCase();
    return q
      ? patients.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.phone || '').includes(q) ||
            (p.bloodGroup || '').toLowerCase().includes(q),
        )
      : patients;
  }, [patients, search]);

  if (!patients) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="Patient Records"
        title="My Patients"
        count={patients.length}
        subtitle="View patient profiles, blood types, and medical history."
        gradient="from-brand-600 to-cyan-700"
      />

      {/* Search */}
      <div className="relative mb-6">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or blood group…"
          className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-700 shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <Users size={28} className="text-brand-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">
            {search ? 'No patients match your search' : 'No patients assigned yet'}
          </p>
          <p className="mt-1 text-sm text-ink-400">
            {!search && 'Patients will appear here once they have appointments with you.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <PatientViewCard key={p._id} patient={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function PatientViewCard({ patient: p }) {
  const bloodClass = bloodColors[p.bloodGroup] || 'bg-red-50 text-red-700 ring-red-200';
  const conditions = p.medicalHistory || [];

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      {/* Header */}
      <div className="flex items-start justify-between bg-gradient-to-br from-teal-50 to-cyan-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <Avatar name={p.name} size={52} />
          <div className="min-w-0">
            <h3 className="truncate font-bold text-ink-900 leading-snug">{p.name}</h3>
            <p className="mt-0.5 text-xs text-ink-500 capitalize">
              {p.gender} &middot; {p.age} yrs
            </p>
          </div>
        </div>
        {p.bloodGroup && (
          <span className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${bloodClass}`}>
            {p.bloodGroup}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col px-5 py-3 space-y-1.5">
        {p.phone && (
          <div className="flex items-center gap-2 text-sm text-ink-500">
            <Phone size={13} className="shrink-0 text-ink-400" />
            {p.phone}
          </div>
        )}
        {p.address && (
          <div className="flex items-center gap-2 text-sm text-ink-500">
            <MapPin size={13} className="shrink-0 text-ink-400" />
            <span className="truncate">{p.address}</span>
          </div>
        )}

        {conditions.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1 pt-1">
            {conditions.slice(0, 3).map((c) => (
              <span
                key={c}
                className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200"
              >
                {c}
              </span>
            ))}
            {conditions.length > 3 && (
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] text-ink-500">
                +{conditions.length - 3}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 pt-1">
            <Activity size={12} className="text-ink-300" />
            <p className="text-xs text-ink-400 italic">No medical conditions on record</p>
          </div>
        )}
      </div>
    </div>
  );
}
