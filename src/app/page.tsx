import { ArchiveShell } from "@/components/ArchiveShell";
import { getAlbumDurationMinutes } from "@/lib/music";
import type { CatalogSnapshot } from "@/types/music";
import catalogData from "../../data/catalog.generated.json";

const rawCatalog = catalogData as CatalogSnapshot;

const catalog: CatalogSnapshot = {
  ...rawCatalog,
  months: rawCatalog.months.map((month) => ({
    ...month,
    albums: month.albums.map((album) => ({
      ...album,
      durationMinutes: getAlbumDurationMinutes(album) ?? undefined,
      tracks: [],
    })),
  })),
};

export default function Home() {
  return <ArchiveShell catalog={catalog} />;
}
