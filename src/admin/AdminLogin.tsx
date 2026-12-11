import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { adminLogin, backendMode } from '@/services/api';
import { site } from '@/config/site';

export default function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    const result = await adminLogin(email, password).catch(() => ({ ok: false as const, message: 'We couldn’t sign you in just now. Please try again.' }));
    setPending(false);
    if (result.ok) onSuccess();
    else setError(result.message);
  };

  return (
    <div className="flex min-h-[calc(100vh-32px)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center">
          <Logo />
          <h1 className="mt-8 text-3xl">Admin sign in</h1>
        </div>
        <form onSubmit={submit} className="mt-8 space-y-5 rounded bg-white p-8 shadow-card" noValidate>
          <div>
            <label htmlFor="admin-email" className="field-label">
              Email
            </label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input" />
          </div>
          <div>
            <label htmlFor="admin-password" className="field-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
            />
          </div>
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          <button type="submit" disabled={pending} className="btn btn-primary w-full">
            {pending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />} Sign in
          </button>
          {backendMode === 'demo' && (
            <div className="rounded-sm bg-sand-100 p-4 text-xs text-ink-muted">
              <p className="font-semibold text-ocean-900">Demo credentials</p>
              <p className="mt-1">
                Email: <code>{site.demoAdmin.email}</code>
                <br />
                Password: <code>{site.demoAdmin.password}</code>
              </p>
            </div>
          )}
        </form>
        <p className="mt-6 text-center text-sm">
          <Link to="/" className="text-ocean-700 underline underline-offset-4">
            ← Back to the website
          </Link>
        </p>
      </div>
    </div>
  );
}
