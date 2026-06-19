'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import Modal from '@/components/Modal';
import api from '@/lib/api';
import { formatApiError } from '@/lib/errors';
import { saveTokens } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/register/', {
        username: username.trim(),
        email: email.trim(),
        password,
      });

      if (response.data?.access && response.data?.refresh) {
        saveTokens(response.data.access, response.data.refresh);
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    } catch (err: any) {
      setError(formatApiError(err, 'Registration failed. Please check the entered username and password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="app-card w-full max-w-md rounded-xl p-6">
        <h1 className="text-2xl font-bold">Create account</h1>
        <p className="app-muted mt-1 text-sm">Register to save and export your generated test cases.</p>

        <label className="mt-5 block">
          <span className="app-label">Username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="app-input" autoComplete="username" />
        </label>
        <label className="mt-4 block">
          <span className="app-label">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="app-input" autoComplete="email" />
        </label>
        <label className="mt-4 block">
          <span className="app-label">Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="app-input" autoComplete="new-password" />
          <span className="app-muted mt-2 block text-xs">Minimum 8 characters.</span>
        </label>
        <button className="app-button mt-6 w-full" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
        <p className="app-muted mt-4 text-center text-sm">
          Already registered? <Link href="/login" className="font-medium text-white underline">Login</Link>
        </p>
      </form>

      <Modal open={Boolean(error)} title="Registration failed" message={error} type="error" onClose={() => setError('')} />
    </main>
  );
}
