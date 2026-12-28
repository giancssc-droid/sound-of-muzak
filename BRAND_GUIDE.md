# BRAND_GUIDE.md — Sound of Muzak (`discos-2027`)

Guía de marca e identidad visual extraída directamente del código fuente, hojas de estilo (`src/app/globals.css`), configuración de fuentes (`src/app/layout.tsx`) y componentes de **Sound of Muzak** (`muzak.gianspinali.com`).

---

## 1. Identidad y Tono

- **Proyecto y Autoría:** **Sound of Muzak** (`Sound of Muzak · 2027`), curaduría musical personal creada por **Gian Spinali** con enlace de autoría a [`gianspinali.com`](https://gianspinali.com).
- **Propósito reflejado en los textos:** Este proyecto no promociona servicios comerciales (como diseño gráfico, branding o desarrollo front-end), sino una **curaduría musical editorial mensual** contra la escucha pasiva:
  - *Meta description:* `"Contra la música de fondo. Discos elegidos a mano cada mes por Gian Spinali."`
  - *Manifiesto (`InfoModal.tsx`):* `"Primero fue un blog en WordPress donde subía discos. Luego unos años de selector. Ahora es simplemente el sitio donde dejo los álbumes que más me gustaron cada mes."`
  - *Claim principal (`SonicBarsStage.tsx`):* `"Contra la música de fondo"`
- **Personalidad visual:** Minimalista, nocturna, editorial y táctil. Evoca una sala de escucha en vinilo negro mate con surcos concéntricos sutiles (`repeating-radial-gradient`), tipografía serif de revista combinada con datos técnicos monoespaciados y acentos cromáticos vivos extraídos de cada portada.
- **Tono de comunicación:** Directo, personal, sin artificios ni lenguaje corporativo. Etiquetas breves en español (`"Sesión"`, `"Archivo"`, `"Selección mensual"`, `"Pick del mes"`, `"Notas del selector"`, `"Escúchalo en"`).

---

## 2. Paleta de Colores

### Colores base y neutros (Variables CSS en `src/app/globals.css`)

| Rol | HEX / RGBA | Variable CSS | Uso real en la web |
| :--- | :--- | :--- | :--- |
| **Fondo principal** | `#000000` | `--bg-base` / `--color-background` | Fondo global del `<body>`, `themeColor` del viewport, anillos (`ring-black`) de los nodos en `MonthTimeline`. |
| **Superficie base** | `#0c0c0e` | `--surface` / `--color-surface` | Tarjetas analíticas (`SpecCell`, espectro cromático, bloque por década y artistas) en `YearRecapView` (`bg-[var(--surface)]/85`). |
| **Superficie elevada** | `#141418` | `--surface-elevated` / `--color-surface-elevated` | Declarada en `:root` y `@theme inline` para elevación de superficies. |
| **Superficie modal (literal)** | `#0e0e0f` | *(sin variable CSS)* | Fondo de los modales `AlbumDetailModal` e `InfoModal`. |
| **Texto primario** | `#f4f4f2` | `--text-primary` / `--color-foreground` | Color base del `<body>`. En componentes se complementa con `text-zinc-100` (`#f4f4f5`) y `text-white` (`#ffffff`). |
| **Texto secundario / apagado** | `#9a9aa6` | `--text-muted` / `--color-muted` | Declarada en `:root` y `@theme inline`; en componentes se usa la escala `text-zinc-300` a `text-zinc-600`. |
| **Borde sutil** | `rgba(255, 255, 255, 0.08)` | `--border-subtle` | Declarada en `:root`; en componentes se usan opacidades de blanco entre `border-white/[0.06]` y `border-white/35`. |

### Colores dinámicos por álbum (`--accent-*`)

Cada disco inyecta su paleta extraída de la portada vía `node-vibrant` (`palette.dominant`, `palette.accent`, `palette.muted`) sobre `ArchiveShell.tsx`:

| Rol | Fallback en CSS / JS | Variable CSS | Uso real en la web |
| :--- | :--- | :--- | :--- |
| **Fondo de acento** | `#1f2937` | `--accent-bg` | Gradientes de cápsulas en `SonicBarsStage` y franjas de `YearRecapView` (`palette.dominant`). |
| **Acento primario** | `#e4e4e7` (`#94a3b8` en `sync-spotify.mjs`) | `--accent-primary` | Indicador circular del header, borde activo de `"Audio ON"`, onda `.wav` y playhead en `MonthTimeline`, punto indicador en `YearRecapView` y `AlbumDetailModal`. |
| **Glow de acento** | `rgba(148, 163, 184, 0.16)` | `--accent-glow` | Calculado dinámicamente como `${palette.accent}2b` en `ArchiveShell`. |

### Colores de marca personal (SVGs en `InfoModal.tsx`)

- **Isotipo 1 (M en capas):** `#8b4528` (capas base, `fillOpacity: 0.38`), `#bf6634` (`0.56`), `#de8a3f` (`0.68`), `#f2b259` (`0.82`).
- **Isotipo 2 (Óvalos + aguja):** Anillos de adentro hacia afuera en `#e5cf9c`, `#d9a45f`, `#cb7f44`, `#b35c36`, `#984331`, `#7d352a`; aguja `#e3ad68`; punto central `#ebd6a7`.
- **Isotipo 3 (Cruce azul/ámbar):** Grupo horizontal en `#c96f24`, `#b86a2a`, `#d97d2b`, `#d9893e`, `#f0a852`; grupo vertical en `#4da3c4`, `#5eb2d4`, `#7ec9e2`, `#a3ddee`, `#e6b87c`; punto central `#cdeef5`.

### Colores de acento en hover de plataformas (`AlbumDetailModal.tsx`)

- **Spotify:** `#1DB954` (`hover:border-[#1DB954]/60 hover:bg-[#1DB954]/15 hover:text-[#1DB954]`)
- **Apple Music:** `#FA243C` (`hover:border-[#FA243C]/60 hover:bg-[#FA243C]/15 hover:text-[#FA243C]`)
- **YouTube Music:** `#FF0000` (borde/fondo) y `#FF3333` (icono)

---

## 3. Tipografía

Configurada mediante `next/font/google` en `src/app/layout.tsx` (subset `latin`) y enlazada en `@theme inline` de `src/app/globals.css`:

| Rol | Familia | Variable CSS | Pesos / Estilos cargados | Uso en la interfaz |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Títulos** | `Instrument Serif` | `--font-instrument-serif` → `--font-serif` | `400` (`normal`, `italic`) | Títulos de álbumes, claim principal, título de `Archivo 2027`, modal `Info` y cifras de `SpecCell`. |
| **Cuerpo / UI** | `Inter` | `--font-inter` → `--font-sans` | Variable (default `400`, `500`) | Texto de reseñas, nombre de artista y cuerpo base del documento. |
| **Código / Etiquetas** | `Geist Mono` | `--font-geist-mono` → `--font-mono` | Variable (default `400`, `500`) | Navegación, botones, fechas, metadatos técnicos, línea de tiempo y etiquetas uppercase. |

### Escala, `line-height` y `letter-spacing` reales

| Elemento | Fuente | Tamaño (`font-size`) | `line-height` | `letter-spacing` | Peso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Título de archivo (`Archivo 2027`)** | `font-serif` | `48px` (`text-5xl`) → `60px` (`sm:text-6xl`) | `0.95` | `tracking-tight` (`-0.025em`) | `400` |
| **Claim principal (`Contra la música de fondo`)** | `font-serif` | `24px` (`text-2xl`) → `36px` (`sm:text-4xl`) | `leading-none` (`1`) | `tracking-tight` (`-0.025em`) | `400` |
| **Título modal `Info` (`Sound of Muzak`)** | `font-serif` | `36px` (`text-4xl`) | `leading-none` (`1`) | `tracking-tight` (`-0.025em`) | `400` |
| **Título de disco en modal / barra enfocada** | `font-serif` | `24px` (`text-2xl`) → `30px` (`sm:text-3xl`) | `leading-none` (`1`) | `tracking-tight` (`-0.025em`) | `400` |
| **Título de disco en tarjeta (`YearRecapView`)** | `font-serif` | `18px` (`text-lg`) | `leading-snug` (`1.375`) | normal | `400` |
| **Cuerpo / Reseña (`AlbumDetailModal`)** | `font-sans` | `13.5px` (`text-[13.5px]`) | `leading-relaxed` (`1.625`) | normal | `400` |
| **Cuerpo (`InfoModal`)** | `font-sans` | `14px` (`text-sm`) → `15px` (`sm:text-[15px]`) | `leading-relaxed` (`1.625`) | normal | `400` |
| **Nombre de artista** | `font-sans` | `14px` (`text-sm`) | normal | normal | `500` (`font-medium`) |
| **H1 marca superior (`Sound of Muzak · 2027`)** | `font-mono` | `11px` (`text-[11px]`) → `12px` (`sm:text-xs`) | normal | `tracking-wide` (`0.025em`) | `500` |
| **Botones / Tabs (`Sesión`, `Archivo`, `Audio ON`)** | `font-mono` | `11px` (`text-[11px]`) → `12px` (`sm:text-xs`) | normal | normal | `400` / `500` |
| **Micro-etiquetas (`Notas del selector`, `Reproducir álbum`)** | `font-mono` | `10px` (`text-[10px]`) | normal | `tracking-wider` (`0.05em`), `uppercase` | `400` |
| **Números y duraciones** | `font-mono` / `font-sans` | `10px`–`30px` | — | `tabular-nums` | `400` / `500` |

---

## 4. Logotipo e Isotipo / SVGs

### Ubicación de archivos de marca

- **Favicon e icono de app:** [src/app/icon.png](file:///d:/Proyectos/Personal/discos-2027/src/app/icon.png) y [src/app/apple-icon.png](file:///d:/Proyectos/Personal/discos-2027/src/app/apple-icon.png) (isotipo de la "M" en capas). *(También permanece [src/app/favicon.ico](file:///d:/Proyectos/Personal/discos-2027/src/app/favicon.ico) en `src/app/`).*
- **Open Graph / WhatsApp:** [src/app/opengraph-image.png](file:///d:/Proyectos/Personal/discos-2027/src/app/opengraph-image.png) (`1200×630` px) y [src/app/opengraph-image.alt.txt](file:///d:/Proyectos/Personal/discos-2027/src/app/opengraph-image.alt.txt).
- **Tríptico de marca personal (SVG inline):** Definido en [src/components/InfoModal.tsx](file:///d:/Proyectos/Personal/discos-2027/src/components/InfoModal.tsx) (`viewBox="0 0 120 120"` cada uno):
  1. **M translúcida en capas** (animación `.brand-breath`, ciclo `4.8s`).
  2. **Óvalos concéntricos con aguja vertical** (`.brand-ring` escalonado `0.22s`, ciclo `4.2s` + punto central `.brand-breath`).
  3. **Cruce de óvalos ámbar y azul-cian** (`.brand-cross` desfasado `-2.6s`, ciclo `5.2s` + punto central `.brand-breath`).
- **Onda `.wav` del selector mensual:** SVG procedural de `89` barras en `src/components/MonthTimeline.tsx` (`viewBox="0 0 1000 28"`, `preserveAspectRatio="none"`).
- **Logotipos de plataformas e iconos UI:** SVGs inline de `18×18px` (`viewBox="0 0 24 24"`) para Spotify, Apple Music y YouTube Music en `AlbumDetailModal.tsx`, y `14×14px` para el icono de altavoz en `ArchiveShell.tsx`.

### Reglas de uso, tamaños y variaciones

- **Tamaños mínimos observados:**
  - Isotipos SVG de marca personal: `w-[clamp(64px,16vw,88px)]` (`64px` mínimo en móvil, `88px` máximo en escritorio).
  - Iconos de plataformas: `18×18px` dentro de botones circulares de `40×40px` (`h-10 w-10`).
- **Protección de traducción automática:** Los nombres propios `"Sound of Muzak"` y `"Sound of Muzak · 2027"` llevan `translate="no"` en `ArchiveShell.tsx` e `InfoModal.tsx`.
- **Variaciones de color (fondo oscuro / claro):**
  - El sitio es exclusivamente **modo oscuro** (`color-scheme: dark`, fondo `#000000` y paneles `#0e0e0f`). Los isotipos SVG utilizan capas semitransparentes pensadas para sumar luminosidad sobre fondo negro puro. No existe variante oficial definida para fondo claro dentro del código.

---

## 5. Sistema UI y Componentes

### Radios de borde (`border-radius`)

- **`rounded-full` (`9999px`):** Cápsulas sonoras (`SonicBarsStage`), nodos del timeline (`MonthTimeline`), indicadores circulares de color, botones de plataformas y botón de cierre en `AlbumDetailModal`, barras de progreso en `YearRecapView` y botón `"Abrir ↗"`.
- **`rounded-2xl` (`16px`):** Paneles modales (`AlbumDetailModal`, `InfoModal`) y tarjetas de análisis (`YearRecapView`).
- **`rounded-xl` (`12px`):** Selector de vistas (`Sesión | Archivo`), botón de audio preview, portadas de álbumes en modales/archivo, contenedor del iframe de Spotify, `SpecCell` y espectro cromático.
- **`rounded-lg` (`8px`):** Tabs internos (`Sesión`, `Archivo`), chips móviles, botón de cierre `✕` de `InfoModal` y píldora del `favoriteTrack`.
- **`rounded-md` (`6px`):** Botones de mes en `MonthTimeline`.

### Sombras (`box-shadow`)

- **`shadow-2xl`:** Modales (`AlbumDetailModal`, `InfoModal`).
- **`shadow-xl`:** Miniatura de portada al enfocar barra (`SonicBarsStage`) y portada en `AlbumDetailModal`.
- **Sombra personalizada en cápsulas:** `0 16px 40px -16px rgba(0, 0, 0, 0.75)`.
- **Glow del indicador "Pick del mes":** `shadow-[0_0_8px_rgba(255,255,255,0.65)]`.

### Botones e interacciones (Default / Hover / Focus)

- **Segmented control (`Sesión` / `Archivo`):** Contenedor `border-white/10 bg-white/[0.04]`. Tab activo: `bg-zinc-100 text-zinc-950 font-medium`. Tab inactivo: `text-zinc-400 hover:text-zinc-100`.
- **Botón Audio Preview:**
  - *Default (OFF):* `border-white/15 bg-white/[0.04] text-zinc-200`, hover `hover:border-white/30 hover:text-white`.
  - *Activo (ON):* `bg-white/[0.08] text-zinc-100 font-medium` con borde tintado `${accent}99`.
- **Botones de plataforma (`Escúchalo en`):** `h-10 w-10 rounded-full border-white/15 bg-white/[0.06] text-zinc-100`, con hover específico por marca (Spotify verde, Apple Music rojo/rosa, YouTube Music rojo).
- **Botón cerrar modal:** `✕` en `InfoModal` (`h-8 w-8 rounded-lg`) y `AlbumDetailModal` (`h-9 w-9 rounded-full`), ambos con `border-white/14 bg-white/[0.03..0.04] hover:border-white/35 hover:text-white`.
- **Foco visible unificado:** `focus-visible:outline-2 focus-visible:outline-offset-2` (o `offset-4`) `focus-visible:outline-white`.

### Tarjetas, Modales y Grid / Espaciado

- **Contenedor principal (`ArchiveShell`):** `max-w-7xl mx-auto`, padding `px-4 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-6`. En vista `Sesión`, encaja en `lg:h-dvh lg:overflow-hidden` sin scroll vertical en escritorio.
- **Escenario de cápsulas (`SonicBarsStage`):**
  - *Móvil:* Carrusel horizontal con `snap-x snap-mandatory`, cápsulas de `w-[100px]`, altura `356px`, `gap-2.5`.
  - *Escritorio:* Flexbox horizontal centrado con `flexGrow` animado (`1` reposo, `2.4` enfocada, `0.72` hermanas) y altura proporcional a la duración del álbum (`50%`–`68%`, o `72%` al enfocar).
- **Vista Archivo (`YearRecapView`):**
  - Grilla de portadas adaptativa por fila completa en escritorio: `grid-cols-2 sm:grid-cols-3` y `lg:grid-cols-3 | 4 | 5 | 6` según cantidad de discos del mes.
  - Analítica inferior: `lg:grid-cols-[1fr_1.45fr]`, `gap-6`.
- **Modal de Ficha (`AlbumDetailModal`):** Proporción fija en escritorio `max-w-[860px]` × `lg:h-[min(650px,92vh)]`, grid `lg:grid-cols-12` (`lg:col-span-5` izquierda con reseña limitada a `line-clamp-4` + `min-h-[5.25rem]`, `lg:col-span-7` derecha con iframe de Spotify).
- **Modal Info (`InfoModal`):** `max-w-[540px]`, padding `p-6 sm:p-8`, backdrop `bg-black/82 backdrop-blur-sm`.

---

## 6. Estándar Técnico

- **Stack actual (`package.json`):**
  - **Framework:** Next.js `16.5.3` (App Router, `cacheComponents: true`, `partialPrefetching: true`, Turbopack).
  - **UI:** React `19.3.1` + TypeScript `^5`.
  - **Estilos:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack` `4.3.3`, `@import "tailwindcss"` + `@theme inline`).
  - **Animaciones:** Framer Motion `^15.0.3` optimizado con `<LazyMotion features={domAnimation} strict>` y `<MotionConfig reducedMotion="user">`, más `@keyframes` CSS puros para los isotipos SVG.
  - **Íconos:** SVGs inline propios (sin librerías externas de íconos).
  - **Pipeline de datos:** Script Node (`scripts/sync-spotify.mjs`) que sincroniza metadata de Spotify, extrae paletas con `node-vibrant` (`^4.0.4`) y genera el snapshot estático `data/catalog.generated.json`.
- **Accesibilidad, rendimiento y seguridad detectados:**
  - `lang="es"` en `<html>`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `role="tablist"` / `aria-selected`, `aria-pressed`, `aria-label` descriptivos y cierre con tecla `Escape`.
  - Respeto a preferencias del usuario: `<MotionConfig reducedMotion="user">` y `@media (prefers-reduced-motion: no-preference)` para animaciones CSS.
  - `tabular-nums` en contadores, años y duraciones; `touch-action: manipulation` en `button, a`.
  - Cabeceras de seguridad configuradas en `next.config.ts` (CSP estricta con `frame-src https://open.spotify.com` y `media-src https://audio-ssl.itunes.apple.com`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS en producción).
