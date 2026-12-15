'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { registerCompanySchema } from '@talentia/shared';
import { api, setToken } from '@/lib/api';
import { validateForm, type FieldErrors } from '@/lib/validate';
import { AuthHero } from '@/components/brand/auth-hero';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ companyName: '', adminName: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = validateForm(registerCompanySchema, form);
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.registerCompany(parsed.data);
      setToken(res.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-2">
      <AuthHero
        titulo={
          <>
            Tu empresa,
            <br />
            lista en minutos.
          </>
        }
        subtitulo="Crea el espacio de tu empresa y tu usuario Admin RH. Tus datos quedan aislados: nunca se cruzan con otras empresas."
      />

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm animate-fade-in">
          <h2 className="text-[24px] font-bold tracking-tight text-ink">Registra tu empresa</h2>
          <p className="mt-1 text-sm text-ink-muted">Serás el primer usuario Admin RH.</p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label htmlFor="companyName" className="lbl">
                Empresa
              </label>
              <input
                id="companyName"
                className="fld"
                value={form.companyName}
                onChange={(e) => set('companyName', e.target.value)}
                placeholder="Acme S.A."
              />
              {fieldErrors.companyName && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.companyName}</p>
              )}
            </div>
            <div>
              <label htmlFor="adminName" className="lbl">
                Tu nombre
              </label>
              <input
                id="adminName"
                className="fld"
                value={form.adminName}
                onChange={(e) => set('adminName', e.target.value)}
                placeholder="Nombre y apellido"
              />
              {fieldErrors.adminName && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.adminName}</p>
              )}
            </div>
            <div>
              <label htmlFor="email" className="lbl">
                Correo
              </label>
              <input
                id="email"
                type="email"
                className="fld"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="tu@empresa.com"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-danger-deep">{fieldErrors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="lbl">
                Contraseña (mín. 8)
              </label>
              <input
                id="password"
                type="password"
                className="fld"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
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
              {loading ? 'Creando…' : 'Crear empresa'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-medium text-brand hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
