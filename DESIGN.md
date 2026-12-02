# Catálogo Jobe: especificación de diseño

Catálogo sin pago online. La persona navega, arma un **pedido** y lo envía por WhatsApp con un mensaje ya escrito. Todo el texto de la interfaz está en español rioplatense (voseo: "Agregá", "Enviá", "Tu pedido").

---

## 1. Dirección estética: "Almacén de barrio, ordenado"

**Tema.** Una tienda de barrio argentina con artículos para la casa y el mate. La referencia es el **almacén**, no la boutique: cartelitos de precio amarillos, la comanda o el remito escrito a mano, el papel de envolver. Lo pasamos a una interfaz limpia y moderna para que siga transmitiendo confianza a la hora de comprar.

**La función de la página:** llevar a la persona de "lo vi en Instagram" a "mandé el pedido por WhatsApp" con la menor fricción posible, desde el celular.

**Elemento distintivo (el único riesgo que tomamos):**
1. **Etiquetas de precio tipo cartel de almacén.** Cada precio va en una etiqueta amarilla, en tipografía condensada y gruesa, levemente rotada (-2°), como el cartelito pegado en la góndola.
2. **El pedido como comanda.** El drawer "Tu pedido" se ve como un ticket de papel: borde inferior troquelado (zigzag), renglones en monoespaciada con líneas punteadas que unen nombre y precio. El ticket es una vista previa literal del mensaje de WhatsApp que se va a enviar. Lo que ves es lo que se manda.

Todo lo demás es sobrio: fondo gris niebla frío, tinta azul oscura, un solo color de acción (azul cobalto), fotos grandes. Nada de crema con terracota ni de fondos negros con neón.

**Por qué funciona:** el amarillo del precio es vernáculo local (se reconoce al instante como "esto cuesta tanto"), el ticket refuerza la confianza porque muestra exactamente qué se envía, y el azul cobalto se lee como institucional y confiable, no como "moda".

---

## 2. Tokens de diseño

### 2.1 Color

| Token | Hex | Uso |
|---|---|---|
| `--ink` | `#16213A` | Texto principal, íconos, bordes fuertes |
| `--ink-soft` | `#4A5670` | Texto secundario, descripciones (7.0:1 sobre `--bg`) |
| `--ink-faint` | `#7C869B` | Placeholders, metadatos ≥14px (3.6:1, solo texto no esencial o grande) |
| `--bg` | `#EEF1F4` | Fondo de página (gris niebla frío) |
| `--surface` | `#FFFFFF` | Cards, drawer, modal |
| `--paper` | `#FBFAF6` | Fondo del ticket/comanda (papel apenas cálido, solo ahí) |
| `--line` | `#D5DAE3` | Divisores, bordes de inputs |
| `--cobalt` | `#2B44D6` | Acción primaria, chips activos, foco, links (7.4:1 con blanco) |
| `--cobalt-hover` | `#2236B0` | Hover/pressed de cobalto |
| `--cobalt-tint` | `#E3E7FB` | Fondo de chip activo suave, selección de variante |
| `--tag` | `#FFD23F` | Etiqueta de precio, badge del carrito (texto siempre `--ink`: 11.9:1) |
| `--whatsapp` | `#0B7A43` | Solo CTA "Enviar pedido por WhatsApp" (5.3:1 con blanco) |
| `--whatsapp-hover` | `#08643A` | Hover del CTA |
| `--danger` | `#C2362B` | Quitar producto, errores (5.2:1 sobre blanco) |
| `--overlay` | `rgba(22,33,58,0.48)` | Fondo detrás de modal/drawer |

Reglas: el amarillo nunca lleva texto blanco y nunca se usa para botones. El cobalto es el único color de acción. El verde aparece **una sola vez**, en el botón de envío.

### 2.2 Tipografía (Google Fonts)

| Rol | Familia | Pesos | Uso |
|---|---|---|---|
| Display | **Big Shoulders Display** | 700, 800 | Logo, titular del hero, precios en etiqueta, títulos de sección. Siempre en mayúsculas para titulares, con mesura. |
| Texto | **Schibsted Grotesk** | 400, 500, 600 | Todo lo demás: nombres de producto, botones, descripciones |
| Utilitaria | **IBM Plex Mono** | 400, 500 | Renglones del ticket, cantidades, subtotales, contador de resultados |

```
https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800&family=IBM+Plex+Mono:wght@400;500&family=Schibsted+Grotesk:wght@400;500;600&display=swap
```

Escala (rem, base 16px). Mobile → desktop (≥1024px):

| Token | Mobile | Desktop | Familia / peso / interlineado / tracking |
|---|---|---|---|
| `--fs-hero` | 3rem (48) | 5.5rem (88) | Display 800 / 0.9 / -0.01em / MAYÚS |
| `--fs-h2` | 1.75rem (28) | 2.5rem (40) | Display 800 / 1 / 0 / MAYÚS |
| `--fs-price-lg` | 1.75rem | 2rem | Display 800 / 1 (precio en el detalle) |
| `--fs-price` | 1.375rem (22) | 1.5rem (24) | Display 800 / 1 (precio en card) |
| `--fs-h3` | 1.125rem | 1.25rem | Texto 600 / 1.25 (nombre en detalle, título del drawer) |
| `--fs-body` | 1rem | 1rem | Texto 400 / 1.5 |
| `--fs-card` | 0.9375rem (15) | 1rem | Texto 500 / 1.3 (nombre en card, máx. 2 líneas con clamp) |
| `--fs-small` | 0.875rem | 0.875rem | Texto 400 / 1.45 |
| `--fs-mono` | 0.875rem | 0.875rem | Mono 400 / 1.6 |
| `--fs-micro` | 0.75rem | 0.75rem | Texto 600 / 1.2 / 0.06em / MAYÚS (eyebrows de categoría) |

Precios: `Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })` → `$ 18.500`. Usar `font-variant-numeric: tabular-nums` en mono y precios.

### 2.3 Espaciado (base 4px)

`--s-1: 4px` · `--s-2: 8px` · `--s-3: 12px` · `--s-4: 16px` · `--s-5: 20px` · `--s-6: 24px` · `--s-8: 32px` · `--s-10: 40px` · `--s-12: 48px` · `--s-16: 64px` · `--s-20: 80px`

Padding lateral de página: 16px (mobile), 24px (≥640), 40px (≥1024). Ancho máximo del contenido: 1240px.

### 2.4 Radios

`--r-sm: 6px` (inputs, steppers) · `--r-md: 10px` (botones) · `--r-lg: 16px` (cards, imágenes) · `--r-xl: 22px` (modal, sheet mobile, esquinas superiores) · `--r-pill: 999px` (chips, badge, barra flotante)
La etiqueta de precio usa `4px` (es papel cortado, no una píldora).

### 2.5 Sombras (tintadas con la tinta, nunca negro puro)

- `--sh-1: 0 1px 2px rgba(22,33,58,.06), 0 1px 1px rgba(22,33,58,.04)`: cards en reposo
- `--sh-2: 0 6px 16px -4px rgba(22,33,58,.14)`: card en hover, barra flotante
- `--sh-3: 0 24px 48px -12px rgba(22,33,58,.28)`: modal, drawer
- `--sh-tag: 1px 2px 0 rgba(22,33,58,.18)`: etiqueta de precio (sombra dura, como papel pegado)

### 2.6 Movimiento

| Token | Valor | Uso |
|---|---|---|
| `--d-fast` | 120ms | hover, press, cambios de color |
| `--d-base` | 220ms | chips, stepper, aparición de toast |
| `--d-slow` | 340ms | entrada de drawer/modal |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | entradas |
| `--ease-in` | `cubic-bezier(.4,0,1,1)` | salidas (duración ×0.7) |
| `--ease-spring` | `cubic-bezier(.34,1.56,.64,1)` | rebote del badge |

Momentos orquestados (solo estos):
1. **Agregar al pedido:** el badge del carrito hace scale 1 → 1.25 → 1 (`--d-base`, spring) y el número cambia; aparece el toast.
2. **Apertura del ticket:** el drawer entra desde la derecha (desktop) o desde abajo (mobile); los renglones aparecen escalonados 30ms cada uno (máx. 8).
3. **Carga de la página:** el titular del hero entra con fade + translateY(12px), 400ms. Nada más.

`@media (prefers-reduced-motion: reduce)`: eliminar transforms y escalonados; dejar solo fades de 120ms.

---

## 3. Breakpoints

| Nombre | Min-width | Grilla de productos | Gap |
|---|---|---|---|
| base | 0 | 2 columnas | 12px |
| `sm` | 640px | 3 columnas | 16px |
| `md` | 900px | 3 columnas | 20px |
| `lg` | 1024px | 4 columnas | 24px |
| `xl` | 1280px | 4 columnas (contenedor de 1240 px) | 28px |

Por debajo de 360px se mantienen 2 columnas pero el botón de agregar en la card pasa a mostrar solo el ícono.

---

## 4. Layout

```
MOBILE                                DESKTOP (≥1024)
┌───────────────────────────┐         ┌──────────────────────────────────────────────┐
│ JOBE              [🛒 3]  │ header  │ JOBE     [ Buscar productos…        ]  [Pedido 3]│
│ [ Buscar productos…     ] │ sticky  ├──────────────────────────────────────────────┤
├───────────────────────────┤         │ COSAS PARA LA CASA,          │ texto + pasos  │
│ COSAS PARA LA             │ hero    │ EL MATE Y EL DÍA A DÍA.      │ ① Elegí ② Armá │
│ CASA, EL MATE…            │         │                              │ ③ Enviá        │
│ Elegí, armá y enviá…      │         ├──────────────────────────────────────────────┤
├───────────────────────────┤         │ (Todo)(Cocina)(Mate)(Textil)(Deco)(Cuidado)  Ordenar ▾│
│ (Todo)(Cocina)(Mate)… →   │ chips   │ 16 productos                                 │
│ 16 productos   Ordenar ▾  │         │ ┌────┐ ┌────┐ ┌────┐ ┌────┐                  │
│ ┌─────┐ ┌─────┐           │ grilla  │ │    │ │    │ │    │ │    │                  │
│ │     │ │     │           │         │ └────┘ └────┘ └────┘ └────┘                  │
│ └─────┘ └─────┘           │         │  …                                           │
│ …                         │         ├──────────────────────────────────────────────┤
├───────────────────────────┤         │ footer                                       │
│ footer                    │         └──────────────────────────────────────────────┘
└───────────────────────────┘
[ 3 productos · $ 54.300  Ver pedido → ]  ← barra flotante (solo mobile, si hay ítems)
```

---

## 5. Componentes

### 5.1 Header
- Sticky, `--surface` con `backdrop-filter: blur(10px)` y fondo `rgba(255,255,255,.88)`; borde inferior de 1px `--line` que aparece recién después de 8px de scroll.
- Alto: 60px en mobile (más una fila de búsqueda de 52px), 72px en desktop.
- **Logo "Jobe":** Big Shoulders Display 800, 28px (mobile) / 32px, en MAYÚSCULAS ("JOBE"), color `--ink`, con un cuadradito de `--tag` de 8×8px rotado 45° después de la E (como una chinche). Es un link a `#top`.
- **Búsqueda:** input de 44px de alto, `--r-md`, fondo `--bg`, ícono de lupa a la izquierda, placeholder "Buscar productos". Filtra en vivo por nombre y descripción (debounce 150ms, sin distinguir tildes ni mayúsculas). Botón × para limpiar cuando hay texto. En desktop se centra con un ancho máximo de 440px.
- **Botón de pedido:** 44×44px mínimo. Mobile: solo ícono de bolsa. Desktop: ícono + "Pedido". Badge: círculo de 20px, `--tag` con texto `--ink` en mono 500 de 12px, arriba a la derecha; oculto si el total de unidades es 0; muestra "99+" si supera 99. `aria-label="Ver pedido, 3 productos"`.

### 5.2 Hero / intro
- Sin imagen. El tipo es la imagen. Fondo `--bg`.
- Eyebrow (`--fs-micro`, `--cobalt`): "CATÁLOGO · PEDIDOS POR WHATSAPP"
- Titular (`--fs-hero`): "COSAS PARA LA CASA, EL MATE Y EL DÍA A DÍA." La palabra "MATE" va dentro de una etiqueta `--tag` rotada -2°, igual que los precios, para que el elemento distintivo se presente desde el primer vistazo.
- Bajada (`--fs-body`, `--ink-soft`, máx. 46ch): "Elegí lo que necesitás, armá tu pedido y mandalo por WhatsApp. Te respondemos para coordinar el pago y la entrega."
- Tres pasos en línea (son de verdad una secuencia, por eso van numerados): "1 Elegí · 2 Armá tu pedido · 3 Enviá por WhatsApp", en mono, `--fs-small`. Debajo del titular en mobile y en una columna a la derecha en desktop.
- Padding vertical: 32px/24px (mobile), 72px/40px (desktop).

### 5.3 Chips de categoría
- Fila con scroll horizontal en mobile (`overflow-x: auto`, `scroll-snap-type: x proximity`, scrollbar oculta, fade de 24px en el borde derecho); en desktop hacen wrap.
- Chip: alto 36px, padding horizontal 14px, `--r-pill`, Texto 500 de 14px.
  - Reposo: fondo `--surface`, borde 1px `--line`, texto `--ink`.
  - Hover: borde `--ink`.
  - Activo: fondo `--ink`, texto blanco (un solo chip activo; "Todo" por defecto).
  - Foco: anillo de foco global (ver §7).
- Cada chip muestra el conteo en mono, con `--ink-faint` (o blanco al 70% si está activo): "Mate 4".
- Implementarlos como `role="radiogroup"` con botones `role="radio"` y `aria-checked`.

### 5.4 Ordenar + conteo
- A la izquierda: "16 productos" (mono, `--ink-soft`), con `aria-live="polite"`.
- A la derecha: un `<select>` nativo con estilo propio (36px, `--r-sm`, chevron personalizado). Label visible: "Ordenar". Opciones: "Destacados" (orden del JSON), "Menor precio", "Mayor precio", "Nombre A–Z".

### 5.5 Card de producto
```
┌───────────────────┐
│                   │  imagen 1:1, --r-lg (esquinas superiores), object-fit cover
│            ┌────┐ │
│            │ +  │ │  botón de agregar rápido, abajo a la derecha sobre la imagen
│            └────┘ │
├───────────────────┤
│ MATE              │  eyebrow de categoría (--fs-micro, --ink-faint)
│ Mate de calabaza  │  nombre (--fs-card, máx. 2 líneas)
│ forrado en cuero  │
│ ▛$ 18.500▟        │  etiqueta de precio (amarilla, rotada -2°)
└───────────────────┘
```
- Contenedor: `--surface`, `--r-lg`, `--sh-1`, `overflow: hidden`. Padding del texto: 12px (mobile), 16px (desktop).
- Toda la card (imagen + nombre) abre el detalle; usar un `<button>` o un `<a>` que la cubra, con el botón de agregar por encima (en otro elemento hermano, no anidado).
- Hover (solo con puntero fino): `--sh-2`, translateY(-2px) e imagen a scale(1.03) en 340ms.
- **Etiqueta de precio:** inline-block, fondo `--tag`, texto `--ink`, Display 800 `--fs-price`, padding 2px 8px 0, `--r` de 4px, `--sh-tag`, `transform: rotate(-2deg)`. Si el producto tiene variantes con precios distintos, mostrar "desde $ X" con "desde" en Texto 500 de 11px.
- **Botón de agregar rápido (44×44, `--r-md`, `--cobalt`, ícono + blanco):**
  - Sin variantes: agrega 1 unidad. Después de la primera vez, el botón se transforma en un **stepper** compacto sobre la imagen: `[ − 2 + ]`, fondo `--surface`, `--sh-2`, 36px de alto, cantidad en mono 500. Si baja a 0, quita el producto y vuelve a mostrar el botón +.
  - Con variantes: abre el detalle (el ícono es el mismo; `aria-label="Elegir opciones de Remera…"`).
  - `aria-label="Agregar Mate de calabaza al pedido"`.
- Sin stock (`"stock": false`): imagen en `grayscale(1)` con opacidad .6, etiqueta reemplazada por un chip "Sin stock" en `--line`/`--ink-soft` y botón deshabilitado. (No hay casos en los datos de ejemplo, pero hay que soportarlo.)
- Imagen cargando: fondo `--line` con brillo animado (desactivado con reduced motion). Usar `loading="lazy"`, `width` y `height` explícitos.

### 5.6 Detalle de producto (modal en desktop, bottom sheet en mobile)
- **Mobile (<900):** sheet desde abajo, alto máximo 92dvh, esquinas superiores `--r-xl`, manija de 36×4px en `--line`, scroll interno. Barra de acción fija abajo dentro del sheet.
- **Desktop (≥900):** modal centrado de 880px de ancho, dos columnas (galería 55% | info 45%), `--r-xl`, `--sh-3`.
- **Galería:** imagen principal 1:1 y miniaturas de 56px abajo (borde 2px `--cobalt` en la activa). En mobile, carrusel con scroll-snap horizontal y puntos indicadores. De 2 a 3 imágenes por producto (seeds `seed`, `seed-2`, `seed-3`).
- **Info:** eyebrow de categoría → nombre (`--fs-h3`, 600) → etiqueta de precio grande (`--fs-price-lg`) → descripción (`--fs-body`, `--ink-soft`) → variantes → cantidad → botón.
- **Variantes:** cada grupo lleva label (`--fs-micro`): "TALLE", "COLOR". Las opciones son botones-chip de 40px de alto como `role="radiogroup"`. Seleccionada: borde 2px `--cobalt`, fondo `--cobalt-tint`. Las de color muestran una muestra circular de 16px con el hex del dato. Ninguna viene preseleccionada si hay más de una opción; si se toca "Agregar" sin elegir, el grupo muestra debajo "Elegí un talle" en `--danger`, 14px, y recibe el foco.
- **Stepper de cantidad:** `[ − ] 1 [ + ]`, botones de 44×44, `--r-sm`, borde 1px `--line`; número en mono 500 de 16px, ancho mínimo de 40px. Mínimo 1, máximo 99. "−" queda deshabilitado en 1.
- **Botón principal:** ancho completo, 52px, `--cobalt`, texto blanco 600: "Agregar al pedido · $ 37.000" (el subtotal se actualiza en vivo). Si esa combinación ya está en el pedido: "Actualizar pedido · $ X".
- Cerrar: botón × de 44px arriba a la derecha, Esc, click en el overlay o arrastrando la manija hacia abajo (opcional). Al agregar: cierra y muestra el toast.

### 5.7 Drawer del pedido: "Tu pedido" (la comanda)
- **Desktop:** panel a la derecha de 420px de ancho y alto completo. **Mobile:** sheet de 92dvh desde abajo.
- Encabezado (`--surface`): "Tu pedido" (`--fs-h3`) + "3 productos" en mono + botón × de cierre.
- **Ticket:** bloque de fondo `--paper` con borde 1px `--line`, margen de 16px, borde inferior troquelado (zigzag con `mask` o `clip-path`, dientes de 8px). Arriba del ticket, en mono `--ink-faint`: "PEDIDO · 01/12/2026".
- **Renglón:**
  ```
  [img 56]  Mate de calabaza forrado          [🗑]
            Negro                                  ← variante, mono 13px --ink-soft
            [− 2 +]  ············  $ 37.000      ← stepper 32px + puntos guía + subtotal mono 500
  ```
  - Los puntos guía son un elemento flexible con `border-bottom: 1px dotted --line`.
  - Quitar: botón ícono de 36px, `--ink-faint` → `--danger` en hover, `aria-label="Quitar Mate de calabaza del pedido"`. Al quitar: el renglón colapsa (220ms) y un toast ofrece "Deshacer" durante 5 s.
  - Separación entre renglones: 1px dashed `--line`.
- **Total**, al pie del ticket: "TOTAL" (Display 800, 20px) y monto (Display 800, 28px), separados por una línea doble (`border-top: 3px double --ink`). Debajo, en `--fs-small` `--ink-soft`: "Precio de referencia. Confirmamos stock, envío y forma de pago por WhatsApp."
- **Campos (debajo del ticket):**
  - "Tu nombre (opcional)": input de 44px, `autocomplete="name"`.
  - "Notas para el pedido (opcional)": textarea de 3 filas que crece hasta 6; placeholder "Ej.: retiro el sábado, prefiero color negro si no hay blanco". Máx. 300 caracteres, con contador en mono `--ink-faint`.
  - Labels arriba de cada campo (Texto 500 de 14px). Foco: borde `--cobalt` + anillo.
- **Pie fijo del drawer:** "Enviar pedido por WhatsApp", 56px, ancho completo, `--whatsapp`, texto blanco 600 de 16px, logo de WhatsApp de 20px a la izquierda. Debajo, link de texto: "Vaciar pedido" (`--ink-soft`, subrayado), que pide confirmación inline ("¿Vaciar el pedido? Sí, vaciar / Cancelar").
  - Al tocar el CTA: abre `https://wa.me/<NUMERO>?text=<encodeURIComponent(mensaje)>` en una pestaña nueva. El pedido **no** se vacía automáticamente; aparece un banner en el drawer: "¿Ya lo enviaste? Vaciar pedido".
- **Estado vacío:** ticket con una sola línea punteada y el texto "Tu pedido está vacío" (Texto 600), "Agregá productos desde el catálogo y vas a verlos acá." y el botón secundario "Ver productos" (borde 1.5px `--ink`, cierra el drawer y hace scroll a la grilla). El CTA de WhatsApp no se muestra.
- **Persistencia:** el pedido, el nombre y las notas se guardan en `localStorage` (`jobe:pedido:v1`).

### 5.8 Toast
- Posición: arriba al centro en mobile (debajo del header, para no chocar con la barra flotante); abajo a la izquierda en desktop.
- `--ink` de fondo, texto blanco, `--r-md`, `--sh-3`, padding 12px 16px, ancho máximo de 360px. Una miniatura de 32px de la imagen + "Agregaste Mate de calabaza" + acción "Ver pedido" (texto `--tag`, 600).
- Entra con translateY(-8px)→0 y fade (220ms); se va a los 2.8 s; se pausa con hover o foco. Máximo un toast visible: el nuevo reemplaza al anterior.
- Contenedor `role="status"` `aria-live="polite"`.

### 5.9 Barra flotante del pedido (solo <900px)
- Aparece cuando hay al menos 1 ítem y el drawer está cerrado. Fija a 12px del borde inferior + `env(safe-area-inset-bottom)`, 12px a los lados, 56px de alto, `--r-pill`, `--cobalt`, `--sh-2`.
- Contenido: a la izquierda, un círculo `--tag` con la cantidad de unidades (mono) + "$ 54.300" (Display 800, 20px, blanco); a la derecha, "Ver pedido →" (600).
- Entra con slide up de 220ms. Agregar `padding-bottom: 88px` al `<main>` cuando está visible.

### 5.10 Footer
- Fondo `--ink`, texto `#C9D0DE`, padding 48px/32px.
- "JOBE" (Display 800, 40px, blanco), una línea: "Pedidos por WhatsApp · Envíos y retiros a coordinar".
- Link "Escribinos por WhatsApp" (sin mensaje pre-armado), ícono de Instagram con `aria-label`, y "© 2026 Jobe" en mono 12px.

---

## 6. Mensaje de WhatsApp

Se arma en texto plano. `*texto*` sale en negrita en WhatsApp. Un solo emoji, al inicio. Las líneas opcionales se omiten si están vacías.

```
🛒 *Nuevo pedido – Jobe*

Hola! Quiero hacer este pedido:

• 2 × Mate de calabaza forrado en cuero (Negro) — $ 37.000
• 1 × Bombilla pico de loro de alpaca — $ 9.800
• 3 × Repasador de algodón waffle — $ 13.500

*Total: $ 60.300*
(3 productos, 6 unidades)

Nombre: Lucía
Notas: retiro el sábado a la tarde

¿Me confirmás disponibilidad y forma de entrega? Gracias!
```

Reglas:
- Renglón: `• {cantidad} × {nombre}{ (variantes unidas con ", ")} — {subtotal}`. Si la cantidad es mayor que 1, el subtotal es cantidad × precio unitario.
- "(N productos, M unidades)": N es la cantidad de renglones y M la suma de cantidades. Usar singular cuando corresponda ("1 producto", "1 unidad").
- Omitir "Nombre:" o "Notas:" si están vacíos; si faltan las dos, sacar también la línea en blanco anterior.
- Número en `config.js`: `WHATSAPP_NUMBER = "549XXXXXXXXXX"` (formato internacional sin "+" ni espacios; para celulares de Argentina: 54 9 + código de área + número).
- Usar `\n` para los saltos de línea y codificar todo el mensaje con `encodeURIComponent`.

---

## 7. Accesibilidad

- **Contraste:** todos los pares de texto cumplen AA (ver §2.1). `--ink-faint` se usa solo para texto ≥14px no esencial o como texto grande.
- **Foco:** anillo global `outline: 2px solid var(--cobalt); outline-offset: 2px` con `:focus-visible`. Sobre fondos cobalto o tinta, el anillo pasa a `--tag`. Nunca `outline: none` sin reemplazo.
- **Áreas táctiles:** mínimo 44×44 (el stepper del ticket, de 32px, lleva un área de toque extendida por pseudo-elemento hasta 44px).
- **Drawer y modal:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` apuntando al título. Atrapar el foco adentro; Esc cierra; al cerrar, el foco vuelve al elemento que los abrió. Bloquear el scroll del body. El resto de la página queda con `inert`.
- **Botón de pedido:** `aria-expanded` y `aria-controls="drawer-pedido"`.
- **Steppers:** grupo con `role="group"` y `aria-label="Cantidad de {nombre}"`; botones "Restar uno" / "Sumar uno"; el valor en un `<output aria-live="polite">`.
- **Imágenes:** `alt` = nombre del producto (+ " – vista 2" en la galería). Los íconos decorativos llevan `aria-hidden="true"`.
- **Teclado:** los chips y opciones de variante (radiogroup) se recorren con flechas; Tab entra y sale del grupo. La búsqueda tiene un `<label>` visualmente oculto: "Buscar productos".
- **Movimiento:** respetar `prefers-reduced-motion` (ver §2.6). La rotación de -2° de la etiqueta es estática, así que se mantiene.
- **Idioma:** `<html lang="es-AR">`.
- **Sin resultados:** "No encontramos productos para “{búsqueda}”." + botón "Limpiar búsqueda". Si hay una categoría activa, agregar "Buscar en todas las categorías".

---

## 8. Datos de ejemplo (reemplazables)

Fotos: `https://picsum.photos/seed/{seed}/800/800` (principal) y `{seed}-2`, `{seed}-3` para la galería. Miniaturas: `/400/400`. Para cambiar a fotos reales, completar `images: ["/img/..."]` en un producto; si `images` existe, tiene prioridad sobre `seed`.
`price` es un entero en ARS. Una variante puede sobrescribir el precio con `price`. `featured` define el orden por defecto (true primero; después, orden del array).

```json
{
  "categories": [
    { "id": "cocina",  "name": "Cocina" },
    { "id": "mate",    "name": "Mate" },
    { "id": "textil",  "name": "Textil" },
    { "id": "deco",    "name": "Deco" },
    { "id": "cuidado", "name": "Cuidado personal" }
  ],
  "products": [
    { "id": "mate-calabaza", "name": "Mate de calabaza forrado en cuero", "category": "mate", "price": 18500, "featured": true,
      "description": "Calabaza curada a mano, forrada en cuero vacuno con virola de alpaca. Listo para curar en casa.",
      "variants": [{ "name": "Color", "options": [{ "label": "Negro", "swatch": "#1E1E1E" }, { "label": "Suela", "swatch": "#9A5B2E" }] }],
      "seed": "jobe-mate", "stock": true },
    { "id": "bombilla-alpaca", "name": "Bombilla pico de loro de alpaca", "category": "mate", "price": 9800, "featured": true,
      "description": "Alpaca con filtro desmontable para limpiarla fácil. 16 cm.",
      "variants": [], "seed": "jobe-bombilla", "stock": true },
    { "id": "termo-acero", "name": "Termo de acero 1 L con pico cebador", "category": "mate", "price": 46900, "featured": true,
      "description": "Doble pared de acero inoxidable. Mantiene el agua caliente hasta 24 horas.",
      "variants": [{ "name": "Color", "options": [{ "label": "Verde", "swatch": "#2F5D46" }, { "label": "Negro", "swatch": "#1E1E1E" }, { "label": "Arena", "swatch": "#CDBB9A" }] }],
      "seed": "jobe-termo", "stock": true },
    { "id": "yerbera-lata", "name": "Set yerbera y azucarera de lata", "category": "mate", "price": 14200, "featured": false,
      "description": "Dos latas con tapa hermética, de 500 g cada una. Estampa de azulejos.",
      "variants": [], "seed": "jobe-yerbera", "stock": true },
    { "id": "sarten-hierro", "name": "Sartén de hierro fundido 26 cm", "category": "cocina", "price": 38500, "featured": true,
      "description": "Hierro fundido precurado. Sirve para hornalla, horno y parrilla.",
      "variants": [], "seed": "jobe-sarten", "stock": true },
    { "id": "tabla-algarrobo", "name": "Tabla de algarrobo para picada", "category": "cocina", "price": 21900, "featured": false,
      "description": "Madera maciza de algarrobo con canaleta para jugos. Terminación con aceite vegetal.",
      "variants": [{ "name": "Tamaño", "options": [{ "label": "30 × 20 cm" }, { "label": "40 × 25 cm", "price": 28900 }] }],
      "seed": "jobe-tabla", "stock": true },
    { "id": "frascos-vidrio", "name": "Frascos de vidrio con tapa de bambú (x3)", "category": "cocina", "price": 16700, "featured": false,
      "description": "Tres frascos de 800 ml con cierre hermético para guardar legumbres, café o galletitas.",
      "variants": [], "seed": "jobe-frascos", "stock": true },
    { "id": "set-cuchillos", "name": "Set de cuchillos de cocina (x3)", "category": "cocina", "price": 32400, "featured": false,
      "description": "Cuchillo de chef, santoku y para verduras. Acero inoxidable con mango de madera.",
      "variants": [], "seed": "jobe-cuchillos", "stock": true },
    { "id": "repasador-waffle", "name": "Repasador de algodón waffle", "category": "textil", "price": 4500, "featured": false,
      "description": "100% algodón, de 50 × 70 cm. Absorbe bien y seca rápido.",
      "variants": [{ "name": "Color", "options": [{ "label": "Crudo", "swatch": "#E9E2D2" }, { "label": "Gris", "swatch": "#8A8F98" }, { "label": "Azul", "swatch": "#2B44D6" }] }],
      "seed": "jobe-repasador", "stock": true },
    { "id": "manta-telar", "name": "Manta tejida en telar", "category": "textil", "price": 42000, "featured": true,
      "description": "Lana y algodón, de 130 × 170 cm. Tejida en telar con flecos en los bordes.",
      "variants": [{ "name": "Color", "options": [{ "label": "Natural", "swatch": "#DCD3C1" }, { "label": "Gris topo", "swatch": "#6E6660" }] }],
      "seed": "jobe-manta", "stock": true },
    { "id": "funda-almohadon", "name": "Funda de almohadón de lino", "category": "textil", "price": 9900, "featured": false,
      "description": "Lino lavado con cierre invisible, de 45 × 45 cm. No incluye relleno.",
      "variants": [{ "name": "Color", "options": [{ "label": "Crudo", "swatch": "#E9E2D2" }, { "label": "Oliva", "swatch": "#6B6B3A" }, { "label": "Tinta", "swatch": "#16213A" }] }],
      "seed": "jobe-almohadon", "stock": true },
    { "id": "maceta-ceramica", "name": "Maceta de cerámica esmaltada", "category": "deco", "price": 12800, "featured": false,
      "description": "Cerámica hecha a mano con plato incluido y agujero de drenaje.",
      "variants": [{ "name": "Tamaño", "options": [{ "label": "Chica (12 cm)" }, { "label": "Mediana (16 cm)", "price": 16500 }, { "label": "Grande (20 cm)", "price": 21000 }] }],
      "seed": "jobe-maceta", "stock": true },
    { "id": "vela-soja", "name": "Vela de soja en frasco de vidrio", "category": "deco", "price": 8900, "featured": true,
      "description": "Cera de soja con mecha de algodón. Dura unas 40 horas.",
      "variants": [{ "name": "Aroma", "options": [{ "label": "Lavanda" }, { "label": "Vainilla" }, { "label": "Limón y jengibre" }] }],
      "seed": "jobe-vela", "stock": true },
    { "id": "espejo-redondo", "name": "Espejo redondo con marco de madera", "category": "deco", "price": 34500, "featured": false,
      "description": "50 cm de diámetro. Marco de pino con colgador de cuero incluido.",
      "variants": [], "seed": "jobe-espejo", "stock": true },
    { "id": "jabon-artesanal", "name": "Jabón artesanal de glicerina", "category": "cuidado", "price": 3800, "featured": false,
      "description": "Jabón de 120 g hecho con aceites vegetales. Apto para piel sensible.",
      "variants": [{ "name": "Aroma", "options": [{ "label": "Avena" }, { "label": "Romero" }, { "label": "Carbón activado" }] }],
      "seed": "jobe-jabon", "stock": true },
    { "id": "toalla-algodon", "name": "Toallón de algodón peinado", "category": "cuidado", "price": 19500, "featured": false,
      "description": "Algodón peinado de 500 g/m², de 70 × 140 cm. Suave desde el primer lavado.",
      "variants": [{ "name": "Color", "options": [{ "label": "Blanco", "swatch": "#F7F7F5" }, { "label": "Gris", "swatch": "#8A8F98" }, { "label": "Verde salvia", "swatch": "#9CAF94" }] }],
      "seed": "jobe-toallon", "stock": true }
  ]
}
```

Notas sobre los datos:
- Clave de un renglón del pedido: `{id}|{opción1}|{opción2}`. La misma combinación suma cantidad y una combinación distinta crea otro renglón.
- Precio de un renglón: el `price` de la opción elegida si existe; si no, el `price` del producto. Si hay varias opciones con precio, gana la última que lo tenga.
- Conteos para los chips: Cocina 4, Mate 4, Textil 3, Deco 3, Cuidado personal 2. Total: 16.
