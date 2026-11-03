import { useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { urlFor } from "../../lib/image";
import { revealOnView } from "../../lib/reveal";
import useGalleryHover from "../../hooks/useGalleryHover";
import useCardTilt from "../../hooks/useCardTilt";

gsap.registerPlugin(useGSAP);

const widths = [480, 800, 1200];
const MAX_GALLERY = 4;

function buildUrl(image, width) {
  return urlFor(image)
    .width(width)
    .height(Math.round(width * 1.25))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

function ProjectCard({ project, className = "", revealDelay = 0 }) {
  const root = useRef(null);
  const { title, slug, category, services, image } = project;

  // Foto gallery tanpa asset dibuang, dibatasi supaya animasi tidak kepanjangan
  const gallery = (project.gallery || []).filter((g) => g?.asset).slice(0, MAX_GALLERY);

  const srcSet = widths.map((w) => `${buildUrl(image, w)} ${w}w`).join(", ");

  // Baris label di bawah judul: kategori · klien di kiri, tahun di kanan
  const serviceLabel = (services || []).filter(Boolean).join(", ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const at = revealDelay;
        const tl = gsap.timeline({ paused: true });

        // Bingkai foto terbuka dari atas ke bawah, gambar zoom-out pelan di dalamnya
        tl.fromTo(
          ".card-frame",
          { clipPath: "inset(0% 0% 100% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
            ease: "power4.inOut",
            clearProps: "clipPath",
          },
          at,
        )
          .from(".card-zoom", { scale: 1.3, duration: 1.4, ease: "power3.out", clearProps: "transform" }, at)
          .from(
            ".card-text",
            {
              y: 24,
              opacity: 0,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            at + 0.45,
          );

        return revealOnView(root.current, tl);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // Hover: foto gallery bergantian dengan wipe ke samping + progress bar
  useGalleryHover(root);

  // Hover: kartu miring 3D, bagian yang disentuh kursor mundur dan sisi seberangnya maju
  useCardTilt(root);

  return (
    <article ref={root} className={className}>
      {/* Kartu tanpa border: bentuknya dibangun dari bayangan berlapis (dekat + jauh).
          Hover: bayangan makin dalam. Kemiringan 3D dikerjakan hook useCardTilt lewat atribut data-tilt */}
      <Link
        to={`/works/${slug}`}
        data-tilt
        className="group block rounded-xl bg-background p-3 pb-4 text-primary shadow-[0_2px_6px_rgb(0_0_0/0.06),0_14px_32px_-10px_rgb(0_0_0/0.18)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_4px_10px_rgb(0_0_0/0.08),0_30px_56px_-14px_rgb(0_0_0/0.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none"
      >
        {/* Bingkai foto */}
        <div className="card-frame relative aspect-4/5 overflow-hidden rounded-lg bg-primary/30">
          {/* card-zoom dianimasikan GSAP, img di dalamnya khusus untuk hover CSS */}
          <div className="card-zoom h-full w-full">
            <img
              src={buildUrl(image, 800)}
              srcSet={srcSet}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              width={800}
              height={1000}
              alt={image.alt || title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>

          {/* Layer gallery: tersembunyi lewat clip-path sampai hook menganimasikannya.
              Dekoratif, jadi alt kosong dan aria-hidden */}
          {gallery.map((photo, i) => (
            <div key={photo.asset._ref || photo.asset._id || i} data-gallery-slide aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [clip-path:inset(0%_0%_0%_100%)]">
              <img src={buildUrl(photo, 800)} width={800} height={1000} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </div>
          ))}

          {/* Progress bar bersegmen: 1 segmen untuk cover + 1 per foto gallery */}
          {gallery.length > 0 && (
            <div data-gallery-bars aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex gap-1 bg-linear-to-t from-black/40 to-transparent p-3 pt-8 opacity-0">
              {Array.from({ length: gallery.length + 1 }).map((_, i) => (
                <span key={i} className="h-0.5 flex-1 overflow-hidden bg-white/30">
                  <span data-gallery-fill className="block h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Caption ala polaroid */}
        {/* Caption ala polaroid */}
        <h3 className="card-text mt-4 font-display text-xl leading-tight lg:text-2xl">{title}</h3>

        <div className="card-text mt-3 flex items-center justify-between gap-3 border-t border-primary/50 pt-3 text-xs uppercase tracking-wider">
          <span className="max-w-[45%] truncate">{category}</span>

          <span className="flex min-w-0 items-center justify-end gap-2">
            <span className="truncate text-right">{serviceLabel}</span>
            <span
              aria-hidden="true"
              className="shrink-0 -translate-x-2 opacity-0 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
            >
              ↗
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}

export default ProjectCard;
