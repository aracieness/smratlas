import { STAGES } from "@/data";
import type { Project } from "@/types/smr";
import { getProjectsByDesign } from "@/lib/data";

/** Stage groups from furthest along to earliest. */
export const RANK = ["operating", "commissioning", "construction", "licensing", "siting", "announced"];

/** Active projects that use the design, furthest along first. */
export const activeProjects = (designSlug: string): Project[] =>
  getProjectsByDesign(designSlug)
    .filter((p) => STAGES[p.stage].kpiGroup !== "inactive")
    .sort((a, b) => RANK.indexOf(STAGES[a.stage].kpiGroup) - RANK.indexOf(STAGES[b.stage].kpiGroup));
