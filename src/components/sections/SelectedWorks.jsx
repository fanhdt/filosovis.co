import { useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../../hooks/useSanityQuery";
import ProjectCard from "../ui/ProjectCard";
import { revealOnView } from "../../lib/reveal";
import useColumns from "../../hooks/useColumns";

gsap.registerPlugin(useGSAP);

const query = `*[_type == "project" && featured == true && defined(thumbnail.asset)]
  | order(year desc, _createdAt asc)[0...6]{
    _id,
    title,
    "slug": slug.current,
    category,
    "services": services[]->title,
    year,
    "client": client->name,
    "image": thumbnail{asset, hotspot, crop, alt},
    "gallery": gallery[defined(asset)][0...4]{asset, hotspot, crop, alt}
  }`;

const STAGGER = 0.1;

function SelectedWorks() {
  const { data, error, loading } = useSanityQuery(query);
  const root = useRef(null);
  const columns = useColumns();

  // Heading: judul naik dari balik topeng, link menyusul. Hanya saat benar-benar terlihat
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ paused: true });

        tl.from(".sw-title", {
          yPercent: 110,
          duration: 0.9,
          ease: "power4.out",
          clearProps: "transform",
        }).from(
          ".sw-link",
          {
            opacity: 0,
            y: 16,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.25,
        );

        return revealOnView(root.current.querySelector(".sw-heading"), tl);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-6 py-24" aria-labelledby="selected-works-title">
      <div className="sw-heading flex items-end justify-between gap-6">
        <h2 id="selected-works-title" className="font-display text-[clamp(2rem,6vw,5rem)] leading-none text-primary">
          {/* Masker reveal: padding bawah + margin negatif menjaga descender tidak terpotong */}
          <span className="block overflow-hidden pb-[0.12em] mb-[-0.12em]">
            <span className="sw-title block">Karya pilihan</span>
          </span>
        </h2>
        <Link to="/works" className="sw-link shrink-0 underline underline-offset-4 transition-[text-underline-offset] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:underline-offset-8 motion-reduce:transition-none text-primary">
          Semua karya →
        </Link>
      </div>

      <div className="mt-12" aria-busy={loading}>
        {loading && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-4/5 rounded-xl bg-primary/10" />
            ))}
          </div>
        )}

        {error && <p role="alert">Karya belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada karya yang ditampilkan.</p>}

        {data &&
          data.length > 0 &&
          (() => {
            // Zigzag: kolom ganjil (ke-2, ke-4) turun satu langkah, sisanya di atas.
            // Kalau cuma 1 kolom (HP), tidak ada pergeseran.
            const lift = columns > 1 ? 1 : 0;

            return (
              <div
                className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 [--sw-step:3rem] md:[--sw-step:5rem]"
                style={{
                  rowGap: `calc(2rem + ${lift} * var(--sw-step))`,
                  paddingBottom: `calc(${lift} * var(--sw-step))`,
                }}
              >
                {data.map((project, index) => {
                  const n = index % columns;
                  const down = n % 2; // 0 = atas, 1 = turun
                  return (
                    <div key={project._id} style={{ transform: `translateY(calc(var(--sw-step) * ${down}))` }}>
                      <ProjectCard project={project} revealDelay={n * STAGGER} />
                    </div>
                  );
                })}
              </div>
            );
          })()}
      </div>
    </section>
  );
}

export default SelectedWorks;
