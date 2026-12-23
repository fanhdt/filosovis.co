import { useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../../hooks/useSanityQuery";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const VISIBLE_COUNT = 4;

const query = `*[_type == "service"] | order(order asc){
  _id,
  title,
  shortDescription
}`;

function Services() {
  const { data, error, loading } = useSanityQuery(query);
  const visible = data?.slice(0, VISIBLE_COUNT) ?? [];

  const listWrap = useRef(null);

  useGSAP(
    () => {
      const wrap = listWrap.current;
      if (!wrap) return;
      const rows = gsap.utils.toArray("[data-service-row]", wrap);
      if (!rows.length) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        rows.forEach((row) => {
          gsap.from(row.children, {
            yPercent: -140,
            opacity: 0,
            duration: 1,
            ease: "power4.out",
            stagger: 0.09,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: row, start: "top 92%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: listWrap, dependencies: [data], revertOnUpdate: true },
  );

  return (
    // text-primary di section diwariskan ke seluruh teks di dalamnya
    <section className="px-6 py-24 text-primary" aria-labelledby="services-title">
      <div className="flex items-end justify-between gap-6">
        <h2 id="services-title" className="font-display text-[clamp(2.4rem,7vw,6rem)] leading-none">
          Layanan Kami
        </h2>
        <Link to="/services" className="shrink-0 underline underline-offset-4">
          Semua layanan →
        </Link>
      </div>

      <div ref={listWrap} className="mt-12" aria-busy={loading}>
        {loading && (
          <div className="space-y-px">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-foreground/10" />
            ))}
          </div>
        )}

        {error && <p role="alert">Layanan belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada layanan yang ditampilkan.</p>}

        {data && data.length > 0 && (
          <>
            <ol className="border-t border-primary">
              {visible.map((service, index) => (
                <li
                  key={service._id}
                  data-service-row
                  className="group grid gap-4 overflow-hidden border-b border-primary py-8 md:grid-cols-12 md:items-baseline"
                >
                  <span className="font-display text-3xl leading-none md:col-span-2 md:text-5xl">{String(index + 1).padStart(2, "0")}.</span>
                  <h3 className="font-display text-4xl will-change-transform transition-[translate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:text-secondary md:col-span-5 md:text-6xl md:group-hover:translate-x-10">
                    {service.title}
                  </h3>
                  {service.shortDescription && <p className="max-w-md md:col-span-5">{service.shortDescription}</p>}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}

export default Services;
