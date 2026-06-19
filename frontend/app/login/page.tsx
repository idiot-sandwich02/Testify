'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import Modal from '@/components/Modal';
import api from '@/lib/api';
import { formatApiError } from '@/lib/errors';
import { saveTokens } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login/', {
        username: username.trim(),
        password,
      });
      saveTokens(response.data.access, response.data.refresh);
      router.push('/dashboard');
    } catch (err: any) {
      setError(formatApiError(err, 'Invalid username or password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="app-card w-full max-w-md rounded-xl p-6">
        <h1 className="text-2xl font-bold">Login to Testify</h1>
        <p className="app-muted mt-1 text-sm">Enter your account details to continue.</p>

        <label className="mt-5 block">
          <span className="app-label">Username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="app-input" autoComplete="username" />
        </label>
        <label className="mt-4 block">
          <span className="app-label">Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="app-input" autoComplete="current-password" />
        </label>
        <button className="app-button mt-6 w-full" type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p className="app-muted mt-4 text-center text-sm">
          No account? <Link href="/register" className="font-medium text-white underline">Register</Link>
        </p>
      </form>

      <Modal open={Boolean(error)} title="Login failed" message={error} type="error" onClose={() => setError('')} />
    </main>
  );
}
