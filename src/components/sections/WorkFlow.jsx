import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps = [
  {
    title: "Free Consultation",
    text: "Yuk konsultasikan kebutuhan kreatifmu. Kamu bisa hubungi kami via chat, DM, Meeting Online, atau ketemu langsung.",
  },
  {
    title: "Take Action",
    text: "Tim kita bantu susun brief dan ngasih kamu solusi lewat rekomendasi paket yang paling cocok sama kebutuhanmu.",
  },
  {
    title: "Deal & Payment",
    text: "Sepakati proyekmu dan mulai proses pembayaran tanpa ribet. Admin kita setia menemanimu sampai proyeknya selesai.",
  },
  {
    title: "Time to Work!",
    text: "Waktunya tim bekerja! Kami siap memberikan yang terbaik untukmu. Setiap progresnya kami kabari secara berkala.",
  },
  {
    title: "Project Done",
    text: "Belum sesuai harapan? tenang aja, kamu bisa kasih catatan untuk tim. Nanti kami akan revisi sampai hasilnya sesuai deh. (S&K Berlaku)",
  },
];

// Skala node: 0 = belum sampai, 1 = sudah lewat, 2 = sedang aktif
const NODE_SCALE = [0.55, 1, 1.3];

// Garis bergelombang melewati pusat tiap node.
// Tiap segmen melengkung ke sisi bergantian (kiri/kanan) -> efek ular.
// amp = 0 di mobile sehingga garis lurus.
function buildPath(pts, amp, upTo) {
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i <= upTo; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const s = i % 2 ? 1 : -1;
    const dy = (b.y - a.y) * 0.45;
    d += ` C ${(a.x + s * amp).toFixed(1)} ${(a.y + dy).toFixed(1)}, ${(b.x + s * amp).toFixed(1)} ${(b.y - dy).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
}

function WorkFlow() {
  const container = useRef(null);

  useGSAP(
    () => {
      const root = container.current;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const stage = root.querySelector(".flow-stage");
        const track = root.querySelector(".flow-track");
        const progress = root.querySelector(".flow-progress");
        const head = root.querySelector(".flow-head");
        const q = (selector) => gsap.utils.toArray(selector, root);
        const dots = q(".flow-dot");
        const nodes = q(".flow-node");
        const fills = q(".flow-fill");
        const nums = q(".flow-num");
        const rings = q(".flow-ring");
        const texts = q(".flow-text");

        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        // arah masuk teks: kiri untuk step genap, kanan untuk ganjil (desktop)
        const offsetX = texts.map((_, i) => (isDesktop ? (i % 2 ? 56 : -56) : 24));

        // Kondisi awal
        gsap.set(nodes, { scale: NODE_SCALE[0] });
        gsap.set(fills, { scale: 0 });
        gsap.set(nums, { opacity: 0 });
        gsap.set(rings, { opacity: 0, scale: 1 });
        texts.forEach((el, i) => gsap.set(el, { opacity: 0.25, x: offsetX[i], y: 16 }));
        gsap.set(head, { opacity: 0 });

        const state = nodes.map(() => 0);
        const pulses = [];
        const proxy = { p: 0 };
        let lens = [];
        let total = 1;

        const setActive = (i, s) => {
          gsap.to(nodes[i], { scale: NODE_SCALE[s], duration: 0.6, ease: s === 2 ? "back.out(2.2)" : "power2.out", overwrite: "auto" });
          gsap.to(fills[i], { scale: s > 0 ? 1 : 0, duration: 0.4, ease: "power3.out", overwrite: "auto" });
          gsap.to(nums[i], { opacity: s > 0 ? 1 : 0, duration: 0.3, delay: s > 0 ? 0.1 : 0, overwrite: "auto" });
          gsap.to(texts[i], {
            opacity: s > 0 ? 1 : 0.25,
            x: s > 0 ? 0 : offsetX[i],
            y: s > 0 ? 0 : 16,
            duration: 0.6,
            ease: "power3.out",
            overwrite: "auto",
          });

          // ring pulse hanya untuk node yang sedang aktif
          pulses[i]?.kill();
          if (s === 2) {
            gsap.set(rings[i], { opacity: 0.5, scale: 1 });
            pulses[i] = gsap.to(rings[i], { scale: 1.9, opacity: 0, duration: 1.4, ease: "power2.out", repeat: -1 });
          } else {
            gsap.set(rings[i], { opacity: 0, scale: 1 });
          }
        };

        const apply = () => {
          const drawn = proxy.p * total;
          progress.style.strokeDashoffset = (total - drawn).toFixed(1);

          // Kepala garis mengikuti ujung gambar
          const pt = progress.getPointAtLength(drawn);
          head.setAttribute("cx", pt.x.toFixed(1));
          head.setAttribute("cy", pt.y.toFixed(1));
          head.style.opacity = proxy.p > 0 && proxy.p < 1 ? 1 : 0;

          let reached = -1;
          lens.forEach((len, i) => {
            if (proxy.p > 0 && drawn >= len - 0.5) reached = i;
          });

          nodes.forEach((_, i) => {
            const s = i > reached ? 0 : i === reached ? 2 : 1;
            if (state[i] === s) return;
            state[i] = s;
            setActive(i, s);
          });
        };

        const measure = () => {
          const box = stage.getBoundingClientRect();
          const pts = dots.map((dot) => {
            const r = dot.getBoundingClientRect();
            return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
          });
          const amp = window.matchMedia("(min-width: 768px)").matches ? 64 : 0;

          // Panjang garis sampai tiap node (diukur lewat path parsial)
          lens = pts.map((_, i) => {
            if (i === 0) return 0;
            progress.setAttribute("d", buildPath(pts, amp, i));
            return progress.getTotalLength();
          });

          const d = buildPath(pts, amp, pts.length - 1);
          progress.setAttribute("d", d);
          track.setAttribute("d", d);
          total = Math.max(lens[lens.length - 1], 1);
          progress.style.strokeDasharray = `${total} ${total}`;
          apply();
        };

        gsap.to(proxy, {
          p: 1,
          ease: "none",
          onUpdate: apply,
          scrollTrigger: { trigger: stage, start: "top 65%", end: "bottom 60%", scrub: 0.8 },
        });

        ScrollTrigger.create({
          trigger: stage,
          start: "top 65%",
          invalidateOnRefresh: true,
          onRefresh: measure,
        });

        measure();

        let cancelled = false;
        document.fonts?.ready.then(() => {
          if (!cancelled) ScrollTrigger.refresh();
        });

        return () => {
          cancelled = true;
          pulses.forEach((t) => t?.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: container },
  );

  return (
    <div ref={container} role="region" aria-labelledby="workflow-title" className="mt-28 text-primary">
      <h2 id="workflow-title" className="font-display text-[clamp(2rem,6vw,5rem)] leading-none">
        Alur Kerja Kami
      </h2>

      <div className="flow-stage relative mt-12 md:mt-20">
        {/* Garis bergelombang: track (samar) + progress (tergambar saat scroll) + kepala */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path className="flow-track" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
          <path className="flow-progress" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <circle className="flow-head" r="10" fill="currentColor" />
        </svg>

        <ol className="relative">
          {steps.map((step, i) => {
            const left = i % 2 === 0; // teks di kiri tulang punggung (desktop)
            return (
              <li key={step.title} className="flow-item grid min-h-36 grid-cols-[auto_1fr] items-center gap-x-5 md:min-h-60 md:grid-cols-[1fr_auto_1fr] md:gap-x-16">
                {/* .flow-dot = titik ukur (tidak di-scale), .flow-node = lingkaran yang membesar */}
                <span className="flow-dot relative z-10 col-start-1 row-start-1 flex size-16 items-center justify-center md:col-start-2 md:size-28">
                  <span className="flow-ring absolute size-14 rounded-full border-2 border-primary md:size-24" />
                  <span className="flow-node relative flex size-14 items-center justify-center rounded-full border-2 border-primary bg-background md:size-24 md:border-[3px]">
                    <span className="flow-fill absolute inset-0 rounded-full bg-primary" />
                    <span className="flow-num relative font-display text-3xl text-background md:text-5xl">{i + 1}</span>
                  </span>
                </span>

                <div className={`flow-text relative row-start-1 max-w-md py-2 md:max-w-lg ${left ? "col-start-2 md:col-start-1 md:justify-self-end md:text-right" : "col-start-2 md:col-start-3"}`}>
                  {/* Angka hantu raksasa di belakang teks */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-10 select-none font-display text-[9rem] leading-none text-transparent opacity-20 [-webkit-text-stroke:1.5px_currentColor] md:-top-16 md:text-[16rem] ${
                      left ? "right-0" : "right-0 md:left-0 md:right-auto"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span className="relative block text-sm uppercase tracking-[0.2em] opacity-60">Step {String(i + 1).padStart(2, "0")}</span>
                  <h3 className="relative mt-1 font-display text-4xl leading-none md:text-5xl lg:text-6xl">{step.title}</h3>
                  <p className="relative mt-3 text-lg leading-snug md:mt-4 md:text-xl">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default WorkFlow;
