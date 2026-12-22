import type { CatalogSnapshot, HydratedAlbum } from "@/types/music";

/**
 * Convierte milisegundos de Spotify a formato legible "m:ss".
 */
export function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const FEAT_RE = /\s*\(feat\.[^)]*\)/g;
const SLASH_RE = /\s*\/\s*/g;
const WHITESPACE_RE = /\s+/g;

/**
 * Normaliza un nombre de canción para comparar sin importar
 * espacios extra, mayúsculas o sufijos "(feat. ...)".
 */
function normalizeTrackName(name: string): string {
  return name
    .toLowerCase()
    .replaceAll(FEAT_RE, "")
    .replaceAll(SLASH_RE, "/")
    .replaceAll(WHITESPACE_RE, " ")
    .trim();
}

export function isFavoriteTrack(
  trackName: string,
  favoriteTrack: string,
): boolean {
  const a = normalizeTrackName(trackName);
  const b = normalizeTrackName(favoriteTrack);
  return a === b || a.startsWith(`${b} `);
}

export interface DecadeStat {
  decade: string;
  count: number;
  percentage: number;
}

export interface ArtistStat {
  artist: string;
  count: number;
}

export interface YearRecapStats {
  totalAlbums: number;
  publishedMonths: number;
  totalTracks: number;
  totalDurationLabel: string;
  decades: DecadeStat[];
  artists: ArtistStat[];
  albums: (HydratedAlbum & { monthLabel: string })[];
}

/**
 * Calcula estadísticas anuales usando .flatMap(), .reduce() y .sort()
 * sobre el snapshot estático generado por Node.js.
 */
export function computeYearRecap(catalog: CatalogSnapshot): YearRecapStats {
  const albums: (HydratedAlbum & { monthLabel: string })[] = [];
  let totalTracks = 0;
  let totalMs = 0;
  const decadeMap = new Map<string, number>();
  const artistMap = new Map<string, number>();

  for (const month of catalog.months) {
    for (const album of month.albums) {
      albums.push({ ...album, monthLabel: month.label });
      totalTracks += album.totalTracks;
      for (const track of album.tracks) {
        totalMs += track.durationMs;
      }

      const decadeLabel = `${Math.floor(album.releaseYear / 10) * 10}s`;
      decadeMap.set(decadeLabel, (decadeMap.get(decadeLabel) ?? 0) + 1);
      artistMap.set(album.artist, (artistMap.get(album.artist) ?? 0) + 1);
    }
  }

  const totalAlbums = albums.length;
  const totalMinutes = Math.round(totalMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const totalDurationLabel = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  const decades = Array.from(decadeMap.entries())
    .toSorted(([a], [b]) => Number(a.slice(0, 4)) - Number(b.slice(0, 4)))
    .map(([decade, count]) => ({
      decade,
      count,
      percentage: totalAlbums > 0 ? Math.round((count / totalAlbums) * 100) : 0,
    }));

  const artists = Array.from(artistMap.entries())
    .map(([artist, count]) => ({ artist, count }))
    .toSorted((a, b) => b.count - a.count || a.artist.localeCompare(b.artist));

  return {
    totalAlbums,
    publishedMonths: catalog.months.length,
    totalTracks,
    totalDurationLabel,
    decades,
    artists,
    albums,
  };
}
