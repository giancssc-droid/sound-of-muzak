import type { CatalogSnapshot, HydratedAlbum } from "@/types/music";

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
 * Calcula la duración total de un álbum en minutos, usando el valor
 * precalculado en servidor o sumando los tracks si están presentes.
 */
export function getAlbumDurationMinutes(album: HydratedAlbum): number | null {
  if (typeof album.durationMinutes === "number" && album.durationMinutes > 0) {
    return album.durationMinutes;
  }
  const totalMs = album.tracks.reduce((sum, track) => sum + track.durationMs, 0);
  if (totalMs <= 0) return null;
  return Math.round(totalMs / 60_000);
}

/**
 * Calcula estadísticas anuales sobre el snapshot estático generado por Node.js.
 */
export function computeYearRecap(catalog: CatalogSnapshot): YearRecapStats {
  const albums: (HydratedAlbum & { monthLabel: string })[] = [];
  let totalTracks = 0;
  let totalMinutes = 0;
  const decadeMap = new Map<string, number>();
  const artistMap = new Map<string, number>();

  for (const month of catalog.months) {
    for (const album of month.albums) {
      albums.push({ ...album, monthLabel: month.label });
      totalTracks += album.totalTracks;
      totalMinutes += getAlbumDurationMinutes(album) ?? 0;

      const decadeLabel = `${Math.floor(album.releaseYear / 10) * 10}s`;
      decadeMap.set(decadeLabel, (decadeMap.get(decadeLabel) ?? 0) + 1);
      artistMap.set(album.artist, (artistMap.get(album.artist) ?? 0) + 1);
    }
  }

  const totalAlbums = albums.length;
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
