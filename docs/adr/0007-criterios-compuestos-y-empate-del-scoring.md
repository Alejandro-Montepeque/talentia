# ADR 0007 — Empate del scoring por índice y criterios compuestos

- **Estado:** aceptada
- **Fecha:** 2026-12-15
- **Afecta:** hito 5 (ranking explicable). Integración con `talentia-ai` (`app/agents/scorer.py`).

## Contexto

El scoring con modelo (Gemini) juzga **cada criterio** de la rúbrica (`cumple | parcial | no`
+ evidencia) y una capa determinista agrega esos juicios a un número 1-100 con los pesos de la
rúbrica. El backend persiste el desglose tal cual lo devuelve la IA (la IA no escribe en la base;
ver `CLAUDE.md` y regla #7).

Aparecieron dos problemas en uso real:

1. **Empate por nombre exacto.** Los juicios del modelo se mapeaban a la rúbrica comparando el
   nombre del criterio como texto exacto (en minúsculas). Con etiquetas reales —
   `"Node.js + TypeScript (3+ años)"`, `"Inglés técnico"`, `"PostgreSQL y diseño de datos"`
   (acentos, `ñ`, paréntesis)— el modelo reformula o pierde acentos, **ninguna empataba**, y
   **todo** el desglose colapsaba a `no`: 0/N y score 1, **contradiciendo el propio resumen** del
   modelo (que sí reconocía la experiencia). El síntoma: un CV correcto marcado como que no cumple.

2. **Criterios compuestos.** Un criterio como `"Node.js (3+ años)"` mezcla una **habilidad** con un
   **umbral** (años / nivel / "en producción") en el mismo texto libre. El juicio binario tendía a
   `no` cuando la habilidad estaba presente pero el umbral no era confirmable, bajando el score y
   generando una contradicción con el resumen.

## Decisión

1. **Empatar por índice, con respaldo por nombre normalizado.** Los criterios se numeran `[N]` al
   mandarlos al modelo; cada juicio devuelve su `index` y se empata por ese número (robusto a que
   el modelo reformule el nombre). Si falta el índice, se cae a un empate por **nombre normalizado**
   (sin acentos, minúsculas, espacios colapsados). Solo un criterio sin ningún juicio empatado
   queda en `no`.

2. **Criterios compuestos → `parcial`.** El prompt del scorer instruye: si un criterio combina
   habilidad + umbral y la habilidad aparece claramente pero el umbral no se puede confirmar,
   devolver `parcial` (crédito 0.5) con la evidencia de la habilidad, reservando `no` para cuando
   la habilidad en sí no está en el CV.

## Consecuencias

- **A favor:** el desglose deja de colapsar por acentos/formato; el score refleja la evidencia;
  menos contradicciones entre el resumen y los criterios.
- **En contra / límites:** el prompt depende del comportamiento del modelo y los tests lo mockean,
  así que los cambios de prompt se validan con CVs reales, no en unit tests. El empate por índice
  confía en que el modelo eche de vuelta el `[N]`; el respaldo por nombre cubre cuando no lo hace.

## Pendiente (no entra aquí)

Mover el umbral de años fuera del texto del criterio hacia el campo estructurado `rubric.min_years`
(ya existe en el contrato) cuando se retoque el flujo de creación de plazas (módulo `rubrics`): así
el umbral deja de depender de que el modelo lo parsee del nombre. No es retroactivo para rúbricas ya
escritas con "(3+ años)" en el texto, por eso el manejo de criterios compuestos del scorer se
mantiene aunque se haga esto.
