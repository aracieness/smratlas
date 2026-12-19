/**
 * Curated Atlas record ↔ SMRMap stable id.
 *
 * Linked records keep their Atlas slug (stable URLs) and are merged with the
 * imported SMRMap record instead of being duplicated. Matches were checked by
 * hand (name, site, design, country) on 2026-12-19.
 */
export const PROJECT_LINKS: Record<string, string> = {
  "darlington-bwrx-300": "prj-darlington-bwrx",
  "kemmerer-natrium": "prj-natrium-kemmerer",
  "shidaowan-htr-pm": "prj-htr-pm-shidaowan",
  "wylfa-rolls-royce-smr": "prj-rr-wylfa",
  "long-mott-xe-100": "prj-long-mott",
  "changjiang-acp100": "prj-linglong-one",
  "akademik-lomonosov": "prj-lomonosov",
  "carem-25": "prj-carem25",
  "clinch-river-bwrx-300": "prj-clinch-river-bwrx",
  "hermes-oak-ridge": "prj-hermes-1",
  "seversk-brest-od-300": "prj-brest-od-300",
  "carbon-free-power-project": "prj-uamps-cfpp",
};

export const DESIGN_LINKS: Record<string, string> = {
  "bwrx-300": "dsn-bwrx-300",
  natrium: "dsn-natrium",
  "htr-pm": "dsn-htr-pm",
  "rolls-royce-smr": "dsn-rr-smr",
  "xe-100": "dsn-xe-100",
  acp100: "dsn-acp100",
  "klt-40s": "dsn-klt40s",
  carem: "dsn-carem25",
  "nuscale-us460": "dsn-voygr",
  "brest-od-300": "dsn-brest-od-300",
  "kp-fhr": "dsn-kp-fhr",
  evinci: "dsn-evinci",
};

/** "great-british-energy-nuclear" has no SMRMap organization record and stays Atlas-only. */
export const COMPANY_LINKS: Record<string, string> = {
  "ge-vernova-hitachi": "org-gevh",
  "ontario-power-generation": "org-opg",
  terrapower: "org-terrapower",
  pacificorp: "org-pacificorp",
  "china-huaneng": "org-huaneng",
  "tsinghua-inet": "org-aris-inet-tsinghua-university",
  cnnc: "org-cnnc",
  "rolls-royce-smr": "org-rolls-royce-smr",
  "x-energy": "org-xenergy",
  dow: "org-dow",
  rosatom: "org-rosatom",
  cnea: "org-cnea",
  tva: "org-tva",
  "kairos-power": "org-kairos",
  "nuscale-power": "org-nuscale",
  uamps: "org-uamps",
  westinghouse: "org-westinghouse",
};
