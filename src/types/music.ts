export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface CuratedAlbumEntry {
  spotifyAlbumId: string;
  featured?: boolean;
  review: string;
  favoriteTrack: string;
  appleMusicUrl?: string;
  youtubeMusicUrl?: string;
}

export interface CuratedMonth {
  month: MonthNumber;
  label: string;
  /** Lista manual de discos (opcional si usas spotifyPlaylistId) */
  entries?: CuratedAlbumEntry[];
  /** Playlist pública de Spotify: 1 canción por disco */
  spotifyPlaylistId?: string;
  /** Opcional: elegir qué álbum de la playlist es el destacado */
  featuredAlbumId?: string;
  /** Opcional: reseñas por spotifyAlbumId para discos traídos de playlist */
  reviews?: Record<string, string>;
}

export interface CurationFile {
  year: number;
  months: CuratedMonth[];
}

export interface AlbumPalette {
  dominant: string;
  accent: string;
  muted: string;
}

export interface HydratedTrack {
  number: number;
  name: string;
  durationMs: number;
}

export interface HydratedAlbum extends CuratedAlbumEntry {
  title: string;
  artist: string;
  releaseYear: number;
  coverUrl: string;
  spotifyUrl: string;
  appleMusicUrl?: string;
  youtubeMusicUrl?: string;
  previewUrl?: string;
  totalTracks: number;
  durationMinutes?: number;
  tracks: HydratedTrack[];
  palette: AlbumPalette;
}

export interface HydratedMonth {
  month: MonthNumber;
  label: string;
  albums: HydratedAlbum[];
}

export interface CatalogSnapshot {
  year: number;
  generatedAt: string;
  months: HydratedMonth[];
}
