import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DATASET_LAST_UPDATED, STAGES } from "@/data";
import type { Project } from "@/types/smr";
import { getCountryByCode, getProjects, getStats } from "@/lib/data";
import { getDesignImages, guideImages, imageSrc } from "@/lib/images";
import { breadcrumbLd, faqLd, inCountry } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";

const TITLE = "What Is an SMR? Small Modular Reactors Explained";
const DESCRIPTION =
  "A plain-language guide to small modular reactors: how they work, the main types, fuel, safety, cost, waste and which ones are running, with photos and sources.";
const PUBLISHED = "2026-12-25";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/what-is-an-smr" },
};

/** Every source was opened or checked in December 2026. Order here is the number shown in the text. */
const SOURCES = {
  iaea: ["IAEA", "What are Small Modular Reactors (SMRs)?", "https://www.iaea.org/newscenter/news/what-are-small-modular-reactors-smrs"],
  wna: ["World Nuclear Association", "Small Modular Reactors", "https://world-nuclear.org/information-library/nuclear-power-reactors/small-modular-reactors/small-modular-reactors"],
  doe: ["US Department of Energy", "Advanced Small Modular Reactors", "https://www.energy.gov/ne/advanced-small-modular-reactors-smrs"],
  eia: ["US Energy Information Administration", "Nuclear power plants", "https://www.eia.gov/energyexplained/nuclear/nuclear-power-plants.php"],
  haleu: ["US Department of Energy", "What is High-Assay Low-Enriched Uranium (HALEU)?", "https://www.energy.gov/ne/articles/what-high-assay-low-enriched-uranium-haleu"],
  triso: ["US Department of Energy", "TRISO Particles: The Most Robust Nuclear Fuel on Earth", "https://www.energy.gov/ne/articles/triso-particles-most-robust-nuclear-fuel-earth"],
  darlington: ["World Nuclear News", "OPG to revise timeline and cost of first SMR unit (November 2026)", "https://www.world-nuclear-news.org/articles/opg-to-revise-timeline-and-cost-of-first-smr-unit"],
  uamps: ["World Nuclear News", "Idaho SMR project terminated (November 2023)", "https://www.world-nuclear-news.org/articles/idaho-smr-project-terminated"],
  iea: ["American Nuclear Society", "IEA report focuses on SMRs and investment (February 2025)", "https://www.ans.org/news/2025-02-18/article-6768/iea-report-focuses-on-smrs-and-investment"],
  krall: ["Krall, Macfarlane and Ewing, PNAS", "Nuclear waste from small modular reactors (2022)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9191363"],
  waste: ["World Nuclear Association", "Radioactive Wastes: Myths and Realities", "https://world-nuclear.org/information-library/nuclear-fuel-cycle/nuclear-waste/radioactive-wastes-myths-and-realities"],
  cask: ["US Nuclear Regulatory Commission", "Backgrounder on Dry Cask Storage of Spent Nuclear Fuel", "https://www.nrc.gov/regulations-legislation/fact-sheets-brochures/backgrounder-on-dry-cask-storage-of-spent-nuclear-fuel"],
  gao: ["US Government Accountability Office", "Nuclear Power: NRC Needs to Take Additional Actions to Prepare to License Advanced Reactors (GAO-23-105997)", "https://www.gao.gov/products/gao-23-105997"],
} as const;
type SourceId = keyof typeof SOURCES;
const ORDER = Object.keys(SOURCES) as SourceId[];

function Cite({ s }: { s: SourceId[] }) {
  return (
    <sup className="ml-0.5 whitespace-nowrap text-[0.7em]">
      {s.map((id, i) => (
        <span key={id}>
          {i > 0 && ", "}
          <a href={`#source-${id}`} className="link" aria-label={`Source ${ORDER.indexOf(id) + 1}: ${SOURCES[id][0]}`}>{ORDER.indexOf(id) + 1}</a>
        </span>
      ))}
    </sup>
  );
}

interface Pic { src: string; width: number; height: number; alt: string; caption: string; author: string; license: string; licenseUrl?: string; sourceUrl: string }
const guide = (file: string): Pic => {
  const i = guideImages().find((x) => x.file === file);
  if (!i) throw new Error(`guide image missing: ${file}`);
  return { ...i, src: `/images/guide/${i.file}` };
};
const design = (slug: string, file: string): Pic => {
  const i = getDesignImages(slug).find((x) => x.file === file);
  if (!i) throw new Error(`design image missing: ${slug}/${file}`);
  return { ...i, src: imageSrc(i) };
};

function Figure({ pic, priority = false, whole = false }: { pic: Pic; priority?: boolean; /** Show the full image, uncropped. */ whole?: boolean }) {
  return (
    <figure className="card overflow-hidden">
      <Image
        src={pic.src}
        alt={pic.alt}
        width={pic.width}
        height={pic.height}
        priority={priority}
        sizes="(min-width: 1024px) 768px, 100vw"
        className={whole ? "h-auto w-full bg-white" : "aspect-[16/9] w-full object-cover"}
      />
      <figcaption className="space-y-1 px-4 py-3">
        <p className="text-sm">{pic.caption}</p>
        <p className="text-[11px] leading-snug text-muted">
          {pic.author} ·{" "}
          {pic.licenseUrl ? <a href={pic.licenseUrl} target="_blank" rel="noopener license" className="link">{pic.license}</a> : pic.license} ·{" "}
          <a href={pic.sourceUrl} target="_blank" rel="noopener" className="link">source</a>
        </p>
      </figcaption>
    </figure>
  );
}

const SECTIONS = [
  ["name", "What the name means"],
  ["electricity", "How an SMR makes electricity"],
  ["fuel", "What it runs on"],
  ["types", "The main types"],
  ["history", "Where the idea came from"],
  ["uses", "What SMRs could be used for"],
  ["safety", "Safety"],
  ["cost", "Cost and delays"],
  ["waste", "Nuclear waste"],
  ["today", "Where things stand today"],
  ["questions", "Common questions"],
  ["sources", "Sources"],
] as const;

const TYPES = [
  ["Water-cooled", "Ordinary water cools the core, as in most nuclear plants running today. This is the most familiar route, so regulators and suppliers already know much of the technology."],
  ["High-temperature gas-cooled", "Helium carries the heat and graphite slows the neutrons. The hotter output can also serve industry."],
  ["Fast neutron", "Liquid metal such as sodium or lead carries the heat, and the neutrons are not slowed down."],
  ["Molten salt", "Liquid salt carries the heat. In some designs the fuel is dissolved in the salt itself."],
] as const;

const SIZES = [
  ["Large reactor", 1000, "about 1,000 MW or more"],
  ["Small modular reactor", 300, "up to about 300 MW"],
  ["Microreactor", 20, "under about 20 MW"],
] as const;

const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const place = (p: Project) => {
  const c = getCountryByCode(p.countryCode);
  return c ? inCountry(c) : p.countryCode;
};

export default function WhatIsAnSmrPage() {
  const all = getProjects();
  const stats = getStats();
  const group = (g: string) => all.filter((p) => STAGES[p.stage].kpiGroup === g);
  const plants = group("operating").filter((p) => p.commercialOperation && p.capacityMWe != null);
  const construction = group("construction").length;
  const commissioning = group("commissioning").length;

  const faq = [
    { q: "What does SMR stand for?", a: "SMR stands for small modular reactor: a nuclear reactor that produces up to about 300 megawatts of electricity per unit and is designed so that much of it can be built in a factory." },
    { q: "Are any SMRs working today?", a: `Yes. SMR Atlas records ${plants.length} SMR power plants in commercial operation: ${list(plants.map((p) => `${p.name} in ${place(p)}`))}. Another ${construction} projects are under construction.` },
    { q: "Are SMRs cheaper than large nuclear plants?", a: "That is not proven. Each SMR should cost less in total than a large plant because it is smaller, but the cost of each unit of electricity depends on building many identical units, and that has not happened yet." },
    { q: "Are SMRs safer than large reactors?", a: "Many designs use passive safety, which cools the reactor without pumps or operator action. That can remove some causes of accidents, but each design still has to prove its safety case to a national regulator." },
    { q: "Do SMRs produce nuclear waste?", a: "Yes. They produce used fuel and other radioactive waste like any fission reactor. Whether they produce more or less than large reactors for the same electricity depends on the design and is disputed." },
    { q: "What is the difference between an SMR and a microreactor?", a: "Size. A microreactor is a very small SMR, usually under about 10 to 20 megawatts of electricity, meant for places such as remote towns, mines or military bases." },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={faqLd(faq)} />
      <JsonLd data={breadcrumbLd([{ href: "", label: "Home" }, { href: "/what-is-an-smr", label: "What is an SMR?" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          description: DESCRIPTION,
          datePublished: PUBLISHED,
          dateModified: DATASET_LAST_UPDATED,
          image: "https://smratlas.com/images/designs/klt-40s/akademik-lomonosov-at-sea.jpg",
          author: { "@type": "Organization", name: "SMR Atlas", url: "https://smratlas.com" },
          publisher: { "@type": "Organization", name: "SMR Atlas", url: "https://smratlas.com" },
          mainEntityOfPage: "https://smratlas.com/what-is-an-smr",
        }}
      />
      <PageHeader
        kicker="Guide"
        title="What is an SMR?"
        description="A small modular reactor (SMR) is a nuclear reactor that produces up to about 300 megawatts of electricity, roughly a third of a large reactor, and is designed to be built largely in a factory and assembled on site."
        updated={DATASET_LAST_UPDATED}
      />
      <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">On this page</p>
          <ol className="columns-2 gap-6 space-y-1.5 text-sm lg:columns-1">
            {SECTIONS.map(([id, label]) => (
              <li key={id}><a href={`#${id}`} className="text-foreground/85 hover:text-link">{label}</a></li>
            ))}
          </ol>
        </nav>

        <article className="max-w-3xl space-y-14">
          <Figure pic={design("klt-40s", "akademik-lomonosov-at-sea.jpg")} priority />

          <Part id="name">
            <p><strong>Small</strong> refers to power output. The usual limit is 300 megawatts of electricity (MW) per reactor, while a typical large reactor produces about 1,000 MW or more. Some definitions stretch to 600 MW.<Cite s={["iaea", "wna"]} /></p>
            <p><strong>Modular</strong> refers to how it is built. Major parts are meant to be made in a factory, shipped and assembled on site. An owner can also start with one unit and add more later.<Cite s={["iaea", "doe"]} /></p>
            <p><strong>Reactor</strong> means the part where uranium atoms split and give off heat. That works the same way in small and large plants.</p>
            <div className="card space-y-4 p-5" role="group" aria-label="Electrical output of one reactor">
              <p className="text-sm font-semibold">Electrical output of one reactor</p>
              {SIZES.map(([label, mw, text]) => (
                <div key={label}>
                  <div className="flex flex-wrap justify-between gap-x-4 text-sm"><span>{label}</span><span className="text-muted">{text}</span></div>
                  <div className="mt-1.5 h-3 rounded-full bg-surface-2"><div className="h-3 rounded-full bg-brand-teal" style={{ width: `${mw / 10}%` }} /></div>
                </div>
              ))}
              <p className="text-xs text-muted">Definitions vary. The microreactor limit here follows the World Nuclear Association; others use 10 MW.<Cite s={["wna"]} /></p>
            </div>
            <Figure pic={guide("vogtle-large-plant-aerial.jpg")} />
            <Figure pic={guide("marvel-coolant-prototype.jpg")} />
          </Part>

          <Part id="electricity">
            <p>An SMR is a way to make heat. In most designs the rest works like any other steam power station:<Cite s={["eia"]} /></p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Uranium atoms split in the reactor core and release heat.</li>
              <li>A coolant, often water, carries the heat away from the core.</li>
              <li>The heat turns water into steam.</li>
              <li>The steam spins a turbine, which drives a generator.</li>
            </ol>
            <p>Many water-cooled SMRs put the core and the steam generators inside a single vessel. Large plants usually connect them with thick pipes.</p>
            <Figure pic={guide("light-water-smr-diagram.jpg")} whole />
          </Part>

          <Part id="fuel">
            <p>Water-cooled SMRs use much the same fuel as today&apos;s plants: small ceramic uranium pellets stacked in metal rods. One pellet holds about as much energy as 150 gallons (570 litres) of oil.<Cite s={["eia"]} /></p>
            <Figure pic={guide("fuel-pellet.jpg")} />
            <p>Many newer designs need uranium with a higher share of the isotope that splits easily, uranium-235. Today&apos;s reactors use up to 5%. The fuel known as HALEU has between 5% and 20%.<Cite s={["haleu"]} /> Supply is a real bottleneck: only Russia and China make it at commercial scale.<Cite s={["wna"]} /></p>
            <p>Some designs use TRISO fuel, in which each poppy-seed-sized grain of uranium is sealed in layers of carbon and ceramic. In US tests it withstood 1,800 °C for more than 300 hours with little or no damage.<Cite s={["triso"]} /></p>
            <Figure pic={guide("triso-fuel-cross-section.jpg")} />
          </Part>

          <Part id="types">
            <p>There is no single SMR. More than 100 designs exist, and they fall into four main families.<Cite s={["wna"]} /></p>
            <dl className="grid gap-4 sm:grid-cols-2">
              {TYPES.map(([name, text]) => (
                <div key={name} className="card p-5">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="mt-1 text-sm text-foreground/90">{text}</dd>
                </div>
              ))}
            </dl>
            <p>See <Link href="/reactor-types" className="link">how the reactor types differ</Link> or <Link href="/compare-smr-designs" className="link">compare the leading designs</Link>.</p>
            <Figure pic={design("htr-10", "htr-10-control-room.jpg")} />
          </Part>

          <Part id="history">
            <p>Small reactors are not new. They have powered ships and submarines since the 1950s, and many early power reactors were small too. From the 1970s, utilities moved to larger units.<Cite s={["wna"]} /></p>
            <p>The US Army built eight small reactors in the 1950s and 1960s. One powered McMurdo Station in Antarctica from 1962 to 1972. Another, on a barge, supplied the Panama Canal Zone from 1968 to 1977. The ML-1 was small enough to travel by truck.<Cite s={["wna"]} /></p>
            <Figure pic={guide("ml-1-mobile-reactor.jpg")} />
            <Figure pic={guide("mcmurdo-pm-3a-marker.jpg")} />
            <p>What is new is the plan to make many identical units in factories and sell them to ordinary power companies and industry. See the <Link href="/history" className="link">timeline of SMR development</Link>.</p>
          </Part>

          <Part id="uses">
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>Replacing older power stations.</strong> SMRs need less land, so they can fit sites a large nuclear plant cannot use.<Cite s={["doe"]} /></li>
              <li><strong>Remote places.</strong> Small units suit weak grids and isolated towns. Russia&apos;s floating plant, Akademik Lomonosov, already serves the Arctic port of Pevek.</li>
              <li><strong>Heat for industry.</strong> Some designs are meant to supply steam or heat as well as electricity.<Cite s={["doe"]} /></li>
              <li><strong>Making fresh water.</strong> The same heat and power can run desalination.<Cite s={["doe"]} /></li>
              <li><strong>Working beside wind and solar.</strong> SMRs can be paired with renewables in one energy system.<Cite s={["iaea"]} /></li>
            </ul>
          </Part>

          <Part id="safety">
            <p>After a reactor shuts down, its fuel keeps giving off heat and must be cooled. Older plants rely on pumps and backup power for this. Many SMRs are designed for <strong>passive safety</strong>: natural forces such as gravity and the rise of warm fluid move the heat away, with no operator action or outside power needed.<Cite s={["iaea"]} /></p>
            <p>A smaller core also has less heat to remove. But no reactor is free of risk, and a design claim is not proof. Each plant needs approval from its national nuclear regulator.</p>
            <p>That takes time, because many designs are new to the people reviewing them. In 2023 the US government&apos;s audit office found that the US regulator still had work to do, including on staffing, to be ready for advanced reactors.<Cite s={["gao"]} /> You can follow approvals in the <Link href="/licensing" className="link">licensing tracker</Link>.</p>
          </Part>

          <Part id="cost">
            <p>Large reactors spread their cost over a lot of electricity. SMRs give up that advantage and aim to win it back through repetition: many identical units, made faster and more cheaply each time. <strong>This has not yet been shown in practice.</strong> Two projects show why people are cautious:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>Darlington, Canada.</strong> The first BWRX-300 was due in October 2030 for C$7.7 billion. In November 2026 its owner said it will miss both targets, with new figures due by mid-2027.<Cite s={["darlington"]} /></li>
              <li><strong>Idaho, United States.</strong> A six-unit, 462 MW NuScale plant was cancelled in November 2023 because too few power companies signed up to buy its electricity.<Cite s={["uamps"]} /></li>
            </ul>
            <Figure pic={guide("darlington-site-2026.jpg")} />
            <p>The International Energy Agency expects 40,000 MW of SMRs worldwide by 2050 under today&apos;s policies, and 120,000 MW with stronger support and falling costs.<Cite s={["iea"]} /></p>
          </Part>

          <Part id="waste">
            <p>SMRs produce used fuel that stays radioactive for a very long time, as large reactors do. It first cools in water. It can then move to dry casks: sealed metal cylinders inside a thick metal or concrete shell.<Cite s={["cask"]} /></p>
            <Figure pic={guide("dry-storage-casks.jpg")} />
            <p>Experts disagree on whether SMRs make the problem bigger. A 2022 study of three designs found they could raise the volume of waste needing disposal by 2 to 30 times for the same energy, compared with a large reactor.<Cite s={["krall"]} /> Developers, including NuScale, dispute its findings.</p>
            <p>The widely accepted long-term answer is burial deep underground. Finland and Sweden are the furthest along.<Cite s={["waste"]} /></p>
          </Part>

          <Part id="today">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {([[plants.length, "power plants in commercial operation"], [commissioning, "projects being commissioned"], [construction, "projects under construction"], [stats.projects, `projects tracked in ${stats.countries} countries`]] as const).map(([n, label]) => (
                <div key={label} className="card flex flex-col-reverse justify-end p-4">
                  <dt className="mt-1 text-xs text-muted">{label}</dt>
                  <dd className="text-3xl font-semibold tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
            <p>The power plants already in commercial operation are:</p>
            <ul className="list-disc space-y-2 pl-5">
              {plants.map((p) => (
                <li key={p.slug}><Link href={`/projects/${p.slug}`} className="link">{p.name}</Link> in {place(p)}, {p.capacityMWe} MW, since {p.commercialOperation!.slice(0, 4)}.</li>
              ))}
            </ul>
            <p>Most other projects are still plans. Announcing one is far easier than licensing, financing and building it.</p>
            <Figure pic={design("acp100", "linglong-one-construction.png")} />
            <p><Link href="/smr-status" className="link">See every SMR that is running or being built</Link>, <Link href="/map" className="link">open the map</Link> or read the <Link href="/news" className="link">latest news</Link>.</p>
          </Part>

          <Part id="questions">
            <dl className="space-y-6">
              {faq.map((f) => (
                <div key={f.q}>
                  <dt className="font-semibold">{f.q}</dt>
                  <dd className="mt-1 text-foreground/90">{f.a}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part id="sources">
            <p className="text-sm text-muted">The World Nuclear Association represents the nuclear industry. Project counts come from <Link href="/projects" className="link">SMR Atlas records</Link>, which list their own sources. Photos have been resized, and the ML-1 photo cropped.</p>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {ORDER.map((id) => (
                <li key={id} id={`source-${id}`} className="scroll-mt-28">
                  {SOURCES[id][0]}. <a href={SOURCES[id][2]} target="_blank" rel="noopener" className="link">{SOURCES[id][1]}</a>
                </li>
              ))}
            </ol>
          </Part>
        </article>
      </div>
    </div>
  );
}

function Part({ id, children }: { id: (typeof SECTIONS)[number][0]; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 space-y-5 leading-relaxed">
      <h2 id={`${id}-h`} className="text-2xl font-semibold tracking-tight">{SECTIONS.find((s) => s[0] === id)![1]}</h2>
      {children}
    </section>
  );
}
