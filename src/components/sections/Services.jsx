import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../../hooks/useSanityQuery";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// imageUrl: URL gambar dari field `image` di schema service (ganti nama field kalau berbeda)
const query = `*[_type == "service"] | order(order asc){
  _id,
  title,
  shortDescription,
  "imageUrl": image.asset->url
}`;

// Parameter CDN Sanity supaya gambar preview ringan
const previewSrc = (url) => `${url}?w=640&h=480&fit=crop&auto=format&q=75`;

function Services() {
  const { data, error, loading } = useSanityQuery(query);
  const [active, setActive] = useState(-1); // index layanan yang sedang di-hover
  const listWrap = useRef(null);
  const previewRef = useRef(null);
  const moveX = useRef(null);
  const moveY = useRef(null);

  // Reveal: tiap layanan jatuh dari atas (tertahan garis barisnya) saat barisnya masuk layar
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

  // Siapkan preview: tersembunyi, berpusat di kursor, dan mengikuti mouse dengan halus
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
    moveX.current = gsap.quickTo(el, "x", { duration: reduce ? 0 : 0.5, ease: "power3" });
    moveY.current = gsap.quickTo(el, "y", { duration: reduce ? 0 : 0.5, ease: "power3" });

    return () => gsap.killTweensOf(el);
  }, []);

  // Muncul/hilang saat ada layanan yang di-hover
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;

    const show = active >= 0;
    gsap.to(el, {
      autoAlpha: show ? 1 : 0,
      scale: show ? 1 : 0.6,
      duration: show ? 0.35 : 0.25,
      ease: show ? "back.out(1.6)" : "power2.out",
      overwrite: "auto",
    });
  }, [active]);

  // Hanya untuk mouse (layar sentuh tidak punya hover)
  const onEnter = (event, index) => {
    if (event.pointerType !== "mouse") return;
    // Pertama kali muncul: langsung taruh di posisi kursor, jangan meluncur dari pojok
    if (active === -1) gsap.set(previewRef.current, { x: event.clientX, y: event.clientY });
    moveX.current?.(event.clientX);
    moveY.current?.(event.clientY);
    setActive(index);
  };

  const onMove = (event) => {
    if (event.pointerType !== "mouse") return;
    moveX.current?.(event.clientX);
    moveY.current?.(event.clientY);
  };

  const onLeave = (event) => {
    if (event.pointerType !== "mouse") return;
    setActive(-1);
  };

  return (
    // text-primary di section diwariskan ke seluruh teks di dalamnya
    <section className="px-6 py-24 text-primary" aria-labelledby="services-title">
      <div className="flex items-end justify-between gap-6">
        <h2 id="services-title" className="font-display text-[clamp(2.4rem,7vw,6rem)] leading-none">
          Bisa bantu apa?
        </h2>
        <Link to="/services" className="shrink-0 underline underline-offset-4">
          Semua layanan →
        </Link>
      </div>

      <div ref={listWrap} className="mt-12" aria-busy={loading}>
        {loading && (
          <div className="space-y-px">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 bg-foreground/10" />
            ))}
          </div>
        )}

        {error && <p role="alert">Layanan belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada layanan yang ditampilkan.</p>}

        {data && data.length > 0 && (
          <ol className="border-t border-primary">
            {data.map((service, index) => (
              <li
                key={service._id}
                data-service-row
                onPointerEnter={(event) => onEnter(event, index)}
                onPointerMove={onMove}
                onPointerLeave={onLeave}
                className="group grid gap-4 overflow-hidden border-b border-primary py-8 md:grid-cols-12 md:items-baseline"
              >
                <span className="text-sm md:col-span-1">{String(index + 1).padStart(2, "0")}</span>
                {/* Hover: judul bergeser ke kanan dan berganti ke warna secondary */}
                <h3 className="font-display text-4xl will-change-transform transition-[translate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:text-secondary md:col-span-6 md:text-6xl md:group-hover:translate-x-10">
                  {service.title}
                </h3>
                {service.shortDescription && <p className="max-w-md md:col-span-5">{service.shortDescription}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Preview foto layanan: mengikuti kursor, hanya dekoratif */}
      <div ref={previewRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-40 aspect-4/3 w-[clamp(14rem,22vw,22rem)] overflow-hidden bg-primary/10 shadow-2xl">
        {data?.map((service, index) =>
          service.imageUrl ? (
            <img
              key={service._id}
              src={previewSrc(service.imageUrl)}
              alt=""
              width={640}
              height={480}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${index === active ? "opacity-100" : "opacity-0"}`}
            />
          ) : null,
        )}
      </div>
    </section>
  );
}

export default Services;
