import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-mesh px-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-card">
        🩺
      </div>
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink-900">404</h1>
      <p className="mt-2 text-lg font-semibold text-ink-700">Page not found</p>
      <p className="mt-1 text-ink-500">The page you&rsquo;re looking for doesn&rsquo;t exist.</p>
      <Link
        href="/"
        className="mt-7 rounded-xl bg-brand-gradient px-6 py-3 font-semibold text-white shadow-lift transition hover:brightness-105"
      >
        Back to home
      </Link>
    </main>
  );
}
