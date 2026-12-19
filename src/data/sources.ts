import type { SourceRef } from "@/types/smr";

/**
 * Reusable top-level source references. Record-specific deep links
 * (press releases, docket pages) are added inline on each record.
 */
export const SRC = {
  aris: {
    title: "IAEA Advanced Reactors Information System (ARIS)",
    url: "https://aris.iaea.org/",
    publisher: "IAEA ARIS",
  },
  pris: {
    title: "IAEA Power Reactor Information System (PRIS)",
    url: "https://pris.iaea.org/PRIS/home.aspx",
    publisher: "IAEA PRIS",
  },
  iaeaSmrBook: {
    title: "IAEA — Advances in Small Modular Reactor Technology Developments (ARIS booklet, 2022 ed.)",
    url: "https://aris.iaea.org/Publications/SMR_booklet_2022.pdf",
    publisher: "IAEA",
  },
  nrcAdvanced: {
    title: "US NRC — Advanced Reactors: Licensing Activities",
    url: "https://www.nrc.gov/reactors/new-reactors/advanced.html",
    publisher: "US NRC",
  },
  cnsc: {
    title: "Canadian Nuclear Safety Commission",
    url: "https://www.cnsc-ccsn.gc.ca/",
    publisher: "CNSC",
  },
  onr: {
    title: "UK Office for Nuclear Regulation",
    url: "https://www.onr.org.uk/",
    publisher: "ONR",
  },
  wnaSmr: {
    title: "World Nuclear Association — Small Nuclear Power Reactors",
    url: "https://world-nuclear.org/information-library/nuclear-fuel-cycle/nuclear-power-reactors/small-nuclear-power-reactors",
    publisher: "World Nuclear Association",
  },
  wnn: {
    title: "World Nuclear News",
    url: "https://www.world-nuclear-news.org/",
    publisher: "World Nuclear News",
  },
} satisfies Record<string, SourceRef>;
