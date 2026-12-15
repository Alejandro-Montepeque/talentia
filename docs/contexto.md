# Plataforma de Reclutamiento con IA — Documento de Contexto

> Contexto completo y **concretado** de la idea, para retomarla, compartirla o alimentarla a otra herramienta.
> Moneda de referencia: **USD** (El Salvador está dolarizado).
> Última actualización: 2026-12-15

---

## 1. La idea en una frase

Un **SaaS de reclutamiento para equipos internos de RH** (empresas medianas/grandes), con roles y datos aislados por empresa. El **jefe de RH** configura plantillas de flujo por tipo de puesto; el **head hunter** da de alta una plaza, abre un link público de carga de CVs, y varios agentes de IA **marcan duplicados** y **puntúan cada CV con explicación** — dejando **siempre la decisión final en el head hunter**. La promesa: **filtrar rápido, con un score que se puede justificar.**

---

## 2. Decisiones ya concretadas

Lo que define la idea (no es "hace de todo": es concreto y defendible).

| Tema | Decisión |
| --- | --- |
| **Para quién (comprador primario)** | Equipo interno de RH de empresa mediana/grande |
| **Promesa principal (el "wow")** | Velocidad de filtrado + score explicable |
| **Modelo** | SaaS multiempresa (multi-tenant), datos aislados por empresa |
| **Usuarios y roles** | Jefe de RH, head hunter, entrevistador, solo-lectura |
| **Flujos de proceso** | Plantillas por tipo de puesto; el head hunter elige una al crear la vacante |
| **Rúbrica** | El head hunter marca explícitamente skills **obligatorias vs. deseables** (no se asume nada) |
| **Recepción de CVs** | Link / página de carga por plaza (CV + datos mínimos), no correo temporal |
| **Apertura del link** | El head hunter lo **abre y cierra** manualmente |
| **Duplicados** | La IA **marca** "posible duplicado" + evidencia; **no borra**. El head hunter decide |
| **Entrevistas** | El **candidato elige su horario** según la disponibilidad del head hunter (autoagenda) |
| **Modelo de scoring** | Enrutamiento: `flash-lite` extracción · `gemini-4-hydrogen` scoring (planes bajos) · `neon`/`carbon` (Enterprise) |
| **Stack** | Frontend Next.js · Backend Node + TypeScript · Servicio de IA Python (FastAPI + ADK) · PostgreSQL + pgvector · Google Cloud |
| **Arquitectura** | Monolito modular (SaaS) + servicio de IA aparte · 2 repos (monorepo TS + Python) · integración por OpenAPI (ver §8.4) |
| **Mantenimiento** | Autoservicio seguro + servicios administrados (ver §9) |

---

## 3. Principios rectores (no negociables)

1. **La IA ordena y explica; la persona decide.**
   Ningún agente descarta, agenda ni envía nada por su cuenta: todo queda como recomendación que el head hunter aprueba o rechaza. Protege la calidad de las contrataciones y reduce el riesgo legal y de sesgo.

2. **Automatiza la ejecución, no la decisión.**
   La persona decide *qué* y *a quién*; el sistema hace automático todo lo tedioso de *concretarlo* (crear el evento de calendario, generar el link de reunión, enviar la invitación cuando el head hunter valida). Nada pasa a espaldas de nadie.

3. **Autoservicio seguro.**
   Todo lo que el usuario puede tocar es **configuración (dato con barandales)**. Todo lo que puede romper el sistema es **código/infraestructura (bloqueado y administrado)**. El usuario no puede romper nada porque solo edita datos validados.

---

## 4. Para quién es

- **Comprador primario:** departamento interno de RH de empresa mediana/grande, con procesos de contratación formales y volumen recurrente.
- **Roles dentro de cada empresa cliente:**
  - **Jefe de RH / encargado:** configura las plantillas de flujo, gestiona usuarios y supervisa. Es el *owner* de facturación.
  - **Head hunter:** da de alta plazas, abre/cierra links, revisa el ranking y **decide** candidatos.
  - **Entrevistador:** participa en la etapa de entrevista (su calendario alimenta la autoagenda).
  - **Solo-lectura:** consulta, sin editar.

> Nota de estrategia: este comprador suele **ya tener un ATS o un proceso formal**, así que la venta es más lenta y pesada que a una agencia. Es una decisión tomada a propósito; conviene tenerla presente al validar y al vender.

---

## 5. El problema que resuelve

El filtrado inicial de candidatos es el cuello de botella de la contratación:

- **Volumen inmanejable:** una vacante puede recibir 100–300 CVs; revisarlos a mano toma días.
- **Inconsistencia:** cada reclutador aplica criterios distintos y cambia según el cansancio.
- **Candidatos buenos que se pierden** por formato distinto o por llegar tarde a la pila.
- **Respuesta lenta:** los mejores aceptan otra oferta antes de ser revisados.
- **Falta de trazabilidad:** difícil justificar por qué se avanzó o descartó a alguien.
- **Trabajo repetitivo de bajo valor** en vez de entrevistas y cierres.

---

## 6. Cómo funciona

### 6.1 Configuración (una vez, la hace el jefe de RH)

1. El jefe de RH le explica a una IA, en lenguaje natural, cómo es el procedimiento de contratación de la empresa.
2. La IA lo convierte en **plantillas de flujo (steps)** y las guarda como **dato** en el sistema (una por tipo de puesto: p. ej. "Técnico", "Gerencial", "Operativo").
3. Las plantillas quedan disponibles para que los head hunters creen plazas dentro de ellas.

> **Proceso → Plaza (modelo del producto).** El proceso es el **flujo / etapas por tipo de puesto** (p. ej. "Desarrollo"), **no** una rúbrica. Un mismo proceso agrupa varios puestos (Backend, Frontend, DevOps); por eso la **rúbrica se define en cada plaza**, no en el proceso. **Toda plaza se crea dentro de un proceso:** sin un proceso de "Desarrollo" no se puede crear la plaza "Desarrollador Backend". Ver [ADR 0003](adr/0003-modelo-proceso-plaza.md).

### 6.2 Operación (día a día, la hace el head hunter)

1. El head hunter **da de alta una plaza dentro de un proceso existente** (ej. "Desarrollador Backend" dentro del proceso "Desarrollo"); sin proceso no puede crearla. Llena un **formulario**: título, descripción, años de experiencia, liderazgo, y las **skills obligatorias vs. deseables** — la **rúbrica vive en la plaza** (Backend y DevOps piden distinto aunque compartan proceso).
2. La IA **procesa y entiende** la plaza, convirtiéndola en una **rúbrica** (propone criterios desde la descripción; el head hunter ajusta).
3. La plaza **hereda el flujo de etapas del proceso** (definido por el Admin RH) y puede ajustarlo para esa plaza.
4. El sistema **genera un link público** de carga; el head hunter lo **abre** cuando quiere empezar a recibir CVs.
5. El candidato entra por el link, **sube su CV y llena datos mínimos** (nombre, correo, teléfono). El backend lo guarda en el storage y registra la aplicación.
6. Un evento dispara el **servicio de IA**, que:
   - **Lee el CV, extrae datos y los compara contra la rúbrica.**
   - **Marca posibles duplicados** contra los CVs ya recibidos **de esa empresa** (nunca cruzando empresas).
   - Devuelve el **score (1–100), el desglose por criterio, banderas y justificación** (el backend lo persiste).
7. El head hunter **ve el ranking** y **decide** cuál avanza y cuál no. Controla cuándo cerrar el link.
8. Al **aprobar** a un candidato, el sistema **ejecuta la plantilla de flujo**: avanza a la siguiente etapa (entrevista, prueba técnica, etc.).

### 6.3 Etapa de entrevista (autoagenda)

Cuando el flujo llega a una entrevista (virtual o presencial):

1. El head hunter avanza al candidato al paso "entrevista" (**decisión humana**).
2. El sistema toma el relevo automáticamente:
   - Mira la **disponibilidad del head hunter** (calendario conectado) y le ofrece al candidato los horarios libres.
   - El **candidato elige su horario** desde un link de autoagenda.
   - Al confirmarse, el sistema **crea el evento en el calendario**, invita a las partes y:
     - si es **virtual** → genera el link de la reunión (Meet/Zoom/Teams);
     - si es **presencial** → incluye la dirección/sala.

### 6.4 Ejemplo de salida del score (transparente, no caja negra)

```
Candidato A — 82/100
- PHP: ✅ cumple
- C#: ✅ cumple
- JavaScript: ❌ no mencionado
- Experiencia: ✅ 4 años
Justificación: perfil sólido en backend; no se detecta JS pero cumple lo obligatorio.
```

> Los criterios **obligatorios no descartan en automático**: marcan una bandera y el head hunter decide (alguien puede tener la skill sin escribirla literal en el CV).

---

## 7. Los agentes de IA

| Agente | Trabajo | Nota |
| --- | --- | --- |
| **Constructor de flujos** | Ayuda al jefe de RH a armar las plantillas de proceso | Propone, RH aprueba/edita; elimina la fricción de configuración |
| **Scoring** | Evalúa el ajuste de cada candidato contra la rúbrica | Score 1–100 + justificación desglosada |
| **Detección de duplicados** | Señala si dos CVs podrían ser la misma persona | **Bandera + evidencia, no bloqueo**; corre solo dentro de la empresa |

### 7.1 Agente de scoring
- Puntúa **contra la rúbrica que definió la empresa**, no contra su propio criterio.
- Resultado **desglosado y con justificación**.
- **No usa** nombre, foto, edad ni género en la evaluación (mitigación de sesgo).
- Matching **semántico** (entiende el contenido), no solo palabras clave.
- **Modelo:** `gemini-4-hydrogen` con thinking `medium` por default (potente y rentable); `neon`/`carbon` en planes de alta precisión. La extracción previa de datos usa `flash-lite` (tarea mecánica).
- **Precisión = modelo + rúbrica + evidencia + humano.** Se le pide **citar la evidencia del CV** por cada criterio (baja las alucinaciones) y una **justificación concisa** (en modelos con thinking, la salida es lo que más cuesta). El modelo da el techo de calidad; el head hunter es el seguro final.

### 7.2 Agente de detección de duplicados (resolución de identidad)
Problema: alguien puede aplicar dos veces con otro correo, otro teléfono y el nombre variado para colar un CV "maquillado". Dos capas:
- **Capa 1 — Reglas (barata):** correo, teléfono y nombre normalizado. Atrapa duplicados "flojos".
- **Capa 2 — IA de identidad:** nombre difuso + fonético, embeddings del contenido del CV, cruce de entidades (mismos empleadores/fechas/universidad/certificaciones), con veredicto explicado.
- **Salida:** bandera de "posible duplicado" con nivel de confianza y evidencia. **NUNCA borra** (hay falsos positivos). El head hunter decide.
- **Alcance:** siempre **dentro de la misma empresa** (por privacidad); nunca cruzando tenants.
- **Infraestructura:** sub-agente apoyado en un *vector store*. La Capa 2 (modelo) corre **solo cuando la Capa 1 marca algo**, para no gastar en todos los CVs.

---

## 8. Arquitectura y stack tecnológico

**Dos servicios separados que se hablan por HTTP:**
- el **SaaS** (frontend + backend) maneja todo el producto;
- el **servicio de IA** (repo aparte, API) analiza los CVs.

El servicio de IA **no escribe en la base del SaaS**: recibe lo que necesita por la API, **devuelve un JSON** y el backend lo persiste. Su único dato propio es el vector store. Así escala y evoluciona independiente (hasta se podría vender aparte).

```
Empresa (tenant) / Jefe de RH / Head hunter / Candidato
            │
        Frontend (Next.js / React)
            │
        Backend / API (Node · TypeScript)   ← aislamiento por tenant_id
         ┌──┼───────────────┐
         │  │               │  HTTP (JSON)
  Base de datos   Storage de CVs   Servicio de IA (Python · FastAPI + ADK)
  (PostgreSQL)    (Cloud Storage)  Gemini 4 · vector store propio
                        ▲────── lee el CV ──────┘
```

### 8.1 Stack por componente

**Frontend (web del SaaS)**

| Pieza | Tecnología |
| --- | --- |
| Framework | Next.js (React) |
| UI | Tailwind + shadcn/ui |
| Hosting | Vercel o Cloud Run |

**Backend / API (core del SaaS)**

| Pieza | Tecnología |
| --- | --- |
| Lenguaje | Node + TypeScript (p. ej. NestJS) |
| ORM | Prisma / Drizzle |
| Auth + roles | **Auth propio: NestJS + Passport + JWT + bcrypt** (ver ADR 0002; Auth0/OIDC para SSO enterprise en fase posterior) |
| Pagos | Stripe Billing (suscripción + excedente medido) |
| Correo | Resend / SendGrid (solo cuando RH valida) |
| Calendario | Google Calendar API + MS Graph |
| Cola | Pub/Sub o Cloud Tasks |

**Servicio de IA (repo aparte, API)**

| Pieza | Tecnología |
| --- | --- |
| Lenguaje | Python + FastAPI + Google ADK |
| Modelos | Gemini 4 (Vertex AI): `flash-lite` extracción · `hydrogen`/`neon` scoring |
| Embeddings | gemini-embedding-001 |
| Vector store | pgvector (su único dato propio) |
| Parsing de CV | pdfplumber / PyPDF (no Document AI) |
| Hosting | Cloud Run (escala independiente) |

**Datos e infraestructura (compartida)**

| Pieza | Tecnología |
| --- | --- |
| Base de datos | PostgreSQL (Cloud SQL), todo con `tenant_id` |
| Storage de CVs | Cloud Storage (GCS), aislado por empresa |
| Hosting | Cloud Run (contenedores), autoescala |
| IaC (opcional) | Terraform |
| Observabilidad | Cloud Logging / Monitoring |

> Dos lenguajes a propósito: el **backend en TypeScript** comparte tipos con el frontend; el **servicio de IA en Python** porque ADK es nativo ahí. Se comunican por HTTP, así que no necesitan compartir lenguaje. Para empezar: **una sola base Postgres con pgvector** (se separa después). Todo gira en Google Cloud por Gemini + ADK.

### 8.2 El servicio de IA en detalle

**Frontera:** el backend lo llama, le pasa el CV + rúbrica + `tenant_id`, y el servicio **devuelve JSON**; el backend persiste en `scores`, `score_breakdown` y `duplicate_flags`. El servicio solo es dueño del vector store.

**API que expone:**

| Método | Endpoint | Qué hace |
| --- | --- | --- |
| POST | `/v1/analyze` | Principal: CV + rúbrica + tenant → extracción + score + desglose + duplicados |
| POST | `/v1/extract` | Solo extraer datos del CV |
| POST | `/v1/score` | Solo puntuar contra una rúbrica |
| POST | `/v1/duplicates/check` | Solo revisar duplicados contra el vector store |
| GET | `/v1/health` | Estado del servicio |

**Ejemplo de respuesta de `/v1/analyze`:**

```json
{
  "application_id": "uuid",
  "score": 82,
  "model_used": "hydrogen",
  "justification": "Perfil sólido en backend; no se detecta JS pero cumple lo obligatorio.",
  "breakdown": [
    { "criterion": "PHP", "met": "cumple", "evidence": "4 años como dev PHP" },
    { "criterion": "JavaScript", "met": "no", "evidence": null }
  ],
  "duplicate_flags": [
    { "matched_application_id": "uuid", "confidence": 0.86, "evidence": "mismo historial y fechas" }
  ]
}
```

**Llamada asíncrona (recomendada):** el backend encola (Pub/Sub), un worker del servicio consume y responde por callback o `GET /v1/jobs/{id}`. Todo request lleva `tenant_id` y la búsqueda de duplicados se filtra por él (nunca cruza empresas). El modelo (`hydrogen`/`neon`) llega en el request según el plan: el servicio de IA no sabe de planes.

### 8.3 Puntos de arquitectura que vienen de las decisiones
- **Aislamiento por tenant desde el día 1:** cada empresa solo ve sus datos. Como los CVs son datos personales de terceros, esto es **legal**, no solo técnico. Barato ahora, carísimo después.
- **IA asíncrona, nunca punto único de fallo:** si el servicio de IA se cae, los CVs igual se guardan y se puntúan cuando vuelva.
- **Enrutamiento de modelos (model routing):** el agente de scoring vive detrás de una interfaz propia (prompt → score estructurado), con el **modelo como dato de configuración**. Así se usa el barato donde el error no cuesta (`flash-lite` extracción) y el potente donde sí (`gemini-4-hydrogen` scoring, thinking `medium`), y se puede subir a `neon`/`carbon` por plan **sin tocar código**.
- **Parsing barato del CV:** usar librería gratuita (pdfplumber/PyPDF) o lectura directa del modelo; **evitar OCR por página** (Document AI) salvo CVs escaneados — puede costar más que todo el scoring.

### 8.4 Arquitectura de proyecto (repos y estructura)

**Dos repos:** `talentia` (monorepo TypeScript) y `talentia-ai` (Python, aparte).

**`talentia` — monorepo (pnpm + Turborepo):**

```
talentia/
  apps/
    web/                    Next.js (App Router) — frontend
    api/                    NestJS — backend (monolito modular)
      src/
        modules/            un folder por dominio (ver patrón abajo)
        shared/
          tenant/           guard que filtra TODO por tenant_id
          database/         Prisma
          queue/            Pub/Sub
          config/
        main.ts
      prisma/schema.prisma
  packages/
    shared/                 tipos y DTOs compartidos front↔back
    ai-client/              cliente tipado, generado del OpenAPI de la IA
    config/                 tsconfig / eslint / prettier base
  docs/adr/                 1 archivo por decisión de arquitectura
  .github/workflows/ci.yml  tests + lint en cada PR
  turbo.json  pnpm-workspace.yaml
```

Módulos del backend: `auth` · `companies` (tenants) · `users` · `vacancies` · `rubrics` · `flows` · `applications` · `scoring` · `duplicates` · `interviews` · `billing` · `notifications`.

**Patrón de cada módulo (se repite igual en todos):**

```
modules/vacancies/
  vacancies.module.ts        wiring (NestJS)
  vacancies.controller.ts    HTTP — solo entrada/salida
  vacancies.service.ts       lógica de dominio (no toca framework ni DB directo)
  vacancies.repository.ts    acceso a datos (Prisma)
  dto/                       request/response
  vacancies.service.spec.ts  tests del dominio
```

**`talentia-ai` — Python (aparte):**

```
talentia-ai/
  app/
    main.py                  arranca FastAPI
    api/routes/              analyze · extract · score · duplicates · health
    pipeline/                orquesta: extract → embed → dedup → score
    agents/                  extractor (flash-lite) · scorer (hydrogen/neon) · duplicate_resolver
    schemas/                 Pydantic — el contrato (genera el OpenAPI)
    vectorstore/             pgvector
    core/                    config · model_router · gemini_client
    worker/                  consume la cola (async)
  tests/
  openapi.json               contrato publicado → genera el ai-client
  pyproject.toml
```

**Reglas no negociables (lo que lo mantiene sano a años):**
1. Dirección única por capa: `controller → service → repository`.
2. El dominio (`service`) no importa Prisma ni tipos HTTP directo — pasa por el `repository` (deja cambiar DB/framework sin tocar la lógica).
3. Los módulos se hablan por el `service` público del otro, **nunca** leyendo sus tablas (evita el "monolito espagueti").
4. Cada módulo trae sus tests; el CI corre toda la batería en cada PR.
5. Migraciones aditivas (agregar, no borrar/renombrar en uso).
6. Una decisión de arquitectura = un ADR en `docs/adr`.
7. Backend e IA se integran por el OpenAPI, no por acoplamiento directo.

**Agregar una función nueva** = un módulo nuevo (o extender uno) siguiendo la plantilla, con sus tests. Nada más se toca; si algo rompe, el CI y los tipos lo detectan antes de producción.

---

## 9. Autoservicio y bajo mantenimiento

El principio: **configurable = dato con barandales; crítico = bloqueado y administrado.**

| El usuario SÍ autogestiona (seguro) | Queda BLOQUEADO (crítico) |
| --- | --- |
| Crear/editar/cerrar plazas y formularios | Prompts y lógica de los agentes de IA |
| Armar plantillas de flujo (con ayuda de la IA) | Esquema de la base de datos |
| Definir rúbrica (obligatorias/deseables) | Aislamiento entre empresas (tenants) |
| Invitar usuarios y asignar roles | Integraciones (calendario, correo, pagos) |
| Editar textos de correos | Reglas de seguridad e infraestructura |
| Abrir/cerrar links | Qué modelo y cómo se calcula el score |

**Mecanismos que lo hacen libre de mantenimiento:**
- **Servicios administrados / serverless** (Cloud Run, Postgres y storage gestionados): autoescalan, no hay servidores que parchar → casi cero mantenimiento operativo.
- **Onboarding self-service:** cada empresa se da de alta y se configura sola (el agente constructor de flujos es justo eso). Es lo que **salva el margen** de un SaaS: implementar a mano mata la rentabilidad.
- **Barandales + validación:** el sistema valida antes de guardar (p. ej. no deja un flujo sin paso final, ni borrar una etapa con candidatos activos).
- **Cambios no destructivos (versionado):** editar una plantilla no afecta las plazas ya en curso; solo aplica a las nuevas.

---

## 10. Modelo de negocio y precios

**Moneda: USD.** Facturar en USD (ventaja para vender en toda LATAM; Bitcoin voluntario).

### 10.1 Modelo de facturación
**Suscripción SaaS recurrente por planes + excedente por uso de IA.** La suscripción es de la **empresa (tenant)**, no de un usuario: el jefe de RH es el *owner* de facturación y agrega usuarios bajo el plan.

Cada plan combina estas palancas:
- **Precio base** recurrente (mensual o anual).
- **Vacantes activas** permitidas (lo que el cliente entiende).
- **Cupo de análisis de CV/mes** incluido (el guardrail que protege tu costo).
- **Excedente por CV extra** (baja en planes altos).
- **Usuarios** incluidos.
- **Features** desbloqueadas (la escalera de tus fases, §12).

Reglas:
- **Cobro anual con descuento** (paga 10, usa 12) y **plan gratis/prueba** (1 vacante) para adquisición.
- **Máximo 3 planes visibles** + Enterprise "a medida".
- Evitar: licencia única como modelo principal, cobrar solo por uso, precios con demasiadas variables.

**Mecánica (Stripe Billing o alternativa local LATAM):**
- Suscripción base = *Price* mensual y anual.
- Excedente = *precio medido (metered)*: el backend reporta cada CV analizado y Stripe factura los extra al cierre del período.
- Starter/Pro → **self-serve** (registro + tarjeta, cero venta manual, protege el margen). Empresa/Enterprise → **venta asistida** (cotización, factura).

### 10.2 Costo real por CV (unit economics)
Calculado con los precios de Gemini de dic 2026 y enrutamiento de modelos (ver §8):

| Escenario | Modelo de scoring | Costo/CV |
| --- | --- | --- |
| Planes bajos | `gemini-4-hydrogen` + thinking medium | **~$0.02** |
| Enterprise (alta precisión) | `gemini-4-neon` | **~$0.03** |

> La IA representa solo **6–15% del precio del plan** → margen bruto de ~85–90% en la línea de IA. **El costo de tokens NO es la mayor amenaza de margen** (ver §10.4).

### 10.3 Planes (números de referencia, ajustar tras el piloto)

| | **Starter** | **Pro** | **Empresa** | **Enterprise** |
| --- | --- | --- | --- | --- |
| Precio/mes | $49 | $149 | $399 | a medida |
| Precio/año (≈2 meses gratis) | $490 | $1,490 | $3,990 | a medida |
| Vacantes activas | 3 | 10 | ilimitadas* | a medida |
| Análisis CV/mes | 150 | 500 | 2,000 | a medida |
| Excedente/CV | $0.50 | $0.40 | $0.30 | negociado |
| Usuarios | 2 | 5 | 15 | ilimitados |
| **Modelo de scoring** | **hydrogen** | **hydrogen** | **neon** (alta precisión) | **neon / carbon** |
| Features | MVP: score + ranking + duplicados (reglas) | + flujos, roles, correos, calendario | + auditoría, reportería, duplicados IA | + SSO, on-prem opcional, SLA |

\*ilimitadas con *fair use*; el cupo de CVs es el límite real.

**El modelo de IA es una palanca de precio:** los planes bajos usan `hydrogen` (potente y rentable); Empresa/Enterprise usan `neon` (o `carbon`) como **"scoring de alta precisión"**. Así el costo del modelo potente lo paga quien lo pide, y se convierte en feature premium en vez de problema de margen.

### 10.4 Dónde está el margen de verdad (corrige el miedo genérico)
Con enrutamiento de modelos, **el costo de IA es ~6–15% del plan** — sano. El margen real se cuida en:
- **Parsing del CV:** NO usar OCR por página (Document AI ~$0.01–0.07/página puede costar más que todo el scoring). Usar librería gratuita o lectura directa del modelo.
- **Thinking level:** `low`/`medium` para scoring; `high`/`xhigh` dispara el costo (los tokens de razonamiento se cobran como salida, $7.50–$20/1M).
- **Costos que no escalan con CVs:** infra base, **soporte** y **adquisición de clientes (CAC)** — ahí está tu margen, no en los tokens.
- **Vector store acumulativo:** los embeddings crecen con el tiempo (costo de almacenamiento).

### 10.5 Segmentación de precios
Mismo software, tres niveles según quién compra:
- **PYME / empresa local** → precios locales ($49–399/mes).
- **Agencia / corporativo regional** → tier más alto.
- **Cliente internacional (USD fuerte)** → precios "gringos" ($800–2,000+/mes).

---

## 11. Riesgos y consideraciones

- **Sesgo algorítmico:** no usar género/edad/foto/nombre en el score; auditar por grupo; decisión humana.
- **Privacidad de datos (crítico en multiempresa):** los CVs son datos personales de terceros → aislamiento por tenant, consentimiento del candidato, almacenamiento seguro, acceso por rol, retención limitada. Nunca cruzar datos entre empresas.
- **Cumplimiento legal/laboral:** el scoring automatizado de candidatos está clasificado como **alto riesgo** por el EU AI Act y regulaciones similares (ej. NYC Local Law 144). Afecta sobre todo si se persigue cliente internacional. Decidir a propósito: LATAM-first vs. diseñar desde ya para auditoría y derecho a explicación.
- **Calidad de extracción de CVs:** formatos caóticos (tablas, columnas, imágenes) afectan directo la calidad del score. Riesgo técnico real.
- **Dependencia de precios/modelos de Gemini:** mitigada por el enrutamiento de modelos tras una interfaz propia (§8), pero los precios de la IA son globales en USD y cambian (hay precios introductorios con fecha de vencimiento). Revisar ai.google.dev/pricing periódicamente.
- **Exceso de confianza en la IA:** el score es ayuda, no veredicto. RH valida siempre.
- **Alcance:** esto es la visión concretada, NO el MVP. Construir por fases.

---

## 12. Hoja de ruta por fases

1. **MVP:** **procesos (definición de flujo por tipo de puesto)** + dar de alta plaza **dentro de un proceso** + rúbrica (obligatorias/deseables, **en la plaza**) + link de carga + extracción + **score explicable** + ranking + duplicados **solo por reglas (Capa 1)**. → Valida el "wow" del filtrado.
2. **Fase 2:** **ejecución** del pipeline multi-etapa (los candidatos avanzan por las etapas) + roles ampliados + envío de correos (validados) + duplicados con IA (Capa 2). → Plan Empresa.
3. **Fase 3:** autoagenda/calendario + auditoría + reportería avanzada. → Enterprise / contratos a medida.

Cada fase **justifica subir de plan**: las funciones son la escalera de precios.

### 12.1 MVP aterrizado — alcance concreto (Fase 1)

> Decidido el 2026-12-11. Fija el alcance exacto que se construye primero. El resto de §8–§10 es la visión completa, **no** el MVP.

**Objetivo (una frase):** que un head hunter publique una plaza, reciba CVs por un link público, y vea un ranking con **score explicable** para decidir — de punta a punta.

**Entra (Fase 1):**
- Cuentas multi-tenant con 2 roles: **Admin RH** y **head hunter**.
- **Procesos de selección (definición):** el Admin RH define un proceso por tipo de puesto describiéndolo en lenguaje natural; la IA le propone sus **etapas** (editable). Las plazas se crean **dentro de** un proceso. *(La **ejecución** del pipeline multi-etapa y la autoagenda siguen fuera — ver abajo.)*
- **Plazas:** CRUD **dentro de un proceso**; rúbrica obligatoria/deseable **en la plaza** (la IA la propone desde la descripción; el head hunter ajusta). Backend y DevOps del mismo proceso piden distinto.
- **Link público** + página del candidato: nombre, correo, teléfono, **expectativa salarial**, CV (PDF). Recepción + storage.
- **Servicio de IA** (`talentia-ai`): extracción + scoring explicable (`hydrogen`) + embeddings.
- **Ranking:** score + desglose por criterio + **ver / descargar el PDF** del CV.
- **Duplicados Capa 1** (reglas) que **marcan** + comparador de 2 CVs con **decisión humana** (misma persona / distintas).
- **Aprobar / descartar** candidato. **Alertas** (CVs sin revisar, posibles duplicados).
- **1 plan de pago** (Stripe), sin excedente medido todavía.

**Fuera (fases siguientes):**
- **Ejecución** del pipeline multi-etapa (candidatos avanzando por las etapas) y autoagenda de entrevistas → Fase 2–3. *(La **definición** del proceso y sus etapas sí entra al MVP.)*
- Duplicados IA (Capa 2), excedente medido, `neon`/`carbon`, Enterprise, reportería, SSO, integraciones → Fase 2–3.

**Pantallas del MVP:** (1) Plazas · (2) Procesos · (3) Definir proceso · (4) Crear/editar plaza + rúbrica · (5) Ranking + detalle del candidato · (6) Comparador de duplicados · (7) Página pública de carga. Más las de acceso: **Login** y **Registro de empresa**. Todas maquetadas en el canvas de diseño — ver [`docs/design/`](design/).

**Repos:** `talentia` (monorepo front+back) y `talentia-ai` (Python, aparte). Ver §8.4.

**Endpoints del servicio de IA en el MVP** (subconjunto de §8.2): `/v1/health`, `/v1/extract`, `/v1/score`, `/v1/duplicates/check`, `/v1/analyze`. El modelo llega en el request (model routing); la IA **devuelve JSON** y el backend persiste.

**Tablas del MVP** (subconjunto del DER): `companies`, `users`, `processes`, `process_stages`, `vacancies` (con `process_id`), `rubric_criteria`, `applications`, `scores`, `score_breakdown`, `cv_embeddings`, `duplicate_flags`, `plans`. **Fuera del MVP:** `candidate_flow_state`, `interviews` (ejecución del pipeline). *(`processes` / `process_stages` son las antiguas `flow_templates` / `flow_steps`: ahora entran al MVP, pero solo su **definición**, no la ejecución.)*

**Orden de construcción (8 hitos):**
1. **Base:** multi-tenant + auth + roles.
2. **Procesos:** definir proceso (descripción en lenguaje natural → etapas propuestas por IA); la plaza cuelga de un proceso.
3. **Plazas + público:** crear/editar plaza dentro de un proceso (rúbrica en la plaza) + link de carga + página del candidato + storage.
4. **IA:** `talentia-ai` con extracción + scoring + embeddings.
5. **Ranking:** listado con score, desglose y ver/descargar CV. → **end-to-end cerrado aquí.**
6. **Duplicados:** Capa 1 + comparador con decisión.
7. **Alertas:** CVs sin revisar / posibles duplicados.
8. **Facturación:** 1 plan con Stripe.

> **En construcción:** hito 4 (`talentia-ai`) iniciado el 2026-12-11. Hito 1 (base multi-tenant + auth + roles) hecho el 2026-12-14. Hito 2 (procesos: definición de flujo por tipo de puesto — tablas `processes`/`process_stages`, módulo `processes` con CRUD y propuesta de etapas) hecho el 2026-12-15 (la propuesta de etapas usa una heurística local tras un puerto `StageProposer`, ver [ADR 0004](adr/0004-proposer-de-etapas.md)); sus pantallas ya están conectadas a la API. Hito 3 (plazas dentro de un proceso + rúbrica en la plaza + link público de postulación + storage) hecho el 2026-12-15: tablas `vacancies`/`rubric_criteria`/`applications`, módulos `vacancies` y `applications` (incluye la superficie pública para recibir CVs sin cuenta y aprobar/descartar con decisión humana), y el storage del CV tras un puerto `CvStorage` (disco local en dev, GCS en prod — ver [ADR 0006](adr/0006-storage-del-cv.md)); las pantallas de plazas (lista y crear/editar) y la página pública de postulación ya están conectadas a la API. Las pantallas del MVP se maquetaron en `apps/web` el 2026-12-15 (datos de ejemplo en `lib/mock.ts`); quedan en mock las que dependen de la IA (ranking/candidatos y comparador de duplicados), que se conectan en sus hitos.

### Diferenciadores clave para vender
- **Score transparente y explicable** (menor riesgo legal, permiso de confiar en la IA).
- **Velocidad de filtrado** (el dolor #1: volumen + respuesta rápida).
- **Autoservicio seguro** (el cliente configura sin romper nada; tú operas sin tocar).
- **Detección de duplicados / anti-trampa** (poco común; argumento de apoyo).

---

## 13. Siguientes pasos sugeridos

- [x] **Unit economics por CV calculada:** ~$0.02 (hydrogen) / ~$0.03 (neon). Negocio viable, margen de IA ~85–90%. **Pendiente:** validar en el piloto con un **A/B hydrogen vs. neon** contra el ranking manual del head hunter (gana el que más coincide con el humano).
- [ ] Validar con RH real el dolor principal y confirmar que "score + ranking" es el wow.
- [ ] Reunir muestra de CVs reales + descripciones de vacante.
- [ ] Definir criterios de éxito del piloto (p. ej. que el top-5 de la IA coincida ≥80% con el experto humano).
- [ ] Revisar con legal cumplimiento y privacidad (multi-tenant + datos personales).
- [ ] Diseñar el modelo de datos (empresas/tenants, usuarios/roles, vacantes, aplicaciones, scores, **plantillas de flujo**). — DBML inicial listo (dbdiagram.io).
- [ ] Conseguir 1–2 clientes piloto (precio bajo/gratis) para validar y usar como caso de éxito.
- [~] Construir el MVP (Fase 1). — **iniciado 2026-12-11** por el servicio de IA (`talentia-ai`, hito 4). Hitos 1, 2 y 3 hechos (ver §12.1).
