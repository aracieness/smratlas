/**
 * Hand-written head-to-head comparisons. Numbers, vendors and projects are read from the dataset on the page;
 * the text here only explains what the differences mean.
 */
export interface Comparison {
  slug: string;
  /** Design slugs, in title order. */
  designs: [string, string];
  /** Names people search for. */
  names: [string, string];
  answer: string;
  points: { title: string; text: string }[];
}

export const COMPARISONS: Comparison[] = [
  {
    slug: "bwrx-300-vs-rolls-royce-smr",
    designs: ["bwrx-300", "rolls-royce-smr"],
    names: ["BWRX-300", "Rolls-Royce SMR"],
    answer:
      "The BWRX-300 is smaller and further along: its first unit is under construction at Darlington in Canada. The Rolls-Royce SMR gives about half as much power again per unit, but no unit is under construction yet.",
    points: [
      { title: "How they make steam", text: "The BWRX-300 is a boiling water reactor: water boils in the reactor vessel and the steam goes straight to the turbine. The Rolls-Royce SMR is a pressurised water reactor, the most common type worldwide, which keeps the reactor water liquid and makes steam in a separate circuit." },
      { title: "Cooling", text: "Water moves through the BWRX-300 by natural circulation, without main pumps. The Rolls-Royce design has three cooling loops and combines passive and active safety systems." },
      { title: "Size", text: "At 470 MWe the Rolls-Royce unit is above the 300 MWe often used as the upper limit for an SMR. It is still called one because it is designed around factory-made modules." },
    ],
  },
  {
    slug: "bwrx-300-vs-nuscale",
    designs: ["bwrx-300", "nuscale-us460"],
    names: ["BWRX-300", "NuScale"],
    answer:
      "The BWRX-300 is one 300 MWe reactor, while NuScale combines several 77 MWe modules in one plant. NuScale had its design approved by the US regulator first, but the BWRX-300 is the one being built.",
    points: [
      { title: "One unit or many", text: "A NuScale plant with six modules gives about 462 MWe, and one module can be refuelled while the others run. A BWRX-300 plant adds capacity in steps of 300 MWe." },
      { title: "Approvals", text: "The US Nuclear Regulatory Commission approved NuScale's 77 MWe design in 2025. The BWRX-300 is being licensed project by project: Canada has licensed construction at Darlington, and the NRC issued a construction permit for Clinch River in September 2026." },
      { title: "Customers", text: "NuScale's Utah project was cancelled in 2023. In December 2026 Romania's Nuclearelectrica said it would look at other US designs for Doicești. NuScale says it remains ready to go ahead on commercially viable terms." },
    ],
  },
  {
    slug: "bwrx-300-vs-xe-100",
    designs: ["bwrx-300", "xe-100"],
    names: ["BWRX-300", "Xe-100"],
    answer:
      "The BWRX-300 is a water-cooled reactor made mainly for electricity. The Xe-100 is cooled by helium and runs much hotter, so it can also supply steam to factories. Both have a US construction permit for a first project.",
    points: [
      { title: "Heat for industry", text: "The Xe-100 is designed to deliver steam at 565 °C. That is why Dow plans to use four of them at its Seadrift chemical site in Texas." },
      { title: "Fuel", text: "The BWRX-300 uses fuel similar to that in today's boiling water reactors. The Xe-100 needs TRISO pebbles made with uranium enriched above 5% (HALEU), and supply of that fuel is still being built up." },
      { title: "Plant size", text: "One BWRX-300 gives 300 MWe. X-energy markets the Xe-100 in groups of four, which together give 320 MWe." },
    ],
  },
  {
    slug: "bwrx-300-vs-holtec-smr-300",
    designs: ["bwrx-300", "smr-300"],
    names: ["BWRX-300", "Holtec SMR-300"],
    answer:
      "Both are US water-cooled designs of roughly 300 MWe. The main differences are the reactor type and progress: the BWRX-300 is being built in Canada, while Holtec's first two units at Palisades in Michigan are still being reviewed by the NRC.",
    points: [
      { title: "Reactor type", text: "The BWRX-300 boils water in the reactor vessel. The SMR-300 is a pressurised water reactor with a separate steam circuit." },
      { title: "First projects", text: "The BWRX-300 has a first unit under construction at Darlington and a US construction permit for Clinch River. Holtec plans two units, Pioneer 1 and 2, beside the existing Palisades plant." },
      { title: "Output", text: "Holtec describes the two Palisades units as giving 680 MWe together, which is more per unit than the 300 MWe in the design's name." },
    ],
  },
  {
    slug: "natrium-vs-xe-100",
    designs: ["natrium", "xe-100"],
    names: ["Natrium", "Xe-100"],
    answer:
      "Natrium is a sodium-cooled fast reactor with built-in heat storage, and its first plant is under construction in Wyoming. The Xe-100 is a smaller helium-cooled reactor suited to industrial heat; its first project has a permit, but Dow has not yet committed to build.",
    points: [
      { title: "Storage or steam", text: "Natrium stores heat in molten salt, which lets the plant raise its output to about 500 MWe for several hours. The Xe-100's strength is 565 °C steam for factories." },
      { title: "Plant size", text: "Natrium is one reactor of 345 MWe. The Xe-100 gives 80 MWe per module and is usually proposed in groups of four or twelve." },
      { title: "Shared challenge", text: "Both need HALEU, uranium enriched above the 5% used in most of today's plants. Supply of it is limited." },
    ],
  },
  {
    slug: "natrium-vs-bwrx-300",
    designs: ["natrium", "bwrx-300"],
    names: ["Natrium", "BWRX-300"],
    answer:
      "Both are under construction, Natrium in Wyoming and the BWRX-300 in Ontario. The BWRX-300 builds on familiar water-cooled technology, while Natrium uses liquid sodium and adds heat storage so its output can follow demand.",
    points: [
      { title: "Familiar or new", text: "The BWRX-300 is derived from an earlier boiling water design certified in the US. Natrium is a fast reactor cooled by sodium, a type with much less commercial experience." },
      { title: "Flexible output", text: "Natrium can raise its output from 345 MWe to about 500 MWe for several hours by releasing stored heat. The BWRX-300 has no heat storage." },
      { title: "Fuel", text: "Natrium needs HALEU metal fuel, which is still scarce. The BWRX-300 uses fuel similar to that in existing plants." },
    ],
  },
  {
    slug: "rolls-royce-smr-vs-nuscale",
    designs: ["rolls-royce-smr", "nuscale-us460"],
    names: ["Rolls-Royce SMR", "NuScale"],
    answer:
      "Both are pressurised water reactors at opposite ends of the size range. One Rolls-Royce unit gives about as much power as a six-module NuScale plant. Neither has a unit under construction.",
    points: [
      { title: "Layout", text: "NuScale puts the core and steam generators in one vessel, and the modules sit in a shared pool of water. Rolls-Royce uses a more conventional layout with three cooling loops, assembled from factory-made modules." },
      { title: "Approvals", text: "The US regulator approved NuScale's 77 MWe design in 2025. The Rolls-Royce SMR is in Step 3, the final step, of the UK design assessment." },
      { title: "Customers", text: "Rolls-Royce SMR has a contract for Wylfa in Wales and plans with ČEZ at Temelín in Czechia. NuScale's main European project, Doicești in Romania, is now comparing other US designs." },
    ],
  },
  {
    slug: "rolls-royce-smr-vs-holtec-smr-300",
    designs: ["rolls-royce-smr", "smr-300"],
    names: ["Rolls-Royce SMR", "Holtec SMR-300"],
    answer:
      "Both are pressurised water reactors, and the Rolls-Royce unit is the larger one. Rolls-Royce's first projects are in the UK and Czechia. Holtec's lead project is at Palisades in Michigan.",
    points: [
      { title: "UK assessment", text: "The Rolls-Royce SMR is in Step 3 of the UK design assessment. Holtec completed Step 2 in March 2026, and the regulator's page did not record a Step 3 when we last checked it." },
      { title: "US licensing", text: "Holtec has applied to the NRC for a construction permit for two units at Palisades. SMR Atlas records no US construction permit application for the Rolls-Royce SMR." },
      { title: "Size", text: "At 470 MWe the Rolls-Royce unit is well above the 300 MWe often used as the upper limit for an SMR." },
    ],
  },
  {
    slug: "linglong-one-vs-nuscale",
    designs: ["acp100", "nuscale-us460"],
    names: ["Linglong One", "NuScale"],
    answer:
      "Both put the core and steam generators in one vessel. China's Linglong One (ACP100) is in testing on Hainan island. NuScale has US design approval, but no plant under construction.",
    points: [
      { title: "Progress", text: "Linglong One is a single demonstration unit at the Changjiang nuclear site. SMR Atlas lists it as commissioning and has not recorded a start of commercial operation." },
      { title: "Plant size", text: "Linglong One is rated at 125 MWe gross and 100 MWe net. A NuScale module gives 77 MWe gross, and the standard plant has six." },
      { title: "Uses", text: "China presents the ACP100 as a source of electricity, heat and desalinated water. NuScale is aimed at power companies and large users such as data centres." },
    ],
  },
  {
    slug: "kaleidos-vs-evinci",
    designs: ["kaleidos", "evinci"],
    names: ["Kaleidos", "eVinci"],
    answer:
      "Both are small, transportable microreactors that use TRISO fuel. Radiant's Kaleidos reached first criticality in December 2026. SMR Atlas records no criticality for Westinghouse's larger eVinci.",
    points: [
      { title: "Cooling", text: "Kaleidos is cooled by helium gas. eVinci moves heat with sodium heat pipes, so it needs no coolant pumps." },
      { title: "Output", text: "Kaleidos is rated at 1.2 MWe and eVinci at about 5 MWe. Both are aimed at places such as military bases and remote sites, not at large power stations." },
      { title: "Testing", text: "Kaleidos is in DOE's DOME test bed at Idaho National Laboratory and still has to complete its full-power run. An earlier plan to test eVinci in the same facility is recorded as cancelled." },
    ],
  },
];

export const comparisonsFor = (designSlug: string) => COMPARISONS.filter((c) => c.designs.includes(designSlug));
