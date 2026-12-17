'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Provee el QueryClient de TanStack Query al dashboard. Se crea UNA vez por montaje (useState) para
 * que la caché sobreviva a los re-render y se comparta entre pantallas. Valores por defecto:
 * - staleTime 30s: dentro de esa ventana, volver a una pantalla pinta desde caché sin re-pedir.
 * - 1 reintento: cubre un fallo de red puntual sin insistir en errores reales (404/403).
 * - sin refetch al enfocar la ventana: evita recargas sorpresa al cambiar de pestaña.
 */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
