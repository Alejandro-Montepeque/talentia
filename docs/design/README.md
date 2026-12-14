# Sistema de diseño — Talentia

Lenguaje visual del producto y **fuente para maquetar** el frontend (`apps/web`). El objetivo de
estos documentos es que cualquiera pueda llevar las pantallas del canvas a componentes reales de
Next.js + Tailwind sin reinventar colores, tipografía ni patrones.

- **Mockups (canvas de diseño):** <https://claude.ai/artifact/KmJJYhdwfDBCBxyZaoKXGo>
- **Inventario de pantallas:** [`pantallas.md`](pantallas.md)

> Los mockups son la referencia visual; este documento es la **especificación** para traducirlos
> a código. Si algo difiere, vale lo acordado aquí y en `docs/contexto.md`.

---

## 1. Identidad — en qué nos diferenciamos

Talentia no se ve como otro dashboard SaaS genérico. Tres apuestas:

1. **Riel oscuro de marca + lienzo cálido.** Un sidebar en degradado violeta-índigo profundo
   contra un fondo de trabajo cálido (no blanco puro). Da carácter y descansa la vista en pantallas
   con mucha data.
2. **Explicabilidad al frente.** Cada vez que la IA dice algo (un score, una bandera de duplicado,
   una propuesta de rúbrica/etapas) viene con su **porqué** y su **evidencia**. Es el diferenciador
   del producto, y el diseño lo hace visible.
3. **Las 3 voces.** Toda la interfaz distingue visualmente quién "habla":
   - **Dato** — lo que dice el CV / el formulario. Neutro.
   - **IA** — lo que la IA ordena, propone o marca. Color **aqua** + ícono de destello (✦).
   - **Decisión humana** — lo que decide la persona. Acento **índigo** / verde de confirmación.

   Regla: nunca pintar una acción humana con la voz de la IA, ni al revés. La IA **propone**; la
   persona **decide**.

---

## 2. Tokens de color

Paleta base (hex tal como está en los mockups). Pensada para mapear a `theme.extend.colors` de
Tailwind en `apps/web`.

### Marca y superficies
| Token | Hex | Uso |
| --- | --- | --- |
| `canvas` | `#F4F2EE` | Fondo de trabajo (cálido, no blanco) |
| `surface` | `#FFFFFF` | Tarjetas, paneles |
| `rail-from` → `rail-to` | `#1A1740` → `#241953` → `#2A1C57` | Degradado del sidebar oscuro |
| `border` | `#ECE8E1` | Borde de tarjeta |
| `border-soft` | `#EFEBE3` / `#F0EEE9` | Separadores internos |
| `field-border` | `#E3DFD6` | Borde de inputs |

### Acentos (las voces)
| Token | Hex | Voz / uso |
| --- | --- | --- |
| `accent` (índigo) | `#4F46E5` | Primario, decisión humana, CTAs |
| `accent-strong` | `#3730A3` | Texto índigo sobre fondo claro |
| `violet` | `#7C3AED` / `#5B46C9` | Secundario, enlaces de marca (`#8A6FE8`) |
| `ai` (aqua) | `#22D3EE` | Voz de la IA (destello, barras, chips) |
| `ai-deep` | `#0E9FBF` | Aqua para íconos/acentos sobre claro |
| `ai-text` | `#0B6E86` | Texto de la voz IA |
| `ai-bg` | `#E7FBFF` / `#F1FBFF` | Fondos de notas/chips de IA |

### Semántica
| Token | Hex | Uso |
| --- | --- | --- |
| `success` (esmeralda) | `#10B981` / `#0E8F6A` | Cumple, obligatorias, aprobar · bg `#ECFDF5` |
| `danger` (rosa) | `#F43F5E` / `#E04F5F` | No cumple, descartar · bg `#FEF3F2` |
| `warning` (ámbar) | `#F59E0B` / `#B4790A` | Banderas, avisos · bg `#FFFBEB` |
| `info` (índigo claro) | `#4F46E5` | Deseables · bg `#EEF2FF` |

### Texto
| Token | Hex |
| --- | --- |
| `ink` (principal) | `#1A1726` |
| `ink-2` | `#4B4558` |
| `ink-3` | `#6B6577` |
| `muted` | `#8C8598` |
| `muted-2` | `#9A94A6` |

---

## 3. Tipografía

| Rol | Fuente | Uso |
| --- | --- | --- |
| Display / títulos | **Space Grotesk** (500–700) | H1/H2, nombres de tarjeta, métricas grandes. `letter-spacing` negativo (-0.02 a -0.03em). |
| Texto / UI | **Inter** (400–700) | Todo lo demás: labels, cuerpo, botones, tablas. |

Escala usada en los mockups: H1 ~34px, título de tarjeta ~16–18px, cuerpo 13–14px, labels 12.5px,
metadatos/pills 11–12px.

---

## 4. Forma y espaciado

- **Radios:** tarjetas 16–18px · inputs/botones 10–12px · pills 999px · tiles de ícono 8–12px.
- **Tarjetas:** fondo `surface`, borde `border`, padding 18–24px, sombra apenas perceptible.
- **Sidebar:** 236px de ancho, ítem activo con fondo `rgba(255,255,255,.08)` y barra aqua a la
  izquierda. Pie con avatar del usuario.
- **Layout de formularios:** dos columnas `1fr / ~1.1fr` en desktop; que colapsen a una en móvil.

---

## 5. Componentes y patrones

- **Chip de IA:** fondo `ai-bg`, texto `ai-text`, ícono destello. Ej: "Propuesta por IA",
  "Posible duplicado · 86%".
- **Nota de voz IA:** recuadro aqua con el porqué/evidencia. Siempre que la IA afirme algo.
- **Score ring:** anillo SVG con el puntaje (0–100) y color según corte.
- **Barra de criterio:** nombre + peso % + barra (esmeralda = obligatoria, índigo = deseable).
- **Fila de etapa:** número + nombre + nota (flujo del proceso).
- **Barra de decisión humana:** Aprobar / Descartar (o Sí/No en duplicados), con la nota
  "la IA no borra nada — tú decides".
- **Pasos numerados** (1, 2, 3…) para formularios de varias secciones.

Pies recurrentes que refuerzan el principio: *"La IA ordena y explica; la persona decide"*,
*"Cómo se calcula el score está bloqueado — tú controlas qué pesa, no la fórmula"*.

### Slogan
**"La IA explica. Tú decides."** (titular de marca, p. ej. en Login).

---

## 6. Cómo llevarlo a `apps/web`

1. Extender `tailwind.config.ts` con estos colores en `theme.extend.colors` y las dos familias en
   `fontFamily` (`display: Space Grotesk`, `sans: Inter`), cargando las fuentes con `next/font`.
2. Construir los componentes del §5 como componentes React reutilizables en `components/ui`
   (ya existen button/input/label/card del hito 1; agregar chip-ia, nota-ia, score-ring,
   criterio-barra, etapa-fila, barra-decision).
3. Maquetar cada pantalla del [inventario](pantallas.md) con esos componentes. El shell
   (sidebar oscuro + contenido) es un layout compartido para las pantallas internas; Login,
   Registro y la Página pública usan layouts propios (sin sidebar).
4. Mantener la separación de voces: estilos distintos para dato / IA / decisión, sin mezclarlos.
