'use client';

import { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Phone, Search, Stethoscope } from 'lucide-react';
import api from '@/lib/api';
import { getSpecialtyTheme } from '@/lib/specialtyTheme';
import ConfirmDialog from '@/components/ConfirmDialog';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import InputField from '@/components/InputField';
import Loading from '@/components/Loading';
import Avatar from '@/components/Avatar';
import PageHeader from '@/components/PageHeader';

const empty = {
  name: '', email: '', password: '',
  specialization: '', phone: '', fee: '', availability: '',
};

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/doctors');
      setDoctors(data.doctors);
    } catch (e) {
      toast.error(e.displayMessage || 'Failed to load doctors');
      setDoctors([]);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!doctors) return [];
    const q = search.toLowerCase();
    return q
      ? doctors.filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            (d.specialization || '').toLowerCase().includes(q),
        )
      : doctors;
  }, [doctors, search]);

  const openCreate = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      name: doc.name, email: doc.email || '', password: '',
      specialization: doc.specialization, phone: doc.phone,
      fee: doc.fee, availability: (doc.availability || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name, specialization: form.specialization, phone: form.phone,
      fee: Number(form.fee),
      availability: form.availability
        ? form.availability.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };
    try {
      if (editing) {
        await api.put(`/doctors/${editing._id}`, payload);
        toast.success('Doctor updated');
      } else {
        await api.post('/doctors', { ...payload, email: form.email, password: form.password });
        toast.success('Doctor added');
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
      await api.delete(`/doctors/${deleteTarget._id}`);
      toast.success('Doctor deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.displayMessage || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  if (!doctors) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="Staff Management"
        title="Doctors"
        count={doctors.length}
        subtitle="View, add, and manage registered physicians across all specializations."
        gradient="from-violet-600 to-indigo-700"
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
          >
            <Plus size={15} /> Add Doctor
          </button>
        }
      />

      {/* Search */}
      <div className="relative mb-6">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or specialization…"
          className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-700 shadow-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="surface flex flex-col items-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-violet-50">
            <Stethoscope size={28} className="text-violet-400" strokeWidth={1.5} />
          </div>
          <p className="font-semibold text-ink-600">
            {search ? 'No doctors match your search' : 'No doctors registered yet'}
          </p>
          {!search && (
            <p className="mt-1 text-sm text-ink-400">Click &quot;Add Doctor&quot; to register the first physician.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) => (
            <DoctorCard
              key={d._id}
              doctor={d}
              onEdit={() => openEdit(d)}
              onDelete={() => setDeleteTarget(d)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Doctor' : 'Add Doctor'}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <InputField label="Full Name" name="name" value={form.name} onChange={handleChange} required />
          {!editing && (
            <>
              <InputField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
              <InputField label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
            </>
          )}
          <InputField label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} required />
          <InputField label="Phone" name="phone" value={form.phone} onChange={handleChange} required />
          <InputField label="Consultation Fee (Rs)" type="number" name="fee" value={form.fee} onChange={handleChange} required />
          <InputField
            label="Availability (comma-separated days)"
            name="availability"
            value={form.availability}
            onChange={handleChange}
            placeholder="Mon, Wed, Fri"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Add doctor'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete Dr. ${deleteTarget?.name}?`}
        message="This will permanently remove the doctor and their login account. This cannot be undone."
        confirmLabel="Delete Doctor"
      />
    </div>
  );
}

function DoctorCard({ doctor: d, onEdit, onDelete }) {
  const theme = getSpecialtyTheme(d.specialization);
  const SpecIcon = theme.icon;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift">
      {/* Specialty-colored gradient banner */}
      <div className={`relative h-[80px] bg-gradient-to-br ${theme.gradient}`}>
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.4) 0%, transparent 60%)' }}
        />
        {/* Large specialty icon top-right */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30">
          <SpecIcon size={52} className="text-white" strokeWidth={1.5} />
        </div>
        {/* Floating avatar */}
        <div className="absolute -bottom-8 left-5">
          <div className="rounded-full ring-[3px] ring-white shadow-md">
            <Avatar name={d.name} size={62} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-10 flex flex-1 flex-col px-5 pb-0 pt-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-bold text-ink-900 leading-snug">Dr. {d.name}</h3>
            {/* Specialty badge with icon */}
            <span className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${theme.badge}`}>
              <SpecIcon size={11} />
              {d.specialization}
            </span>
          </div>
          <div className="shrink-0 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-center ring-1 ring-emerald-100">
            <div className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wide">Fee</div>
            <div className="text-sm font-bold text-emerald-700">Rs {d.fee}</div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-sm text-ink-500">
          <Phone size={13} className="shrink-0 text-ink-400" />
          <span>{d.phone || '—'}</span>
        </div>

        {d.availability?.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1 pb-1">
            {d.availability.map((day) => (
              <span key={day} className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-500">
                {day}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action footer */}
      <div className="mt-4 flex divide-x divide-ink-100 border-t border-ink-100">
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
