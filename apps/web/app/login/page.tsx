'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { loginSchema } from '@talentia/shared';
import { api, setToken } from '@/lib/api';
import { validateForm, type FieldErrors } from '@/lib/validate';
import { AuthHero } from '@/components/brand/auth-hero';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = validateForm(loginSchema, { email, password });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.login(parsed.data);
      setToken(res.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-2">
      <AuthHero />

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm animate-fade-in">
          <h2 className="text-[24px] font-bold tracking-tight text-ink">Iniciar sesión</h2>
          <p className="mt-1 text-sm text-ink-muted">Accede al panel de tu empresa.</p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="lbl">
                Correo
              </label>
              <input
                id="email"
                type="email"
                className="fld"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@empresa.com"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="lbl">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                className="fld"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.password}</p>
              )}
            </div>
            {error && (
              <p className="rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger-deep">{error}</p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            ¿No tienes cuenta?{' '}
            <Link href="/register" className="font-medium text-brand hover:underline">
              Registra tu empresa
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
