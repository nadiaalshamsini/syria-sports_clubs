import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import type { Club } from "./types";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "clubs.json");

export function getClubs(): Club[] {
  const raw = readFileSync(dataFile, "utf8");
  return JSON.parse(raw) as Club[];
}

export function getPublicClubs(): Club[] {
  return getClubs()
    .filter((club) => club.published)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.ar.localeCompare(b.name.ar, "ar"));
}

export function getClubBySlug(slug: string): Club | undefined {
  return getPublicClubs().find((club) => club.slug === slug);
}

export function getClubById(id: string): Club | undefined {
  return getClubs().find((club) => club.id === id);
}

export function saveClubs(clubs: Club[]) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(dataFile, `${JSON.stringify(clubs, null, 2)}\n`, "utf8");
}
