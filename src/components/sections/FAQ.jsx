import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronDown } from "lucide-react";
import { WHITE_GRADIENT } from "../../lib/gradients";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const faqs = [
  {
    q: "Bagaimana Cara Mulai Kerjasama?",
    a: "Konsultasi aja dulu (Gratis)! Ceritakan semua kebutuhanmu, lalu tim akan memberi solusi kreatif dengan penawaran terbaik.",
  },
  {
    q: "Brandku Diluar Kota, Gimana Dong?",
    a: "Aman banget! Karena layanan dan produk kami berbasis digital, jarak bukanlah halangan. Kamu bisa menghubungi TIM kami via daring kapanpun dan dimanapun.",
  },
  {
    q: "Komunikasinya Lewat Apa?",
    a: "Tim kami tersedia untuk meeting secara offline (satu domisili) dan online melalui berbagai saluran/aplikasi. Admin aktif 24 jam untuk membantu komunikasi selama proyekmu berlangsung.",
  },
];

function FAQ() {
  const container = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(null); // index yang terbuka, null = semua tertutup

  // Kunci tinggi daftar = semua kartu tertutup + jawaban terpanjang, supaya expand/collapse
  // tidak menggeser tombol WhatsApp maupun section di bawahnya.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const lock = () => {
      const cards = [...list.children];
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const base =
        cards.reduce((sum, card) => {
          const btn = card.querySelector("button");
          const border = card.offsetHeight - card.clientHeight; // tebal border kartu
          return sum + btn.offsetHeight + border;
        }, 0) +
        gap * (cards.length - 1);
      const tallest = Math.max(...cards.map((card) => card.querySelector("[role='region'] > div").scrollHeight));
      list.style.minHeight = `${base + tallest}px`;
    };

    lock();
    window.addEventListener("resize", lock);
    document.fonts?.ready.then(lock);
    return () => {
      window.removeEventListener("resize", lock);
      list.style.minHeight = "";
    };
  }, []);

  // Animasi masuk sederhana (sekali saja, tanpa pin)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: container.current, start: "top 70%", once: true },
        });

        tl.from(".faq-title-line", { yPercent: 140, duration: 1, ease: "power4.out" })
          .from(".faq-card", { opacity: 0, y: 32, scale: 0.97, duration: 0.7, ease: "power3.out", stagger: 0.1 }, 0.3)
          .from(".faq-cta", { opacity: 0, y: 16, duration: 0.6, ease: "power3.out" }, "-=0.3");
      });

      return () => mm.revert();
    },
    { scope: container },
  );

  return (
    <section ref={container} id="faq" data-nav-theme="light" aria-labelledby="faq-title" className={`relative overflow-hidden ${WHITE_GRADIENT} px-6 py-20 text-primary md:px-10 md:py-28`}>
      {/* Blob warna lembut di belakang, supaya efek kaca pada kartu terlihat */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -left-24 top-10 size-96 rounded-full bg-primary/20 blur-3xl" />
        <span className="absolute -right-24 bottom-0 size-96 rounded-full bg-cyan-300/30 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl">
        <h2 id="faq-title" className="text-center font-display text-[clamp(2rem,5vw,4.5rem)] leading-[1.05]">
          <span className="my-[-0.08em] block overflow-hidden py-[0.08em]">
            <span className="faq-title-line block">Pertanyaan yang sering ditanyakan</span>
          </span>
        </h2>

        <div ref={listRef} className="mt-10 flex flex-col gap-3 md:mt-14 md:gap-4">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className="faq-card relative overflow-hidden rounded-2xl border border-white/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.75)_0%,rgba(255,255,255,0.35)_100%)] shadow-[0_8px_30px_rgba(0,0,0,0.07),inset_0_1.5px_0_rgba(255,255,255,0.95)] backdrop-blur-xl backdrop-saturate-150"
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/50 to-transparent" />

                <h3 className="relative">
                  <button
                    type="button"
                    id={`faq-btn-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 px-5 py-4 text-left text-base font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary md:px-6 md:py-5 md:text-lg"
                  >
                    <span>{item.q}</span>
                    <ChevronDown aria-hidden="true" className={`size-5 shrink-0 text-primary transition-transform duration-300 ease-out motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                </h3>

                {/* grid-rows 0fr -> 1fr: tinggi panel beranimasi tanpa perlu mengukur */}
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-btn-${i}`}
                  className={`relative grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-base leading-relaxed opacity-80 md:px-6 md:pb-6 md:text-lg">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
