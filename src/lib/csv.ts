import { rowsToCsv } from "@/lib/rows-core";
import { toRow } from "@/lib/rows";
import type { Project } from "@/types/smr";

/** Server-side CSV of projects (same columns as the client-side filtered export). */
export const projectsToCsv = (projects: Project[]) => rowsToCsv(projects.map(toRow));
