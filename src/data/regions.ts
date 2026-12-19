import type { Country } from "@/types/smr";

/** World region per ISO code, for every country referenced by the dataset. */
export const REGION: Record<string, Country["region"]> = {
  US: "North America", CA: "North America", MX: "North America", PR: "North America", JM: "North America", SV: "North America",
  AR: "South America", BR: "South America", BO: "South America", CO: "South America", EC: "South America", PY: "South America",
  GB: "Europe", FR: "Europe", RO: "Europe", CZ: "Europe", PL: "Europe", EE: "Europe", SE: "Europe", NO: "Europe", UA: "Europe",
  FI: "Europe", CH: "Europe", NL: "Europe", SK: "Europe", BE: "Europe", DK: "Europe", IT: "Europe", AM: "Europe", BG: "Europe",
  GR: "Europe", HR: "Europe", HU: "Europe", LT: "Europe", LV: "Europe", RS: "Europe", SI: "Europe", RU: "Europe",
  CN: "Asia", UZ: "Asia", ID: "Asia", IN: "Asia", JP: "Asia", KR: "Asia", MM: "Asia", KZ: "Asia", KG: "Asia", LK: "Asia",
  MN: "Asia", PH: "Asia", SG: "Asia", TH: "Asia", VN: "Asia", TW: "Asia",
  AE: "Middle East", BH: "Middle East", IQ: "Middle East", IR: "Middle East", JO: "Middle East", KW: "Middle East",
  SA: "Middle East", TR: "Middle East",
  RW: "Africa", ZA: "Africa", GH: "Africa", DZ: "Africa", GN: "Africa", KE: "Africa", NG: "Africa", SN: "Africa",
  AU: "Oceania",
};

const NAMES = new Intl.DisplayNames(["en"], { type: "region" });
/** Short English names where Intl's official form is long or ambiguous. */
const NAME_OVERRIDES: Record<string, string> = { KR: "South Korea", TW: "Taiwan", RU: "Russia" };
export const countryName = (code: string) => NAME_OVERRIDES[code] ?? NAMES.of(code) ?? code;

export const countrySlug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
