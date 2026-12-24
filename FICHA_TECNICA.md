# Ficha Técnica — Sound of Muzak

## 1. Resumen y versión actual

- **Nombre del producto:** Sound of Muzak (`discos-2027` en `package.json`)
- **Versión actual:** `0.1.0` (estructura de producción cerrada)
- **Propósito:** Archivo visual y sonoro de curaduría musical mensual por Gian Spinali.
- **URL en producción:** https://muzak.gianspinali.com
- **Repositorio:** `https://github.com/giancssc-droid/sound-of-muzak` (público, rama `main`)
- **Hosting y DNS:** Vercel (plan Hobby, proyecto `sound-of-muzak`) · `CNAME muzak` en Spaceship con SSL activo.
- **Variables de entorno en producción:** Ninguna. La app consume únicamente el snapshot estático `data/catalog.generated.json`.
- **Estado del catálogo:** Enero 2027 publicado (6 álbumes de la playlist `5d6ebzlNSaE5YCwyoqsA3Q`).

---

## 2. Stack y estructura de archivos

### Stack tecnológico
- **Framework:** Next.js `16.5.3` (App Router + Turbopack, SSG puro `○ /`, `cacheComponents: true`, `partialPrefetching: true`)
- **UI:** React `19.3.1` / React DOM `19.3.1`
- **Estilos:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Animaciones:** Framer Motion `^15.0.3`
- **Lenguaje y linting:** TypeScript `^5`, ESLint `^10`, `eslint-config-next` `16.5.3`
- **Colorimetría (solo en sync local):** `node-vibrant` `^4.0.4`
- **Tipografías:** `Instrument Serif`, `Inter`, `Geist Mono` (vía `next/font/google`)

### Estructura de archivos
```text
discos-2027/
├── data/
│   ├── curation.json            # Fuente editable (meses, playlists, reseñas)
│   └── catalog.generated.json   # Snapshot estático generado (único dato que lee la app)
├── scripts/
│   └── sync-spotify.mjs         # Sincronización Spotify Web API + iTunes Search + node-vibrant
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Fuentes, viewport, metadata & OpenGraph
│   │   ├── page.tsx             # Entrada principal
│   │   ├── globals.css          # Variables CSS, dark mode y utilidades
│   │   ├── icon.png             # Ícono principal (512×512)
│   │   ├── apple-icon.png       # Ícono iOS (180×180)
│   │   └── favicon.ico          # Favicon (32×32)
│   ├── components/
│   │   ├── ArchiveShell.tsx     # Contenedor principal, header, footer y modales lazy
│   │   ├── MonthTimeline.tsx    # Línea temporal .wav animada (Ene–Dic)
│   │   ├── SonicBarsStage.tsx   # Barras de álbumes (altura por duración, carrusel móvil)
│   │   ├── YearRecapView.tsx    # Vista Archivo 2027 (grid dinámico, espectro, décadas, artistas)
│   │   ├── AlbumDetailModal.tsx # Ficha del disco (Spotify + Apple Music + embed + tracklist)
│   │   ├── InfoModal.tsx        # Modal editorial "Info"
│   │   ├── AlbumCard.tsx        # [Legacy sin uso]
│   │   └── AlbumHero.tsx        # [Legacy sin uso]
│   ├── lib/
│   │   └── music.ts             # Cálculos puros del archivo y estadísticas
│   └── types/
│       └── music.ts             # Tipos TypeScript del catálogo
├── next.config.ts               # CSP, headers de seguridad, remotePatterns y Turbopack
├── package.json
├── .env.example                 # Plantilla de credenciales locales de Spotify
└── FICHA_TECNICA.md
```

---

## 3. Decisiones y reglas estrictas de diseño

### Paleta base y dinámica
- **Fondo base (`--bg-base`):** `#000000` (negro puro) con textura sutil de surcos concéntricos de vinilo mate a contraluz.
- **Superficies:** `--surface: #0c0c0e`, `--surface-elevated: #141418`.
- **Bordes sutiles:** `--border-subtle: rgba(255, 255, 255, 0.08)`.
- **Texto:** primario `#f4f4f2`, secundario/muted `#9a9aa6`.
- **Acentos dinámicos:** `--accent-bg`, `--accent-primary` y `--accent-glow` se calculan en tiempo real desde la paleta real extraída de la portada activa (`palette.dominant` / `palette.accent`).

### Tipografías
- **Display / editorial (`font-serif`):** `Instrument Serif` (normal e italic, peso `400`). Usada en titulares (`Archivo 2027`, `Contra la música de fondo`, títulos de discos y modales).
- **Cuerpo / UI (`font-sans`):** `Inter`.
- **Metadatos, navegación y datos tabulares (`font-mono`):** `Geist Mono` (siempre con `tabular-nums` en contadores y duraciones).

### Estilo visual y qué evitar
- **Estética serena y editorial:** animaciones sobrias (sin bucles infinitos ni saltos llamativos), respetando `MotionConfig reducedMotion="user"`.
- **Altura proporcional:** las barras de `SonicBarsStage` representan la duración real del álbum (`50%–68%`; la barra en foco se expande a `>= 72%` para evitar recortes).
- **Móvil:** carrusel horizontal táctil con `snap-x` donde entran 3 barras completas y un asomo de la 4ª.
- **Vista Archivo:** columnas dinámicas en escritorio (`3`, `4`, `5` o `6` por fila según cantidad de discos del mes) y espectro cromático con lectura al pasar/enfocar el cursor (sin muro de códigos hex).
- **Qué evitar:**
  - NO añadir gradientes púrpuras, glows excesivos, badges tipo "New ✨" ni texto con gradiente.
  - NO agregar filtros, contadores extra ni vistas adicionales no solicitadas.
  - NO usar colores artificiales fijos para los discos; todo color sale de `node-vibrant`.
  - NO romper la CSP ni cargar imágenes externas desde dominios distintos a `https://i.scdn.co`.

---

## 4. Flujo de actualización mensual

### Dónde van los archivos nuevos
- **Datos de la sesión:** carpeta `data/` (específicamente `data/curation.json` y el generado `data/catalog.generated.json`).
- **Portadas:** **no se suben archivos de imagen manualmente**. `scripts/sync-spotify.mjs` obtiene las URLs oficiales de Spotify (`https://i.scdn.co`), las cuales ya están autorizadas en la CSP y en `images.remotePatterns`.
- **Si alguna vez necesitas un asset estático local** (ej. un ícono o portada de respaldo): colócalo en `public/` (en minúsculas y `kebab-case`, p. ej. `portada-alterna.webp`), formato `.webp` o `.png`, peso recomendado `< 200 KB` (iconos en `src/app/` como `icon.png` 512×512).

### Convención de nombres y formato
- **Meses en `data/curation.json`:** `month` numérico (`1` a `12`) y `label` con inicial mayúscula en español (`"Febrero"`, `"Marzo"`, etc.).
- **Reseñas:** máximo **4 líneas** (idealmente 1 a 2 líneas cortas, en la voz editorial de Gian Spinali) para que la altura del modal `AlbumDetailModal` (`max-w-[860px]`, `lg:h-[min(650px,92vh)]`, `line-clamp-4`) nunca salte al navegar entre discos. Indexadas por el **Spotify Album ID** exacto.
- **Álbum destacado:** `featuredAlbumId` debe coincidir con uno de los IDs incluidos en la playlist del mes.
- **Cantidad recomendada:** curaduría de 3 a 6 discos por mes (el grid de escritorio se adapta automáticamente).

### Qué archivo(s) se editan
Solo necesitas editar **`data/curation.json`** agregando un objeto nuevo al arreglo `"months"`. Luego el script actualiza automáticamente **`data/catalog.generated.json`**.

Ejemplo mínimo válido de nueva entrada en `data/curation.json`:
```json
{
  "month": 2,
  "label": "Febrero",
  "spotifyPlaylistId": "ID_DE_LA_PLAYLIST_DE_SPOTIFY",
  "featuredAlbumId": "ID_DEL_ALBUM_DESTACADO",
  "reviews": {
    "ID_DEL_ALBUM_1": "Reseña breve de 1 a 2 líneas en tono personal.",
    "ID_DEL_ALBUM_2": "Reseña breve de 1 a 2 líneas en tono personal."
  }
}
```

### Qué archivos NO se deben tocar en una carga rutinaria
Para mantener estable la estructura cerrada, no modifiques:
- `src/app/globals.css` (estilos y variables globales)
- `src/app/layout.tsx` (fuentes, viewport y metadatos base)
- `src/components/ArchiveShell.tsx` (navegación, cabecera, pie de página y modales)
- `src/components/MonthTimeline.tsx` (línea de tiempo `.wav`)
- `next.config.ts` (seguridad, CSP y configuración de imágenes)

### Pasos para verificar y desplegar
1. Editar `data/curation.json` añadiendo el nuevo mes (con sus reseñas y `featuredAlbumId`).
2. Ejecutar la sincronización (requiere conexión a internet y `.env.local` con credenciales de Spotify):
   ```powershell
   npm.cmd run sync
   ```
   Esto regenera `data/catalog.generated.json` con metadatos, duraciones, tracklist, paleta y links de Apple Music.
3. Verificar lint, tipos y build de producción:
   ```powershell
   npm.cmd run lint
   npx.cmd tsc --noEmit
   npm.cmd run build
   ```
4. Probar localmente si deseas revisar visualmente antes de publicar:
   ```powershell
   npm.cmd run dev
   ```
5. Subir **únicamente** `data/curation.json` y `data/catalog.generated.json` a la rama `main` de `giancssc-droid/sound-of-muzak`. Vercel desplegará automáticamente en `https://muzak.gianspinali.com`.
   - **Recordatorio:** nunca subir `.env.local` ni credenciales.

---

## 5. Pendientes para futuras versiones

- **Match de Apple Music en `scripts/sync-spotify.mjs`:** filtrar `collectionType === "Album"` y coincidencia aproximada de cantidad de tracks para evitar enlazar un single en lugar del disco completo (ej. *Trying Times* de James Blake).
- **Pluralización en cabecera (`src/components/ArchiveShell.tsx`):** mostrar `"1 sesión"` en singular cuando `catalog.months.length === 1` en lugar de `"1 sesiones"`.
- **Limpieza de código/assets heredados** (ver auditoría previa, pendiente de aprobación antes de borrar):
  - Componentes sin uso: `src/components/AlbumCard.tsx` y `src/components/AlbumHero.tsx`.
  - SVGs de plantilla y portadas demo en `public/`: `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` y `public/covers/*`.
- **Dominio raíz `gianspinali.com`:** pendiente conectar el portafolio personal (`Gian-Spinali`) a Vercel y configurar los registros raíz en Spaceship.
