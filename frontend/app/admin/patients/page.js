'use client';

import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Phone, MapPin, Search, Users, Heart } from 'lucide-react';
import api from '@/lib/api';
import ConfirmDialog from '@/components/ConfirmDialog';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const empty = {
  name: '', email: '', password: '', age: '', gender: '',
  phone: '', address: '', bloodGroup: '', medicalHistory: '',
};

const bloodColors = {
  'A+': 'bg-rose-50 text-rose-700 ring-rose-200',
  'A-': 'bg-rose-50 text-rose-700 ring-rose-200',
  'B+': 'bg-orange-50 text-orange-700 ring-orange-200',
  'B-': 'bg-orange-50 text-orange-700 ring-orange-200',
  'AB+': 'bg-purple-50 text-purple-700 ring-purple-200',
  'AB-': 'bg-purple-50 text-purple-700 ring-purple-200',
  'O+': 'bg-red-50 text-red-700 ring-red-200',
  'O-': 'bg-red-50 text-red-700 ring-red-200',
};

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/patients');
      setPatients(data.patients);
    } catch (e) {
      toast.error(e.displayMessage || 'Failed to load patients');
      setPatients([]);
    }
  };

  useEffect(() => { load(); }, []);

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

  const openCreate = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name, email: '', password: '',
      age: p.age, gender: p.gender, phone: p.phone,
      address: p.address || '', bloodGroup: p.bloodGroup,
      medicalHistory: (p.medicalHistory || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name, age: Number(form.age), gender: form.gender,
      phone: form.phone, address: form.address, bloodGroup: form.bloodGroup,
      medicalHistory: form.medicalHistory
        ? form.medicalHistory.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };
    try {
      if (editing) {
        await api.put(`/patients/${editing._id}`, payload);
        toast.success('Patient updated');
      } else {
        await api.post('/patients', { ...payload, email: form.email, password: form.password });
        toast.success('Patient added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/patients/${deleteTarget._id}`);
      toast.success('Patient deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  if (!patients) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="Patient Registry"
        title="Patients"
        count={patients.length}
        subtitle="Manage patient profiles, medical history, and account access."
        gradient="from-violet-600 to-indigo-700"
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
          >
            <Plus size={15} /> Add Patient
          </button>
        }
      />

      {/* Search */}
      <div className="relative mb-6">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or blood group…"
          className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-700 shadow-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-violet-50">
            <Users size={28} className="text-violet-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">
            {search ? 'No patients match your search' : 'No patients registered yet'}
          </p>
          {!search && (
            <p className="mt-1 text-sm text-ink-400">Click &quot;Add Patient&quot; to register the first patient.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <PatientCard
              key={p._id}
              patient={p}
              onEdit={() => openEdit(p)}
              onDelete={() => setDeleteTarget(p)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Patient' : 'Add Patient'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <InputField label="Full Name" name="name" value={form.name} onChange={handleChange} required />
          {!editing && (
            <>
              <InputField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
              <InputField label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
            </>
          )}
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Age" type="number" name="age" value={form.age} onChange={handleChange} required />
            <InputField
              label="Gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
              options={['male', 'female', 'other']}
              required
            />
          </div>
          <InputField label="Phone" name="phone" value={form.phone} onChange={handleChange} required />
          <InputField label="Address" name="address" value={form.address} onChange={handleChange} />
          <InputField
            label="Blood Group"
            name="bloodGroup"
            value={form.bloodGroup}
            onChange={handleChange}
            options={bloodGroups}
            required
          />
          <InputField
            label="Medical History (comma-separated)"
            name="medicalHistory"
            value={form.medicalHistory}
            onChange={handleChange}
            placeholder="Hypertension, Diabetes"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Add patient'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete ${deleteTarget?.name}?`}
        message="This will permanently remove the patient record and their login account. This cannot be undone."
        confirmLabel="Delete Patient"
      />
    </div>
  );
}

function PatientCard({ patient: p, onEdit, onDelete }) {
  const bloodClass = bloodColors[p.bloodGroup] || 'bg-red-50 text-red-700 ring-red-200';
  const conditions = p.medicalHistory || [];

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift">
      {/* Header */}
      <div className="flex items-start justify-between bg-gradient-to-br from-violet-50 to-indigo-50 px-5 py-4">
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

        {conditions.length > 0 && (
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
        )}
        {conditions.length === 0 && (
          <p className="text-xs text-ink-400 italic">No medical conditions on record</p>
        )}
      </div>

      {/* Action footer */}
      <div className="mt-auto flex divide-x divide-ink-100 border-t border-ink-100">
        <button
          onClick={onEdit}
          className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
        >
          <Pencil size={13} /> Edit
        </button>
        <button
          onClick={onDelete}
          className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        >
          <Trash2 size={13} /> Remove
        </button>
      </div>
    </div>
  );
}
