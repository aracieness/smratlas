import manifest from "@/data/design-images.json";
import guideManifest from "@/data/guide-images.json";

export type ImageKind = "photo" | "render" | "cross-section" | "site" | "vessel" | "model";

/** A licensed image stored under public/images/designs/<slug>/. */
export interface DesignImage {
  design: string;
  file: string;
  width: number;
  height: number;
  kind: ImageKind;
  alt: string;
  caption: string;
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
  retrieved: string;
  verified: boolean;
}

const IMAGES = (manifest as { images: DesignImage[] }).images.filter((i) => i.verified);

export const KIND_LABEL: Record<ImageKind, string> = {
  photo: "Photo",
  render: "Rendering",
  "cross-section": "Cross-section",
  site: "Site",
  vessel: "Reactor vessel",
  model: "Scale model",
};

export const getDesignImages = (slug: string) => IMAGES.filter((i) => i.design === slug);
export const getDesignCover = (slug: string) => getDesignImages(slug)[0];
export const imageSrc = (i: DesignImage) => `/images/designs/${i.design}/${i.file}`;
export const allDesignImages = () => IMAGES;

/** Photos of the explainer page, stored under public/images/guide/. */
export type GuideImage = Omit<DesignImage, "design" | "kind"> & { kind: "photo" | "diagram" };
export const guideImages = () => (guideManifest as { images: GuideImage[] }).images.filter((i) => i.verified);
