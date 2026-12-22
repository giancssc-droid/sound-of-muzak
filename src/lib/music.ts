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

/**
 * Normaliza un nombre de canción para comparar sin importar
 * espacios extra, mayúsculas o sufijos "(feat. ...)".
 */
function normalizeTrackName(name: string): string {
  return name
    .toLowerCase()
    .replaceAll(/\s*\(feat\.[^)]*\)/g, "")
    .replaceAll(/\s*\/\s*/g, "/")
    .replaceAll(/\s+/g, " ")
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
  const albums = catalog.months.flatMap((month) =>
    month.albums.map((album) => ({ ...album, monthLabel: month.label })),
  );

  const totalAlbums = albums.length;
  const totalTracks = albums.reduce((sum, album) => sum + album.totalTracks, 0);
  const totalMs = albums.reduce(
    (sum, album) =>
      sum + album.tracks.reduce((trackSum, track) => trackSum + track.durationMs, 0),
    0,
  );

  const totalMinutes = Math.round(totalMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const totalDurationLabel = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  const decadeMap = albums.reduce<Record<string, number>>((acc, album) => {
    const decadeStart = Math.floor(album.releaseYear / 10) * 10;
    const label = `${decadeStart}s`;
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});

  const decades = Object.entries(decadeMap)
    .sort(([a], [b]) => Number(a.slice(0, 4)) - Number(b.slice(0, 4)))
    .map(([decade, count]) => ({
      decade,
      count,
      percentage: totalAlbums > 0 ? Math.round((count / totalAlbums) * 100) : 0,
    }));

  const artistMap = albums.reduce<Record<string, number>>((acc, album) => {
    acc[album.artist] = (acc[album.artist] ?? 0) + 1;
    return acc;
  }, {});

  const artists = Object.entries(artistMap)
    .map(([artist, count]) => ({ artist, count }))
    .sort((a, b) => b.count - a.count || a.artist.localeCompare(b.artist));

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
