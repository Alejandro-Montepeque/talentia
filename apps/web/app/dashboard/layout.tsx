'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, clearToken, getToken } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { QueryProvider } from '@/components/query-provider';
import { Sidebar } from '@/components/brand/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // El provider envuelve TODO el área autenticada: la caché se comparte entre pantallas.
  return (
    <QueryProvider>
      <DashboardShell>{children}</DashboardShell>
    </QueryProvider>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  // El token solo existe en el cliente: se lee tras montar para no romper la hidratación.
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  useEffect(() => {
    setHasToken(!!getToken());
  }, []);

  useEffect(() => {
    if (hasToken === false) router.replace('/login');
  }, [hasToken, router]);

  const {
    data: session,
    isError,
  } = useQuery({
    queryKey: qk.session,
    queryFn: api.me,
    enabled: hasToken === true,
    retry: false,
    staleTime: Infinity, // la sesión no cambia mientras dure el token
  });

  useEffect(() => {
    if (isError) {
      clearToken();
      router.replace('/login');
    }
  }, [isError, router]);

  function logout() {
    clearToken();
    queryClient.clear(); // tira la caché del usuario anterior
    router.replace('/login');
  }

  if (hasToken === false) return null;
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-muted">Cargando…</div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar email={session.email} role={session.role} onLogout={logout} />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl animate-fade-in px-6 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
