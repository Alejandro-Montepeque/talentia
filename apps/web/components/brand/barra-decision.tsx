'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Check, X } from './icons';

/** Barra de decisión humana. La IA no borra nada — la persona decide. */
export function BarraDecision({
  siLabel = 'Aprobar',
  noLabel = 'Descartar',
  nota = 'La IA ordena y explica; la decisión es tuya.',
  estado,
  onDecidir,
}: {
  siLabel?: string;
  noLabel?: string;
  nota?: string;
  /** Si se pasa, la barra es controlada por el estado real de la postulación. */
  estado?: 'NEW' | 'APPROVED' | 'REJECTED';
  /** Si se pasa, al decidir se persiste (p. ej. contra la API) en vez de solo marcar visualmente. */
  onDecidir?: (decision: 'APPROVED' | 'REJECTED') => void;
}) {
  const [valLocal, setValLocal] = useState<'si' | 'no' | null>(null);
  const val = estado ? (estado === 'APPROVED' ? 'si' : estado === 'REJECTED' ? 'no' : null) : valLocal;

  const decidir = (d: 'si' | 'no') => {
    if (onDecidir) onDecidir(d === 'si' ? 'APPROVED' : 'REJECTED');
    else setValLocal(val === d ? null : d);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-ink-faint">{nota}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => decidir('no')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-medium transition',
            val === 'no'
              ? 'border-danger bg-danger text-white'
              : 'border-border bg-surface text-ink-soft hover:border-danger/50 hover:text-danger-deep',
          )}
        >
          <X className="h-4 w-4" />
          {noLabel}
        </button>
        <button
          type="button"
          onClick={() => decidir('si')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-medium transition',
            val === 'si'
              ? 'border-success bg-success text-white'
              : 'border-border bg-surface text-ink-soft hover:border-success/50 hover:text-success-deep',
          )}
        >
          <Check className="h-4 w-4" />
          {siLabel}
        </button>
      </div>
    </div>
  );
}
