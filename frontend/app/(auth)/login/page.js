'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import InputField from '@/components/InputField';
import Button from '@/components/Button';
import AuthBrandPanel from '@/components/AuthBrandPanel';
import Logo from '@/components/Logo';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      toast.error(err.displayMessage || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Branded panel */}
      <AuthBrandPanel />

      {/* Form side */}
      <div className="flex items-center justify-center bg-ink-50 px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <Link href="/" className="mb-8 flex justify-center lg:hidden">
            <Logo />
          </Link>

          <div className="surface p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-ink-900">Welcome back</h1>
              <p className="mt-1 text-sm text-ink-500">Sign in to your HealthLink account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="••••••••"
                required
              />
              <Button type="submit" loading={loading} className="w-full">
                Sign in
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-500">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-semibold text-brand-700 hover:underline">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
