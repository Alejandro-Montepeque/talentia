'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Check, X } from './icons';

/** Barra de decisión humana. La IA no borra nada — la persona decide. */
export function BarraDecision({
  siLabel = 'Aprobar',
  noLabel = 'Descartar',
  nota = 'La IA ordena y explica; la decisión es tuya.',
}: {
  siLabel?: string;
  noLabel?: string;
  nota?: string;
}) {
  const [val, setVal] = useState<'si' | 'no' | null>(null);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-ink-faint">{nota}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setVal(val === 'no' ? null : 'no')}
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
          onClick={() => setVal(val === 'si' ? null : 'si')}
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
