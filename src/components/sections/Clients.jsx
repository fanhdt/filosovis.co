import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../../hooks/useSanityQuery";
import { urlFor } from "../../lib/image";
import { revealOnView } from "../../lib/reveal";

gsap.registerPlugin(useGSAP);

const query = `*[_type == "client" && defined(logo.asset)] | order(order asc){
  _id,
  name,
  website,
  "logo": logo{asset, hotspot, crop, alt}
}`;

const ROWS = 2; // jumlah baris carousel
const MIN_ITEMS = 12; // minimal item per kelompok, supaya loop tidak menyisakan celah
const SECONDS_PER_ITEM = 3.2; // makin besar, makin lambat

function logoUrl(logo, width) {
  return urlFor(logo).width(width).fit("max").format("webp").quality(80).url();
}

// Tiap baris memakai semua logo, dengan urutan yang digeser supaya antar baris tidak kembar
function buildRow(data, rowIndex) {
  const len = data.length;
  const shift = (rowIndex * Math.ceil(len / ROWS)) % len;
  const ordered = [...data.slice(shift), ...data.slice(0, shift)];
  const reps = Math.max(1, Math.ceil(MIN_ITEMS / len));
  const group = Array.from({ length: reps }, () => ordered).flat();
  const duration = group.length * SECONDS_PER_ITEM * (1 + rowIndex * 0.12);

  return { group, duration };
}

const TILE =
  "group/tile isolate flex h-full items-center justify-center rounded-2xl px-6 transition duration-300 ease-out md:px-10 hover:-translate-y-1 hover:scale-105 focus-visible:-translate-y-1 focus-visible:scale-105 motion-reduce:transition-none";

function Clients() {
  const { data, error, loading } = useSanityQuery(query);
  const root = useRef(null);

  // Heading: dibuat sekali, tidak ikut diulang saat data masuk
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ paused: true });

        tl.from(".cl-title", {
          yPercent: 110,
          duration: 0.9,
          ease: "power4.out",
          clearProps: "transform",
        });

        return revealOnView(root.current.querySelector(".cl-heading"), tl);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // Baris carousel: naik bergantian saat terlihat. Dibuat ulang saat data masuk
  useGSAP(
    () => {
      if (!data?.length) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = gsap.utils.toArray(".cl-row", root.current);
        const tl = gsap.timeline({ paused: true });

        tl.from(rows, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          clearProps: "transform,opacity",
        });

        return revealOnView(root.current.querySelector(".cl-wrap"), tl);
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [data], revertOnUpdate: true },
  );

  const len = data?.length ?? 0;
  const rows = len ? Array.from({ length: ROWS }, (_, i) => buildRow(data, i)) : [];

  return (
    <section ref={root} className="bg-white px-6 py-24" aria-labelledby="clients-title">
      <h2 id="clients-title" className="cl-heading font-display text-center text-[clamp(2rem,5vw,5rem)] leading-none text-primary">
        <span className="block overflow-hidden pb-[0.12em] mb-[-0.12em]">
          <span className="cl-title block text-primary">Dipercaya Lintas Industri</span>
        </span>
      </h2>

      <div className="cl-wrap mt-12" aria-busy={loading}>
        {loading && (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-primary/10 md:h-28" />
            ))}
          </div>
        )}

        {error && <p role="alert">Daftar klien belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada klien yang ditampilkan.</p>}

        {len > 0 && (
          <div className="space-y-2 md:space-y-4">
            {rows.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className={`cl-row group/row -my-4 overflow-hidden py-4 [-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${
                  rowIndex > 0 ? "motion-reduce:hidden" : ""
                }`}
              >
                {/* Carousel berhenti saat baris di-hover atau ada link di dalamnya yang difokus */}
                <div
                  className="marquee-track flex w-max group-hover/row:[animation-play-state:paused] group-focus-within/row:[animation-play-state:paused] motion-reduce:w-full"
                  data-reverse={rowIndex % 2 === 1}
                  style={{ "--marquee-duration": `${row.duration}s` }}
                >
                  {[0, 1].map((copy) => (
                    <ul key={copy} className={`flex shrink-0 items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center ${copy === 1 ? "motion-reduce:hidden" : ""}`}>
                      {row.group.map((client, pos) => {
                        // Hanya satu set logo yang terbaca pembaca layar dan bisa difokus
                        const hidden = rowIndex > 0 || copy === 1 || pos >= len;
                        const alt = client.logo.alt || client.name;

                        const image = (
                          <img
                            src={logoUrl(client.logo, 320)}
                            srcSet={`${logoUrl(client.logo, 320)} 1x, ${logoUrl(client.logo, 640)} 2x`}
                            alt={hidden ? "" : alt}
                            decoding="async"
                            className="h-10 w-auto max-w-full object-contain grayscale brightness-50 opacity-70 transition-[filter,opacity] duration-300 ease-out group-hover/tile:grayscale-0 group-hover/tile:brightness-100 group-hover/tile:opacity-100 group-focus-visible/tile:grayscale-0 group-focus-visible/tile:brightness-100 group-focus-visible/tile:opacity-100 motion-reduce:transition-none md:h-14"
                          />
                        );

                        return (
                          <li key={`${client._id}-${pos}`} aria-hidden={hidden || undefined} className={`h-24 w-36 shrink-0 p-1.5 md:h-28 md:w-52 ${hidden ? "motion-reduce:hidden" : ""}`}>
                            {client.website ? (
                              <a
                                href={client.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${client.name} (buka di tab baru)`}
                                tabIndex={hidden ? -1 : undefined}
                                className={`${TILE} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
                              >
                                {image}
                              </a>
                            ) : (
                              <div className={TILE}>{image}</div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Clients;
