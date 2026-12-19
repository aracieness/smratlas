import Image from "next/image";
import { Camera, ExternalLink } from "lucide-react";
import { KIND_LABEL, imageSrc, type DesignImage } from "@/lib/images";

/** Photos fill the frame; drawings and cutaways are shown whole. */
const fit = (i: DesignImage) => (i.kind === "photo" || i.kind === "site" || i.width / i.height > 1.3 ? "object-cover" : "object-contain p-3");

function Credit({ i }: { i: DesignImage }) {
  return (
    <p className="text-[11px] leading-snug text-muted">
      <span className="font-medium text-foreground/80">{KIND_LABEL[i.kind]}</span> · {i.author} ·{" "}
      {i.licenseUrl ? (
        <a href={i.licenseUrl} target="_blank" rel="noopener license" className="link">{i.license}</a>
      ) : (
        i.license
      )}{" "}
      ·{" "}
      <a href={i.sourceUrl} target="_blank" rel="noopener" className="link inline-flex items-center gap-0.5">
        source <ExternalLink className="size-2.5" aria-hidden />
      </a>
    </p>
  );
}

/** Licensed photos / renders of a design: lead image plus up to 4 more, each with its credit. */
export function DesignGallery({ images, name }: { images: DesignImage[]; name: string }) {
  if (!images.length) return null;
  const [lead, ...rest] = images;
  return (
    <section aria-labelledby="gallery-h">
      <h2 id="gallery-h" className="flex items-center gap-2 text-lg font-semibold">
        <Camera className="size-4 text-brand-teal" aria-hidden /> Images
      </h2>
      <figure className="card mt-4 overflow-hidden">
        <div className="relative aspect-[16/9] bg-[color-mix(in_srgb,var(--surface-2)_70%,white)]">
          <Image src={imageSrc(lead)} alt={lead.alt} fill sizes="(min-width: 1024px) 760px, 100vw" className={fit(lead)} priority />
        </div>
        <figcaption className="space-y-1 px-5 py-3">
          <p className="text-sm">{lead.caption}</p>
          <Credit i={lead} />
        </figcaption>
      </figure>
      {rest.length > 0 && (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {rest.slice(0, 4).map((i) => (
            <li key={i.file}>
              <figure className="card h-full overflow-hidden">
                <a href={imageSrc(i)} target="_blank" rel="noopener" className="relative block aspect-[4/3] bg-surface-2" aria-label={`Open full image: ${i.alt}`}>
                  <Image src={imageSrc(i)} alt={i.alt} fill sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw" className={fit(i)} />
                </a>
                <figcaption className="space-y-1 px-4 py-3">
                  <p className="text-xs">{i.caption}</p>
                  <Credit i={i} />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11px] text-muted">Images of {name} are shown under their stated licences; the “Vessel to scale” schematic remains an approximation.</p>
    </section>
  );
}
