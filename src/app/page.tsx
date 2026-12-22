import { ArchiveShell } from "@/components/ArchiveShell";
import type { CatalogSnapshot } from "@/types/music";
import catalogData from "../../data/catalog.generated.json";

const catalog = catalogData as CatalogSnapshot;

export default function Home() {
  return <ArchiveShell catalog={catalog} />;
}
