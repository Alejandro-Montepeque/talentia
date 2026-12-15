# Inventario de pantallas (MVP)

Mapea cada mockup del canvas a lo que hay que maquetar en `apps/web`. Ver el sistema de diseño en
[`README.md`](README.md) y el modelo de datos en [`../contexto.md`](../contexto.md) (§12.1).

- **Canvas de diseño:** <https://claude.ai/artifact/KmJJYhdwfDBCBxyZaoKXGo>

Layouts: las pantallas **internas** usan el shell compartido (sidebar oscuro + contenido); las de
**acceso** y la **pública** usan layout propio sin sidebar.

| # | Pantalla | Archivo (canvas) | Layout | Propósito |
| --- | --- | --- | --- | --- |
| 1 | **Plazas** | `Main.dc.html` | interno | Lista de plazas con su estado y señales de la IA. Entrada principal del head hunter. |
| 2 | **Procesos** | `Procesos.dc.html` | interno | Procesos por tipo de puesto (Desarrollo, Planta…). Regla visible: sin proceso no hay plaza. |
| 3 | **Definir proceso** | `DefinirProceso.dc.html` | interno | Crear/editar un proceso: nombre, descripción en lenguaje natural → la IA propone las **etapas**. Sin rúbrica. |
| 4 | **Crear plaza + rúbrica** | `CrearPlaza.dc.html` | interno | Alta de plaza **dentro de un proceso**; datos + **rúbrica propia** (obligatorias/deseables) propuesta por IA; preview del link público. |
| 5 | **Candidatos · Detalle** | `Ranking.dc.html` | interno | Ranking con score explicable: desglose por criterio, evidencia, justificación, ver/descargar CV, aprobar/descartar. |
| 6 | **Comparador de duplicados** | `Duplicados.dc.html` | interno | Dos CVs lado a lado, coincidencias resaltadas, veredicto de la IA con % y decisión humana (misma persona / distintas). |
| 7 | **Página pública · Postulación** | `Postular.dc.html` | público | Lo que ve el candidato por el link: contexto de la plaza + datos (nombre, correo, teléfono, expectativa salarial USD) + subir CV (PDF). Sin cuenta. |
| 8 | **Iniciar sesión** | `Login.dc.html` | acceso | Login con panel de marca ("La IA explica. Tú decides." + las 3 voces). |
| 9 | **Registro de empresa** | `Registro.dc.html` | acceso | Alta de empresa (tenant) + primer usuario Admin RH. |

## Flujo entre pantallas

```
Registro → (crea empresa + Admin RH)
Login → Plazas
Admin RH:  Procesos → Definir proceso  (describe → IA propone etapas)
Head hunter:  Procesos → Crear plaza (dentro del proceso) → genera link público
Candidato:  Página pública (sube CV)
Head hunter:  Candidatos/Ranking (score explicable) → aprobar/descartar
             Comparador de duplicados cuando la IA marca uno
```

## Estado: maquetado en `apps/web`

Las 9 pantallas ya están implementadas como **diseño estático** (datos de ejemplo en
`apps/web/lib/mock.ts`), listas para conectarse a datos reales en cada hito. Rutas:

| Pantalla | Ruta en `apps/web` |
| --- | --- |
| Intro (redirige a login a los pocos segundos) | `/` |
| Iniciar sesión | `/login` |
| Registro de empresa | `/register` |
| Plazas | `/dashboard/plazas` |
| Procesos | `/dashboard/procesos` |
| Definir proceso | `/dashboard/procesos/definir` |
| Crear plaza + rúbrica | `/dashboard/plazas/crear` |
| Candidatos · Ranking/detalle | `/dashboard/candidatos` |
| Comparador de duplicados | `/dashboard/duplicados` |
| Equipo | `/dashboard/equipo` |
| Página pública · Postulación | `/postular` |

El sistema de diseño vive en `tailwind.config.ts` + `app/globals.css`; los componentes de firma
en `components/brand/` (sidebar, chip-ia, nota-ia, score-ring, criterio-barra, etapa-fila,
barra-decision, pill, avatar, panel, auth-hero).

## Notas para maquetar

- Reutilizar el **shell interno** (sidebar + contenido) para las pantallas 1–6; el ítem activo del
  menú cambia por pantalla. Menú: Plazas · Procesos · Candidatos · Duplicados · Equipo.
- Las pantallas 3 y 4 comparten el patrón "pasos numerados" y las notas de voz IA.
- La rúbrica (pantalla 4) y las etapas (pantalla 3) son listas editables; en el MVP pueden
  empezar como formularios simples y crecer después.
- Login/Registro ya existen como páginas reales del hito 1; estos mockups les dan el lenguaje
  visual definitivo para el rediseño.
