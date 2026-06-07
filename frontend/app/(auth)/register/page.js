'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import InputField from '@/components/InputField';
import Button from '@/components/Button';
import AuthBrandPanel from '@/components/AuthBrandPanel';
import Logo from '@/components/Logo';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      toast.error(err.displayMessage || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <AuthBrandPanel />

      <div className="flex items-center justify-center bg-ink-50 px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <Link href="/" className="mb-8 flex justify-center lg:hidden">
            <Logo />
          </Link>

          <div className="surface p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-ink-900">Create your account</h1>
              <p className="mt-1 text-sm text-ink-500">Join HealthLink as a patient or doctor</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Full name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Jane Doe"
            required
          />
          <InputField
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
          <InputField
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="At least 6 characters"
            required
          />
          <InputField
            label="Register as"
            name="role"
            value={form.role}
            onChange={handleChange}
            options={[
              { value: 'patient', label: 'Patient' },
              { value: 'doctor', label: 'Doctor' },
            ]}
            required
          />
              <Button type="submit" loading={loading} className="w-full">
                Create account
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-500">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-brand-700 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
