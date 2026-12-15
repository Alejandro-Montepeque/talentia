'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, clearToken, getToken, type SessionClaims } from '@/lib/api';
import { Sidebar } from '@/components/brand/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<SessionClaims | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    api
      .me()
      .then((s) => {
        setSession(s);
        setReady(true);
      })
      .catch(() => {
        clearToken();
        router.replace('/login');
      });
  }, [router]);

  function logout() {
    clearToken();
    router.replace('/login');
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-muted">Cargando…</div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar email={session?.email} role={session?.role} onLogout={logout} />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl animate-fade-in px-6 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
