# ADR 0008 — Duplicados Capa 1 por reglas, dueño de capa y decisión humana

- **Estado:** aceptada
- **Fecha:** 2026-12-17
- **Afecta:** hito 6 (duplicados Capa 1 + comparador). Módulos `duplicates`, `scoring`, `applications`.

## Contexto

El MVP debe marcar posibles CVs duplicados **dentro del tenant** y dejar que el head hunter decida
con un comparador de 2 CVs (ver `CLAUDE.md`, alcance del MVP). La **Capa 1 (reglas)** entra al MVP;
la **Capa 2 (IA)** es fase 2. La tabla `duplicate_flags` ya existía (hito 4) y el `scoring` la
escribía a partir de lo que devuelve `talentia-ai`, borrando **todas** las marcas de una postulación
en cada re-análisis. Si la detección por reglas también escribe ahí, un re-score las borraría.

## Decisión

1. **Módulo `duplicates` propio**, con la plantilla estándar (`service` + `repository` +
   `controller` + `listener`), que habla con `applications` y `vacancies` por sus services (regla #3),
   nunca leyendo sus tablas. Las reglas viven en `duplicate-rules.ts` como **funciones puras**
   (sin framework ni DB), que son las que se testean.

2. **Detección por evento, igual que el scoring.** `duplicates` escucha `application.received` y
   compara la postulación nueva contra las demás de **su misma plaza**. La marca cuelga de la
   postulación **más nueva** y apunta a la previa (`matchedApplicationId`). Es **idempotente**:
   re-detectar reemplaza las marcas RULES pendientes de esa postulación (llave única por
   `applicationId + matchedApplicationId + layer`).

3. **Reglas y confianza (Capa 1).** Señales deterministas sobre la identidad declarada: correo igual
   (1.0), teléfono igual —últimos 8 dígitos, ignora `+503` y separadores— (0.9), nombre igual
   —sin acentos/ñ ni puntuación— (0.6). La confianza es la señal más fuerte; con dos o más señales
   sube 0.1 (tope 1). La evidencia lista las señales que coincidieron.

4. **Dueño por capa.** `duplicates` es dueño exclusivo de la capa **RULES**; `scoring`, de la capa
   **AI**. Por eso el re-score ahora borra solo `layer = AI` (antes borraba todas) y lo que devuelve
   la IA se persiste siempre como AI. Así las dos capas conviven sin pisarse.

5. **La persona decide (comparador).** El comparador (`GET /duplicates`, `GET /duplicates/compare`)
   muestra los 2 CVs lado a lado; `POST /duplicates/:flagId/resolve` registra la decisión:
   `CONFIRMED` (misma persona) o `DISMISSED` (son distintas). Al confirmar, la persona puede
   **descartar una** de las dos postulaciones (`rejectApplicationId` → estado `REJECTED` vía
   `applications.decide`); **cuál se descarta lo elige la persona, nunca la regla**, y nada se borra.
   Una marca resuelta no se reabre si el par vuelve a salir en una re-detección.

6. **Columnas aditivas (regla #5):** `duplicate_flags.resolution` (enum `DuplicateResolution`,
   nullable = pendiente) y `resolvedAt`. El conteo de duplicados del ranking pasa a contar solo las
   marcas **pendientes** (`resolution = null`): lo ya resuelto deja de aparecer como duplicado.

## Consecuencias

- **A favor:** detección predecible y explicable; capas desacopladas que no se sobreescriben;
  re-análisis seguro; la decisión queda registrada y auditable sin perder ningún CV.
- **En contra / límites:** las reglas son por identidad declarada —un candidato que cambia correo y
  teléfono y escribe el nombre distinto no se detecta en Capa 1 (es justo lo que resolverá la Capa 2
  con IA/embeddings en fase 2)—. No se guarda **quién** resolvió (solo cuándo): el autor de la
  decisión queda para fase 2 si se necesita auditoría por usuario.

## Pendiente (no entra aquí)

Capa 2 (IA) con `cv_embeddings` + `/duplicates/check` de `talentia-ai` para duplicados semánticos;
registrar `resolvedById`; y, si hiciera falta, fusionar historial al confirmar (hoy confirmar solo
descarta, no fusiona).
