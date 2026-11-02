import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BLUE_GRADIENT } from "../../lib/gradients";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const points = [
  {
    title: "Teman Konsultasi",
    description: "Kami mendengarkan dulu, baru mencari solusi. Komunikasinya santai dan menyesuaikan siapa kamu.",
  },
  {
    title: "Membawa Visi",
    description: "Ide kamu kami bantu terjemahkan jadi karya yang punya arah, bukan sekadar tampil bagus.",
  },
  {
    title: "Budget Relatif",
    description: "Biaya proyek menyesuaikan kebutuhan. Mulai dari yang kecil pun bisa kita obrolkan.",
  },
];

const ITEM_STAGGER = 0.18; // jeda antar item (detik)
const LIST_DELAY = 0.35; // list menunggu heading mulai dulu (hanya saat heading dan list terlihat bersamaan)

// Pecah teks jadi baris sesuai pemenggalan nyata di layar, tiap baris dibungkus mask overflow-hidden.
// Dipakai sebagai pengganti SplitText supaya tidak bergantung versi GSAP.
function splitLines(el, text) {
  const words = text.split(" ");
  el.textContent = "";

  const spans = words.map((word, i) => {
    const span = document.createElement("span");
    span.textContent = word;
    el.appendChild(span);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    return span;
  });

  // Kelompokkan kata berdasarkan posisi vertikalnya
  const lines = [];
  let lastTop = null;
  spans.forEach((span) => {
    const top = Math.round(span.getBoundingClientRect().top);
    if (lastTop === null || Math.abs(top - lastTop) > 4) {
      lines.push([]);
      lastTop = top;
    }
    lines[lines.length - 1].push(span.textContent);
  });

  el.textContent = "";
  lines.forEach((line) => {
    // padding bawah + margin negatif: descender tidak terpotong dan tinggi heading tidak berubah
    const mask = document.createElement("span");
    mask.className = "block overflow-hidden pb-[0.12em] -mb-[0.12em]";
    const inner = document.createElement("span");
    inner.className = "pos-line-inner block whitespace-nowrap";
    inner.textContent = line.join(" ");
    mask.appendChild(inner);
    el.appendChild(mask);
  });

  return el.querySelectorAll(".pos-line-inner");
}

function Positioning() {
  const root = useRef(null);
  const listRef = useRef(null);

  useGSAP(
    () => {
      const section = root.current;
      const list = listRef.current;
      const heading = section.querySelector("#positioning-title");
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          hover: "(hover: hover) and (pointer: fine)",
          wide: "(min-width: 768px)",
        },
        (context) => {
          const { motion, hover, wide } = context.conditions;
          if (!motion) return; // reduced motion: tampil statis seperti semula

          const cleanups = [];
          let cancelled = false;

          /* ---------- 1. Heading: reveal per baris dari bawah ke atas ---------- */
          const original = heading.textContent.replace(/\s+/g, " ").trim();
          let headingRevealed = false;
          let lastWidth = 0;

          const split = () => {
            const inners = splitLines(heading, original);
            lastWidth = heading.clientWidth;
            if (!headingRevealed) gsap.set(inners, { yPercent: 115, opacity: 0 });
          };
          split();

          ScrollTrigger.create({
            trigger: heading,
            start: "top 85%",
            once: true,
            onEnter: () => {
              headingRevealed = true;
              gsap.to(heading.querySelectorAll(".pos-line-inner"), {
                yPercent: 0,
                opacity: 1,
                duration: 1,
                ease: "power4.out",
                stagger: 0.12,
                clearProps: "transform,opacity",
              });
            },
          });

          // Pecah ulang kalau lebar berubah (resize/rotate) atau font selesai dimuat, supaya baris selalu akurat
          let frame = 0;
          const observer = new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
              if (Math.abs(heading.clientWidth - lastWidth) >= 1) split();
            });
          });
          observer.observe(heading);

          document.fonts?.ready.then(() => {
            if (cancelled) return;
            split();
            ScrollTrigger.refresh();
          });

          /* ---------- 2-5. Item: garis, nomor, judul, deskripsi ---------- */
          const parts = gsap.utils.toArray(".pos-item", section).map((li) => ({
            li,
            rule: li.querySelector(".pos-rule"),
            num: li.querySelector(".pos-num"),
            title: li.querySelector(".pos-title"),
            titleInner: li.querySelector(".pos-title-inner"),
            desc: li.querySelector(".pos-desc"),
            ready: false, // hover baru aktif setelah reveal selesai
          }));

          const addItem = (tl, p, at, i) => {
            tl.from(p.rule, { scaleX: 0, duration: 0.9, ease: "power3.inOut", clearProps: "transform" }, at)
              .from(p.num, { x: -12, opacity: 0, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity" }, at + 0.15 + i * 0.04)
              .from(p.titleInner, { yPercent: 110, duration: 0.8, ease: "power4.out", clearProps: "transform" }, at + 0.25)
              .from(p.desc, { y: 16, opacity: 0, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity" }, at + 0.45);
          };

          if (wide) {
            // Desktop/tablet: tiga item berdampingan, garis digambar berurutan dalam satu timeline
            const tl = gsap.timeline({
              scrollTrigger: { trigger: list, start: "top 85%", once: true },
              onComplete: () => parts.forEach((p) => (p.ready = true)),
            });
            parts.forEach((p, i) => addItem(tl, p, LIST_DELAY + i * ITEM_STAGGER, i));
          } else {
            // Mobile: item bertumpuk, jadi tiap item punya trigger sendiri
            parts.forEach((p, i) => {
              const tl = gsap.timeline({
                scrollTrigger: { trigger: p.li, start: "top 90%", once: true },
                onComplete: () => (p.ready = true),
              });
              addItem(tl, p, 0, i);
            });
          }

          /* ---------- 6. Parallax halus (hanya layar lebar) ---------- */
          if (wide) {
            gsap.fromTo(heading, { y: -28 }, { y: 28, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });

            parts.forEach((p, i) => {
              const d = (i + 1) * 8; // 8, 16, 24px: selisih antar item sangat kecil
              gsap.fromTo(p.li, { y: d }, { y: -d, ease: "none", scrollTrigger: { trigger: list, start: "top bottom", end: "bottom top", scrub: true } });
            });
          }

          /* ---------- 7. Hover (hanya perangkat dengan mouse) ---------- */
          if (hover) {
            parts.forEach((p) => {
              const hoverTl = gsap.timeline({ paused: true, defaults: { duration: 0.35, ease: "power3.out" } });
              hoverTl.to(p.rule, { opacity: 1, scaleY: 2, transformOrigin: "0% 0%" }, 0).to(p.num, { x: 8 }, 0).to(p.title, { y: -4 }, 0).to(p.desc, { opacity: 1 }, 0);

              const enter = () => {
                if (p.ready) hoverTl.play();
              };
              const leave = () => hoverTl.reverse();

              p.li.addEventListener("pointerenter", enter);
              p.li.addEventListener("pointerleave", leave);
              cleanups.push(() => {
                p.li.removeEventListener("pointerenter", enter);
                p.li.removeEventListener("pointerleave", leave);
              });
            });
          }

          return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            observer.disconnect();
            cleanups.forEach((fn) => fn());
            heading.textContent = original; // kembalikan teks asli (tanpa pembungkus baris)
          };
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className={`relative isolate overflow-hidden ${BLUE_GRADIENT} px-6 pb-32 pt-24 text-background`} aria-labelledby="positioning-title">
      <h2 id="positioning-title" className="max-w-5xl font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
        Kerja bareng kami rasanya begini.
      </h2>

      <ul ref={listRef} className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
        {points.map((point, index) => (
          <li key={point.title} className="pos-item relative pt-6">
            {/* Garis atas: dibuat dari elemen sendiri supaya bisa digambar dengan scaleX */}
            <span aria-hidden="true" className="pos-rule absolute left-0 top-0 h-px w-full origin-top-left bg-background opacity-40" />
            <span className="pos-num inline-block text-sm opacity-60">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="pos-title mt-4 font-display text-3xl md:text-4xl">
              <span className="block overflow-hidden pb-[0.12em] mb-[-0.12em]">
                <span className="pos-title-inner block">{point.title}</span>
              </span>
            </h3>
            <p className="pos-desc mt-4 max-w-sm opacity-80">{point.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Positioning;
