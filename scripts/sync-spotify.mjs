/**
 * Script de sincronización con Spotify Web API (Node.js)
 * ----------------------------------------------------
 * Cómo se usa:
 *   npm.cmd run sync
 *
 * Qué hace paso a paso:
 *   1. Lee tus credenciales de .env.local (nunca se suben a Git).
 *   2. Lee tu lista editable en data/curation.json.
 *   3. Pide un token temporal a Spotify (flujo OAuth Client Credentials).
 *   4. Consulta cada álbum con GET /v1/albums/{id}.
 *   5. Extrae la paleta de colores real de cada portada con node-vibrant.
 *   6. Guarda el snapshot estático en data/catalog.generated.json.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Vibrant } from "node-vibrant/node";

const ROOT_DIR = process.cwd();
const CURATION_PATH = path.join(ROOT_DIR, "data", "curation.json");
const OUTPUT_PATH = path.join(ROOT_DIR, "data", "catalog.generated.json");

const DEFAULT_PALETTE = {
  dominant: "#1f2937",
  accent: "#94a3b8",
  muted: "#e2e8f0",
};

const FETCH_TIMEOUT_MS = 10_000;
const SPOTIFY_ID_RE = /^[A-Za-z0-9]+$/;

function assertSpotifyId(value, label) {
  const str = String(value ?? "").trim();
  if (!SPOTIFY_ID_RE.test(str)) {
    throw new Error(`ID de Spotify inválido para ${label}: "${value}"`);
  }
  return str;
}

function safeHttpsUrl(raw, allowedHosts) {
  if (!raw) return undefined;
  try {
    const parsed = new URL(String(raw));
    if (parsed.protocol !== "https:") return undefined;
    if (allowedHosts && !allowedHosts.includes(parsed.hostname)) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * 1) Pide un token de acceso temporal usando Client Credentials.
 */
async function getSpotifyToken(clientId, clientSecret) {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64",
  );

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `No se pudo obtener token de Spotify (HTTP ${response.status}): ${detail}`,
    );
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * 2) Consulta un álbum individual en Spotify.
 *    (Evitamos el endpoint masivo ?ids=... porque Spotify restringió
 *    consultas en lote en Development Mode.)
 */
async function fetchAlbum(albumId, token) {
  const safeId = assertSpotifyId(albumId, "álbum");
  const response = await fetch(`https://api.spotify.com/v1/albums/${safeId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (response.status === 403) {
    const detail = await response.text();
    throw new Error(
      `Spotify respondió 403 para el álbum ${albumId}. ` +
        `Revisa que tu cuenta sea Premium y esté en Development Mode activo.\n` +
        `Detalle: ${detail}`,
    );
  }

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Error consultando el álbum ${albumId} (HTTP ${response.status}): ${detail}`,
    );
  }

  return response.json();
}

/**
 * 2b) Lee una playlist pública de Spotify usando el endpoint vigente /items
 *     (en 2026 /tracks devuelve 403 en Development Mode, /items devuelve 200).
 *     Convierte cada canción en una entrada de disco (1 entrada por álbum único)
 *     usando esa canción como Track clave automático.
 */
async function fetchPlaylistEntries(month, token) {
  const safePlaylistId = assertSpotifyId(month.spotifyPlaylistId, "playlist");
  const response = await fetch(
    `https://api.spotify.com/v1/playlists/${safePlaylistId}/items?limit=50`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Error leyendo la playlist ${month.spotifyPlaylistId} (HTTP ${response.status}): ${detail}`,
    );
  }

  const data = await response.json();
  const seenAlbumIds = new Set();
  const entries = [];

  for (const wrapper of data.items ?? []) {
    const track = wrapper.item ?? wrapper.track;
    const albumId = track?.album?.id;
    if (!albumId || seenAlbumIds.has(albumId)) continue;

    seenAlbumIds.add(albumId);
    const isFeatured = month.featuredAlbumId
      ? albumId === month.featuredAlbumId
      : entries.length === 0;

    entries.push({
      spotifyAlbumId: albumId,
      featured: isFeatured,
      favoriteTrack: track.name,
      review:
        month.reviews?.[albumId] ??
        `Agregado desde tu playlist de ${month.label}. Escribe tu reseña en data/curation.json cuando quieras.`,
    });
  }

  return entries;
}

/**
 * 3) Descarga la portada en memoria y extrae los colores dominantes.
 */
async function extractPalette(coverUrl) {
  const safeCover = safeHttpsUrl(coverUrl, ["i.scdn.co"]);
  if (!safeCover) return DEFAULT_PALETTE;

  try {
    const response = await fetch(safeCover, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return DEFAULT_PALETTE;

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const palette = await Vibrant.from(buffer).getPalette();

    return {
      dominant:
        palette.DarkVibrant?.hex ??
        palette.DarkMuted?.hex ??
        DEFAULT_PALETTE.dominant,
      accent:
        palette.Vibrant?.hex ?? palette.Muted?.hex ?? DEFAULT_PALETTE.accent,
      muted:
        palette.LightVibrant?.hex ??
        palette.LightMuted?.hex ??
        DEFAULT_PALETTE.muted,
    };
  } catch (error) {
    console.warn(`  ! No se pudo extraer paleta de ${coverUrl}:`, error.message);
    return DEFAULT_PALETTE;
  }
}

/**
 * 3b) Busca la URL directa del álbum en Apple Music / iTunes (API pública, sin clave).
 *     Si la búsqueda por álbum falla (p. ej. títulos con "//"), hace fallback por track clave.
 */
async function fetchAppleMusicUrl(
  title,
  artist,
  expectedTrackCount = 0,
  favoriteTrack = "",
) {
  const cleanTitle = String(title).replace(/[\/\\]+/g, " ").trim();
  const normalizeAppleUrl = (raw) => {
    if (!raw) return undefined;
    const normalized = String(raw)
      .replace(/^http:\/\//i, "https://")
      .replace(/^https:\/\/itunes\.apple\.com\//i, "https://music.apple.com/");
    return safeHttpsUrl(normalized, ["music.apple.com"]);
  };

  try {
    const query = encodeURIComponent(`${cleanTitle} ${artist}`);
    const response = await fetch(
      `https://itunes.apple.com/search?term=${query}&entity=album&limit=8`,
      { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );
    if (response.ok) {
      const data = await response.json();
      const candidates = (data.results ?? []).filter(
        (item) => item.collectionViewUrl,
      );
      if (candidates.length > 0) {
        const fullAlbums = candidates.filter(
          (item) =>
            (item.trackCount ?? 0) > 1 &&
            !/\s-\s*single$/i.test(String(item.collectionName ?? "")),
        );
        const pool = fullAlbums.length > 0 ? fullAlbums : candidates;
        const match =
          expectedTrackCount > 1
            ? pool.toSorted(
                (a, b) =>
                  Math.abs((a.trackCount ?? 0) - expectedTrackCount) -
                  Math.abs((b.trackCount ?? 0) - expectedTrackCount),
              )[0]
            : pool[0];
        const url = normalizeAppleUrl(match?.collectionViewUrl);
        if (url) return url;
      }
    }

    // Fallback: buscar por track clave y resolver el álbum real por collectionId
    if (favoriteTrack) {
      const songQuery = encodeURIComponent(`${favoriteTrack} ${artist}`);
      const songRes = await fetch(
        `https://itunes.apple.com/search?term=${songQuery}&entity=song&limit=10`,
        { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
      );
      if (songRes.ok) {
        const songData = await songRes.json();
        const titleLower = String(title).trim().toLowerCase();
        const songMatch = (songData.results ?? []).find(
          (item) =>
            item.collectionId &&
            (String(item.collectionName ?? "").trim().toLowerCase() ===
              titleLower ||
              ((item.trackCount ?? 0) > 1 &&
                !/\s-\s*single$/i.test(String(item.collectionName ?? "")))),
        );
        if (songMatch?.collectionId) {
          const lookupRes = await fetch(
            `https://itunes.apple.com/lookup?id=${encodeURIComponent(String(songMatch.collectionId))}`,
            { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
          );
          if (lookupRes.ok) {
            const lookupData = await lookupRes.json();
            const albumUrl = normalizeAppleUrl(
              lookupData.results?.[0]?.collectionViewUrl,
            );
            if (albumUrl) return albumUrl;
          }
        }
      }
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * 3c) Busca un preview de 30s del track clave en iTunes Search API (pública, sin clave).
 */
async function fetchTrackPreviewUrl(trackName, artist) {
  const query = encodeURIComponent(`${trackName} ${artist}`);
  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${query}&entity=song&limit=5`,
      { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );
    if (!response.ok) return undefined;
    const data = await response.json();
    const target = trackName.trim().toLowerCase();
    const results = (data.results ?? []).filter((item) => item.previewUrl);
    const exact = results.find(
      (item) => String(item.trackName ?? "").trim().toLowerCase() === target,
    );
    return safeHttpsUrl((exact ?? results[0])?.previewUrl, [
      "audio-ssl.itunes.apple.com",
    ]);
  } catch {
    return undefined;
  }
}

/**
 * 3d) Busca la URL directa del álbum en YouTube Music (sin API key, filtro de álbumes).
 */
async function fetchYouTubeMusicUrl(title, artist) {
  try {
    const response = await fetch(
      "https://music.youtube.com/youtubei/v1/search?prettyPrint=false",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://music.youtube.com",
          "User-Agent": "Mozilla/5.0",
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: "WEB_REMIX",
              clientVersion: "1.20260101.01.00",
              hl: "en",
              gl: "US",
            },
          },
          query: `${title} ${artist}`,
          params: "EgWKAQIYAWoKEAkQChADEAUQBA%3D%3D",
        }),
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );
    if (!response.ok) return undefined;
    const text = await response.text();
    const playlistId = text.match(/"playlistId":"(OLAK5uy_[A-Za-z0-9_-]+)"/)?.[1];
    if (!playlistId) return undefined;
    return safeHttpsUrl(
      `https://music.youtube.com/playlist?list=${playlistId}`,
      ["music.youtube.com"],
    );
  } catch {
    return undefined;
  }
}

/**
 * 4) Flujo principal.
 */
async function main() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error("\nFaltan credenciales de Spotify en .env.local");
    console.error("Pasos:");
    console.error("  1. Copia .env.example como .env.local");
    console.error("  2. Pega tu SPOTIFY_CLIENT_ID y SPOTIFY_CLIENT_SECRET");
    console.error("  3. Vuelve a ejecutar: npm.cmd run sync\n");
    process.exit(1);
  }

  console.log("Leyendo data/curation.json...");
  const rawCuration = await readFile(CURATION_PATH, "utf-8");
  const curation = JSON.parse(rawCuration);

  console.log("Obteniendo token de Spotify...");
  const token = await getSpotifyToken(clientId, clientSecret);

  const hydratedMonths = [];

  for (const month of curation.months) {
    console.log(`\nSincronizando ${month.label} ${curation.year}...`);
    const entries = month.spotifyPlaylistId
      ? await fetchPlaylistEntries(month, token)
      : (month.entries ?? []);

    if (month.spotifyPlaylistId) {
      console.log(
        `  · Playlist ${month.spotifyPlaylistId}: ${entries.length} discos únicos encontrados.`,
      );
    }

    const albums = [];

    for (const entry of entries) {
      const safeAlbumId = assertSpotifyId(entry.spotifyAlbumId, "álbum");
      const spotifyAlbum = await fetchAlbum(safeAlbumId, token);
      const coverUrl =
        safeHttpsUrl(spotifyAlbum.images?.[0]?.url, ["i.scdn.co"]) ?? "";
      const artist =
        spotifyAlbum.artists?.map((a) => a.name).join(", ") ?? "Artista";
      const releaseYear = Number(
        String(spotifyAlbum.release_date ?? "").slice(0, 4),
      );
      const tracks = (spotifyAlbum.tracks?.items ?? []).map((track) => ({
        number: track.track_number,
        name: track.name,
        durationMs: track.duration_ms,
      }));

      // Avisa si el track clave escrito en curation.json no coincide exactamente
      const trackMatch = tracks.some(
        (t) =>
          t.name.trim().toLowerCase() ===
          entry.favoriteTrack.trim().toLowerCase(),
      );
      if (!trackMatch) {
        console.warn(
          `  ! Aviso: "${entry.favoriteTrack}" no coincide exacto con el tracklist de "${spotifyAlbum.name}".`,
        );
      }

      console.log(`  · Extrayendo paleta de "${spotifyAlbum.name}"...`);
      const [palette, appleMusicUrl, youtubeMusicUrl, previewUrl] =
        await Promise.all([
          extractPalette(coverUrl),
          entry.appleMusicUrl
            ? Promise.resolve(
                safeHttpsUrl(entry.appleMusicUrl, ["music.apple.com"]),
              )
            : fetchAppleMusicUrl(
                spotifyAlbum.name,
                artist,
                spotifyAlbum.total_tracks ?? tracks.length,
                entry.favoriteTrack,
              ),
          entry.youtubeMusicUrl
            ? Promise.resolve(
                safeHttpsUrl(entry.youtubeMusicUrl, [
                  "music.youtube.com",
                  "www.youtube.com",
                  "youtube.com",
                ]),
              )
            : fetchYouTubeMusicUrl(spotifyAlbum.name, artist),
          fetchTrackPreviewUrl(entry.favoriteTrack, artist),
        ]);

      albums.push({
        spotifyAlbumId: entry.spotifyAlbumId,
        featured: Boolean(entry.featured),
        review: entry.review,
        favoriteTrack: entry.favoriteTrack,
        title: spotifyAlbum.name,
        artist,
        releaseYear: Number.isFinite(releaseYear) ? releaseYear : curation.year,
        coverUrl,
        spotifyUrl:
          safeHttpsUrl(spotifyAlbum.external_urls?.spotify, [
            "open.spotify.com",
          ]) ?? `https://open.spotify.com/album/${safeAlbumId}`,
        ...(appleMusicUrl ? { appleMusicUrl } : {}),
        ...(youtubeMusicUrl ? { youtubeMusicUrl } : {}),
        ...(previewUrl ? { previewUrl } : {}),
        totalTracks: spotifyAlbum.total_tracks ?? tracks.length,
        tracks,
        palette,
      });
    }

    hydratedMonths.push({
      month: month.month,
      label: month.label,
      albums,
    });
  }

  const snapshot = {
    year: curation.year,
    generatedAt: new Date().toISOString(),
    months: hydratedMonths,
  };

  await writeFile(OUTPUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf-8");
  console.log(`\nListo: guardado en data/catalog.generated.json`);
}

main().catch((error) => {
  console.error("\nError en la sincronización:");
  console.error(error.message);
  process.exit(1);
});
