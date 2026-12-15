'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { api, setToken } from '@/lib/api';
import { AuthHero } from '@/components/brand/auth-hero';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ companyName: '', adminName: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.registerCompany(form);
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

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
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
                required
              />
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
                required
              />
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
                required
              />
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
                minLength={8}
                required
              />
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
