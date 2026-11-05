import { useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FaBehance, FaDribbble, FaFacebookF, FaInstagram, FaLinkedinIn, FaThreads, FaTiktok, FaYoutube } from "react-icons/fa6";
import MediaCard from "../ui/MediaCard";
import { workPhotos, solusiPhoto } from "../../lib/heroPhotos";
import { BLUE_GRADIENT, WHITE_GRADIENT } from "../../lib/gradients";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const introTitle = ["We Create to", "be Seen"];
const lines = ["Creative agency", "yang ngerti", "kamu."];
const statement = ["Bukan cuma", "bikin sesuatu", "yang Keren."];

const words = [
  { label: "Content", angle: 270 },
  { label: "Design", angle: 180 },
  { label: "Digital", angle: 0 },
  { label: "Ide", angle: 90 },
];

const ringDepths = [0.4, 0.95, 1.5, 2.05, 2.6, 3.15, 3.6, 4.1];

const stats = [
  { value: 300, suffix: "+", label: "Brands" },
  { value: 3000, suffix: "+", label: "Project" },
  { value: 30000, suffix: "+", label: "Campaign" },
];
const STAT_START = 3.8;
const STAT_GAP = 0.7;
const STAT_EXIT = [6.3, 6.8];

const SOL_START = 6.95;
const SOL_GAP = 0.15;
const SOL_PHOTO = [6.9, 7.6];
const SOL_ZOOM = [6.9, 8.1];
const WHATSAPP_NUMBER = "6289519870168";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo Filosovis, saya mau konsultasi gratis.")}`;

const formatStat = (s, p) => `${s.prefix ?? ""}${Math.round(s.value * p).toLocaleString("id-ID")}${s.suffix ?? ""}`;

const socials = [
  // Kiri
  { name: "LinkedIn", href: "https://id.linkedin.com/company/filosovis", side: 0, color: "#0a66c2", rate: 1.45, icon: <FaLinkedinIn className="size-[52%]" aria-hidden="true" /> },
  { name: "Behance", href: "https://www.behance.net/filosovis", side: 0, color: "#1769ff", rate: 1.8, icon: <FaBehance className="size-[52%]" aria-hidden="true" /> },
  { name: "Threads", href: "https://www.threads.com/@filosovis.co", side: 0, color: "#101010", rate: 1.4, icon: <FaThreads className="size-[52%]" aria-hidden="true" /> },
  { name: "Dribbble", href: "https://dribbble.com/filosovis", side: 0, color: "#ea4c89", rate: 1.7, icon: <FaDribbble className="size-[52%]" aria-hidden="true" /> },
  // Kanan
  { name: "Instagram", href: "https://www.instagram.com/filosovis.co?cplk=ZDNlZDc0MzIxNw==", side: 1, color: "#e1306c", rate: 1.55, icon: <FaInstagram className="size-[52%]" aria-hidden="true" /> },
  { name: "TikTok", href: "https://www.tiktok.com/@filosovis", side: 1, color: "#000000", rate: 1.9, icon: <FaTiktok className="size-[52%]" aria-hidden="true" /> },
  { name: "YouTube", href: "https://www.youtube.com/@filosovis", side: 1, color: "#ff0000", rate: 1.3, icon: <FaYoutube className="size-[52%]" aria-hidden="true" /> },
  { name: "Facebook", href: "https://www.facebook.com/people/Filosovis/61576108328588/", side: 1, color: "#1877f2", rate: 1.65, icon: <FaFacebookF className="size-[52%]" aria-hidden="true" /> },
];

const VIDEO_PATTERN = /\.(mp4|webm|ogg|mov)(\?.*)?$/i;

const works = workPhotos.map((p, i) => ({ id: `work-${i + 1}`, isVideo: VIDEO_PATTERN.test(p.src), ...p }));
// Foto di stasiun 2 (di samping statement), 8 foto dengan z berbeda-beda

// ---------- Matematika kamera ----------
const TAU = Math.PI * 2;
const K = Math.LN2 * 2; // laju zoom: tiap 1 satuan jarak = skala x4
const STATIONS = 8.3; // total jarak tempuh kamera
const DWELL = 0.55; // 0 = laju konstan, makin besar = makin lama berhenti di stasiun

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const ramp = (v, a, b) => smooth((v - a) / (b - a));

// ---------- Acak ----------
const rand = (a, b) => a + Math.random() * (b - a);

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Pilih n sel yang saling bersebelahan (tumbuh dari satu sel awal), jadi tidak ada yang terpisah sendiri.
// rolls = angka acak yang disimpan, supaya hasilnya tetap sama saat layar di-resize
function cluster(n, cols, rows, rolls) {
  const total = cols * rows;
  const picked = [Math.floor(rolls[0] * total)];
  let step = 1;
  while (picked.length < Math.min(n, total)) {
    const frontier = [];
    for (let c = 0; c < total; c++) {
      if (picked.includes(c)) continue;
      const cx = c % cols;
      const cy = Math.floor(c / cols);
      if (picked.some((p) => Math.abs((p % cols) - cx) + Math.abs(Math.floor(p / cols) - cy) === 1)) frontier.push(c);
    }
    picked.push(frontier[Math.floor(rolls[step++ % rolls.length] * frontier.length)]);
  }
  return picked;
}

// Titik di jalur persegi (mulai dari kiri atas, searah jarum jam) beserta arah normal ke luar.
// ex/ey = setengah lebar/tinggi jalur, s = jarak tempuh sepanjang jalur
function ringPoint(s, ex, ey) {
  const long = 2 * ex;
  const short = 2 * ey;
  if (s < long) return { x: -ex + s, y: -ey, nx: 0, ny: -1 };
  s -= long;
  if (s < short) return { x: ex, y: -ey + s, nx: 1, ny: 0 };
  s -= short;
  if (s < long) return { x: ex - s, y: ey, nx: 0, ny: 1 };
  s -= long;
  return { x: -ex, y: ey - s, nx: -1, ny: 0 };
}

// Progress scroll (0..1) -> posisi kamera, melambat di tiap stasiun (bilangan bulat)
function cameraAt(progress) {
  const u = progress * STATIONS;
  const k = Math.floor(u);
  const f = u - k;
  return k + f - (DWELL / TAU) * Math.sin(TAU * f);
}

// d = jarak elemen ke kamera. d > 0: di depan (jauh), d < 0: sudah terlewati
function depthOf(d, blurMul) {
  const s = Math.exp(-d * K);
  const sigma = d >= 0 ? 0.8 : 0.3;
  const o = Math.exp(-(d * d) / (2 * sigma * sigma));
  const b = (d >= 0 ? Math.min(d * 2.2, 8) : Math.min(-d * 12, 14)) * blurMul;
  return { s, o, b };
}

function paint(el, x, y, s, o, b) {
  if (o < 0.005) {
    el.style.opacity = "0";
    return;
  }
  el.style.opacity = o.toFixed(3);
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
  el.style.filter = b > 0.3 ? `blur(${b.toFixed(1)}px)` : "none";
}

const depth = (z, rate) => ({ "data-z": z, "data-rate": rate });

// Kartu foto (stasiun 2) bergaya polaroid. .photo-tilt = elemen yang dimiringkan secara acak

function Hero() {
  const container = useRef(null);

  useGSAP(
    () => {
      const root = container.current;
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { desktop } = context.conditions;
          // length mengikuti STATIONS (8.3) supaya kecepatan scroll bagian lama tetap sama
          const cfg = desktop ? { length: 13.9, rx: 0.34, ry: 0.17, blurMul: 1 } : { length: 11.7, rx: 0.3, ry: 0.2, blurMul: 0.6 };

          const q = (selector) => gsap.utils.toArray(selector, root);
          const items = q(".depth-item").map((el) => ({
            el,
            z: Number(el.dataset.z),
            rate: Number(el.dataset.rate),
            off: { x: 0, y: 0 },
          }));
          const introMasks = q(".intro-mask");
          const rings = q(".orbit-ring");
          const wordItems = q(".orbit-word");
          const wordInners = q(".orbit-word-inner");
          const dot = root.querySelector(".orbit-dot");
          const footer = root.querySelector(".hero-footer");
          const statTitle = root.querySelector(".stat-title");
          const statCards = q(".stat-card");
          const statNums = q(".stat-num");
          const solItems = q(".sol-item");
          const solPhoto = root.querySelector(".sol-photo");
          const solImg = root.querySelector(".sol-img");

          const scatterItems = [];
          q("[data-scatter]").forEach((list) => {
            const kids = [...list.children];
            const slots = shuffle(kids.map((_, i) => i));

            if (list.dataset.scatter === "ring") {
              const phase = Math.random(); // titik awal putaran (mobile), acak tiap muat halaman

              // Hitung jumlah ikon per sisi, dan nomor urut tiap ikon di sisinya (atas ke bawah)
              const sideCount = [0, 0];
              kids.forEach((el) => {
                sideCount[Number(el.dataset.side) || 0]++;
              });
              const sideSeen = [0, 0];

              kids.forEach((el, i) => {
                const side = Number(el.dataset.side) || 0; // 0 = kiri, 1 = kanan
                const idx = sideSeen[side]++;
                scatterItems.push({
                  el,
                  ring: {
                    slot: slots[i],
                    n: kids.length,
                    phase,
                    side,
                    idx,
                    count: sideCount[side],
                    j: rand(-0.12, 0.12),
                    o: rand(0, 0.6),
                  },
                });
              });
              return;
            }

            const rolls = Array.from({ length: 64 }, () => Math.random());
            const gap = Number(list.dataset.gap) || 1.08; // makin besar, makin renggang (foto miring butuh ruang lebih)
            kids.forEach((el, i) => {
              scatterItems.push({ el, fit: { rolls, slot: slots[i], n: kids.length, gap, rx: Math.random(), ry: Math.random() } });
              const tilt = el.querySelector(".photo-tilt");
              if (tilt) tilt.style.rotate = `${rand(-12, 12).toFixed(1)}deg`;
            });
          });

          // Kartu platform idle: bergoyang pelan terus-menerus (di wrapper dalam, supaya tidak bentrok dengan transform kedalaman)
          q(".card-float").forEach((el) => {
            gsap.set(el, { rotation: rand(-9, 9) });
            gsap.to(el, {
              x: rand(-8, 8),
              y: rand(8, 14) * (Math.random() < 0.5 ? -1 : 1),
              rotation: rand(-9, 9),
              duration: rand(1.8, 3),
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              delay: rand(0, 1.2),
            });
          });

          gsap.from(".intro-line", {
            yPercent: 140,
            duration: 1.1,
            ease: "power4.out",
            stagger: 0.12,
            onComplete: () => gsap.set(introMasks, { overflow: "visible" }),
          });
          gsap.from(".intro-fade", {
            opacity: 0,
            y: 24,
            duration: 0.8,
            delay: 0.5,
            ease: "power3.out",
            stagger: 0.08,
          });

          let stage = { w: 0, h: 0 };
          let current = 0;
          let target = 0;

          const render = (c) => {
            items.forEach(({ el, z, rate, off }) => {
              const { s, o, b } = depthOf((z - c) * rate, cfg.blurMul);
              const gate = z === 0 ? 1 : ramp(c, z - 0.75, z - 0.25);
              paint(el, off.x * (s - 1), off.y * (s - 1), s, o * gate, b);
              el.style.zIndex = String(Math.round(s * 10));
            });

            const f = ramp(c, 0.55, 0.95) * (1 - ramp(c, 1.15, 1.5));
            footer.style.opacity = f.toFixed(3);
            footer.style.transform = `translate3d(0, ${((1 - f) * 40).toFixed(1)}px, 0)`;
            footer.style.visibility = f < 0.02 ? "hidden" : "visible";

            rings.forEach((el, i) => {
              const { s, o } = depthOf(ringDepths[i] - c, 0);
              paint(el, 0, 0, s, o * 0.3, 0);
            });

            const gateO = ramp(c, 2.3, 2.8);
            const spin = Math.max(0, c - 2.2) * 1.6;
            const rx = stage.w * cfg.rx;
            const ry = stage.h * cfg.ry;

            wordItems.forEach((item, i) => {
              const theta = (words[i].angle * Math.PI) / 180 + spin;
              const sinT = Math.sin(theta);
              const d = 3 - 0.4 * sinT - c;
              const { s, o, b } = depthOf(d, cfg.blurMul);
              paint(wordInners[i], rx * Math.cos(theta) * s, ry * sinT * s, s, o * gateO, b);
              item.style.zIndex = String(Math.round(s * 10));
            });

            // Titik tengah: lingkaran vektor (clip-path) yang menelan layar
            const maxR = Math.hypot(stage.w, stage.h) / 2 + 40;
            const r = Math.min(maxR, 6 * Math.exp(7 * Math.max(0, c - 3)));
            dot.style.opacity = gateO.toFixed(3);
            dot.style.clipPath = `circle(${r.toFixed(1)}px at 50% 50%)`;

            const navTheme = r > stage.h / 2 ? "light" : "primary";
            if (root.dataset.navTheme !== navTheme) {
              root.dataset.navTheme = navTheme;
              window.dispatchEvent(new Event("navthemechange"));
            }

            const exit = 1 - ramp(c, STAT_EXIT[0], STAT_EXIT[1]);
            const exitShift = (1 - exit) * 60;

            const tIn = ramp(c, 3.6, 4.0);
            statTitle.style.opacity = (tIn * exit).toFixed(3);
            statTitle.style.transform = `translate3d(0, ${((1 - tIn) * 30 - exitShift).toFixed(1)}px, 0)`;

            statCards.forEach((el, i) => {
              const start = STAT_START + i * STAT_GAP;
              const p = ramp(c, start, start + 0.35);
              el.style.opacity = (p * exit).toFixed(3);
              el.style.transform = `translate3d(0, ${((1 - p) * 120 - exitShift).toFixed(1)}px, 0)`;

              statNums[i].textContent = formatStat(stats[i], ramp(c, start + 0.1, start + STAT_GAP));
            });

            // Satu Pintu (stasiun 5): teks naik satu per satu, foto terbuka dari kanan lalu zoom-out pelan
            solItems.forEach((el, i) => {
              const start = SOL_START + i * SOL_GAP;
              const p = ramp(c, start, start + 0.4);
              el.style.opacity = p.toFixed(3);
              el.style.transform = `translate3d(0, ${((1 - p) * 80).toFixed(1)}px, 0)`;
              el.style.visibility = p < 0.02 ? "hidden" : "visible";
            });

            const pp = ramp(c, SOL_PHOTO[0], SOL_PHOTO[1]);
            solPhoto.style.clipPath = `inset(0 0 0 ${((1 - pp) * 100).toFixed(1)}% round 1.5rem)`;
            solImg.style.transform = `scale(${(1.25 - 0.25 * ramp(c, SOL_ZOOM[0], SOL_ZOOM[1])).toFixed(4)})`;
          };

          const measure = () => {
            items.forEach(({ el }) => {
              el.style.transform = "none";
            });

            const sRect = root.getBoundingClientRect();
            const lineW = Math.max(
              ...q(".intro-line").map((line) => {
                const range = document.createRange();
                range.selectNodeContents(line);
                return range.getBoundingClientRect().width;
              }),
            );
            const titleRect = root.querySelector("#hero-title").getBoundingClientRect();
            const subRect = root.querySelector(".intro-sub").getBoundingClientRect();
            const textBox = {
              cx: sRect.width / 2,
              cy: (titleRect.top + subRect.bottom) / 2 - sRect.top,
              hw: lineW / 2,
              hh: (subRect.bottom - titleRect.top) / 2,
            };

            // Tempatkan elemen acak di dalam areanya (px), sebelum diukur
            scatterItems.forEach(({ el, ring, fit }) => {
              const parent = el.parentElement;
              const W = parent.clientWidth;
              const H = parent.clientHeight;
              const w = el.offsetWidth;
              const h = el.offsetHeight;

              if (ring && !desktop) {
                // Mobile: ikon melingkari teks penuh (atas, kanan, bawah, kiri) di jalur persegi, jarak antar ikon merata
                const ex = textBox.hw + w * 0.5 + w / 2;
                const ey = textBox.hh + h * 0.5 + h / 2;
                const perimeter = 4 * (ex + ey);
                const s = (((((ring.slot + 0.5 + ring.j) / ring.n + ring.phase) % 1) + 1) % 1) * perimeter;
                const p = ringPoint(s, ex, ey);
                const x = textBox.cx + p.x + p.nx * ring.o * w * 0.5;
                const y = textBox.cy + p.y + p.ny * ring.o * h * 0.5;
                el.style.left = `${Math.min(W - w - 6, Math.max(6, x - w / 2)).toFixed(1)}px`;
                el.style.top = `${Math.min(H - h - 6, Math.max(6, y - h / 2)).toFixed(1)}px`;
                return;
              }

              if (ring) {
                // Desktop: busur kiri (side 0) dan kanan (side 1), idx 0 di paling atas
                const ARC = (68 * Math.PI) / 180;
                const t = (ring.idx + 0.5 + ring.j) / ring.count;
                const a = -ARC + t * 2 * ARC;
                const stagger = (ring.idx % 2) * w * 0.5 + ring.o * w * 0.3;
                const bulge = w * 1.4 + stagger;
                const offX = textBox.hw + w * 0.8 + bulge * Math.cos(a);
                const range = textBox.hh * 1.15;
                const x = textBox.cx + (ring.side === 0 ? -offX : offX);
                const y = textBox.cy + (range * Math.sin(a)) / Math.sin(ARC);
                el.style.left = `${Math.min(W - w - 6, Math.max(6, x - w / 2)).toFixed(1)}px`;
                el.style.top = `${Math.min(H - h - 6, Math.max(6, y - h / 2)).toFixed(1)}px`;
                return;
              }

              const cols = Math.max(1, Math.floor(W / (w * fit.gap)));
              const rows = Math.max(1, Math.floor(H / (h * fit.gap)));
              const cells = cluster(fit.n, cols, rows, fit.rolls);
              const cell = cells[fit.slot % cells.length];
              const colsUsed = cells.map((c) => c % cols);
              const rowsUsed = cells.map((c) => Math.floor(c / cols));
              const minC = Math.min(...colsUsed);
              const minR = Math.min(...rowsUsed);
              const cellW = Math.min(W / cols, w * 1.4);
              const cellH = Math.min(H / rows, h * 1.4);
              const baseX = (W - (Math.max(...colsUsed) - minC + 1) * cellW) / 2 - minC * cellW;
              const baseY = (H - (Math.max(...rowsUsed) - minR + 1) * cellH) / 2 - minR * cellH;
              el.style.left = `${(baseX + (cell % cols) * cellW + fit.rx * Math.max(0, cellW - w)).toFixed(1)}px`;
              el.style.top = `${(baseY + Math.floor(cell / cols) * cellH + fit.ry * Math.max(0, cellH - h)).toFixed(1)}px`;
            });

            const rect = root.getBoundingClientRect();
            stage = { w: rect.width, h: rect.height };
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;

            items.forEach((item) => {
              const b = item.el.getBoundingClientRect();
              item.off = {
                x: b.left + b.width / 2 - cx,
                y: b.top + b.height / 2 - cy,
              };
            });
            render(current);
          };

          const st = ScrollTrigger.create({
            trigger: root,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * cfg.length)}`,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              target = cameraAt(self.progress);
            },
            onRefresh: (self) => {
              target = cameraAt(self.progress);
              current = target;
              measure();
            },
          });

          target = cameraAt(st.progress);
          current = target;
          measure();

          const tick = (time, deltaTime) => {
            const diff = target - current;
            if (Math.abs(diff) < 0.0002) {
              if (current !== target) {
                current = target;
                render(current);
              }
              return;
            }
            current += diff * (1 - Math.exp((-deltaTime / 1000) * 9));
            render(current);
          };
          gsap.ticker.add(tick);

          let cancelled = false;
          document.fonts?.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });

          return () => {
            cancelled = true;
            gsap.ticker.remove(tick);
            [...items.map((item) => item.el), ...rings, ...wordItems, ...wordInners, dot, footer, statTitle, ...statCards, ...solItems, solPhoto, solImg].forEach((el) => el?.removeAttribute("style"));
            statNums.forEach((el, i) => (el.textContent = formatStat(stats[i], 1)));
            root.dataset.navTheme = "primary";
          };
        },
      );

      return () => mm.revert();
    },
    { scope: container },
  );

  return (
    <section ref={container} data-nav-theme="primary" aria-labelledby="hero-title" className={`relative overflow-hidden ${BLUE_GRADIENT} text-background motion-safe:h-svh`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden motion-safe:block">
        {ringDepths.map((ringDepth) => (
          <div key={ringDepth} className="orbit-ring absolute left-1/2 top-1/2 ml-[-23vmin] mt-[-23vmin] h-[46vmin] w-[46vmin] rounded-full border border-background" />
        ))}
      </div>

      {/* Layer 1 (stasiun 0): We Create to / be Seen di tengah, 4 ikon platform di kiri dan 4 di kanannya (idle bergoyang) */}
      <div className="px-6 pb-12 pt-16 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:flex motion-safe:items-center motion-safe:py-0">
        <div className="w-full text-center">
          <h1 id="hero-title" className="font-display text-[clamp(3rem,10vw,9.5rem)] leading-[0.9] tracking-tight">
            {introTitle.map((line, i) => (
              <span key={line} {...depth(0, 1 + i * 0.2)} className="depth-item intro-mask relative my-[-0.12em] block overflow-hidden py-[0.12em]">
                <span className="intro-line block">{line}</span>
              </span>
            ))}
          </h1>

          <div {...depth(0, 1.4)} className="depth-item intro-sub relative mt-6">
            <p className="intro-fade font-display text-[clamp(1.25rem,2.6vw,2.25rem)]">Filosovis.co</p>
          </div>

          <ul data-scatter="ring" aria-label="Sosial media" className="mx-auto mt-10 grid max-w-md grid-cols-4 gap-3 motion-safe:absolute motion-safe:inset-0 motion-safe:mx-0 motion-safe:mt-0 motion-safe:block motion-safe:max-w-none">
            {socials.map((social) => (
              <li key={social.name} data-side={social.side} data-link {...depth(0, social.rate)} className="depth-item relative motion-safe:absolute motion-safe:w-[clamp(3.5rem,6vw,6.5rem)] motion-safe:opacity-0">
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.name} (buka di tab baru)`}
                  className="block rounded-[30%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background motion-safe:pointer-events-auto"
                >
                  <div className="card-float">
                    <div
                      className="intro-fade relative flex aspect-square items-center justify-center overflow-hidden rounded-[30%] border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-xl backdrop-saturate-150 transition-transform duration-300 hover:scale-110"
                      style={{ color: social.color, background: "linear-gradient(135deg, rgba(255,255,255,0.90) 0%, rgba(255,255,255,0.22) 100%)" }}
                    >
                      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/60 to-transparent" />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-[-15%] top-[-15%] size-3/5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.45)_35%,transparent_70%)] blur-[2px]"
                      />
                      <span className="relative flex size-full items-center justify-center">{social.icon}</span>
                    </div>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Layer 2 (stasiun 1): headline + paragraf + tombol */}
      <div className="flex min-h-[80svh] flex-col justify-between px-6 pb-10 pt-16 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:min-h-0">
        <h2 className="font-display text-[clamp(3.5rem,13vw,12rem)] leading-[0.9] tracking-tight">
          {lines.map((line, i) => (
            <span key={line} {...depth(1, 1 + i * 0.35)} className="depth-item relative my-[-0.12em] block py-[0.12em]">
              {line}
            </span>
          ))}
        </h2>

        <div className="hero-footer mt-16 flex flex-col gap-8 motion-safe:pointer-events-auto md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg">Teman konsultasi untuk desain, konten, dan brand kamu. Santai ngobrolnya, serius hasilnya.</p>
          <Link to="/works" className="inline-block self-start border border-background px-6 py-3 transition-colors hover:bg-background hover:text-primary focus-visible:outline-background md:self-auto">
            Lihat karya →
          </Link>
        </div>
      </div>

      {/* Layer 3 (stasiun 2): statement + foto karya polaroid (posisi acak, z berbeda, miring acak) */}
      <div className="px-6 pb-16 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:flex motion-safe:items-center motion-safe:pb-0">
        <div className="grid w-full items-center gap-10 md:grid-cols-12">
          <p className="font-display text-[clamp(2.5rem,8vw,7.5rem)] leading-[0.95] md:col-span-5">
            {statement.map((line, i) => (
              <span key={line} {...depth(2, 1 + i * 0.35)} className="depth-item relative my-[-0.1em] block py-[0.1em]">
                {line}
              </span>
            ))}
          </p>

          <ul
            aria-hidden="true"
            data-scatter="fit"
            data-gap="1.25"
            className="mx-auto grid w-full max-w-[calc((100svh-10rem)*0.8)] grid-cols-2 gap-3 md:col-span-7 motion-safe:relative motion-safe:block motion-safe:aspect-4/5 motion-safe:md:aspect-auto motion-safe:md:h-[calc(100svh-10rem)] motion-safe:md:max-w-none"
          >
            {works.map((work, i) => (
              <li
                key={work.id}
                {...depth(work.z, work.rate)}
                className={`depth-item relative motion-safe:absolute motion-safe:opacity-0 ${work.isVideo ? "motion-safe:w-[clamp(4rem,6.5vw,8rem)]" : "motion-safe:w-[clamp(5rem,9vw,11rem)]"} ${i % 2 ? "mt-6 motion-safe:mt-0" : ""}`}
              >
                <MediaCard item={work} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Layer 4 (stasiun 3): creative orbit */}
      <div className="isolate px-6 pb-16 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:px-0 motion-safe:pb-0">
        <ul aria-label="Creative system: ide, design, content, digital" className="flex flex-wrap gap-x-6 gap-y-2 motion-safe:absolute motion-safe:inset-0 motion-safe:block">
          {words.map((word) => (
            <li key={word.label} className="orbit-word motion-safe:absolute motion-safe:left-1/2 motion-safe:top-1/2 motion-safe:flex motion-safe:size-0 motion-safe:items-center motion-safe:justify-center">
              <span className="orbit-word-inner whitespace-nowrap font-display text-[clamp(1.6rem,6vw,5.5rem)] uppercase leading-none">{word.label}</span>
            </li>
          ))}
        </ul>

        <span aria-hidden="true" className={`orbit-dot absolute inset-0 hidden ${WHITE_GRADIENT} [clip-path:circle(0px_at_50%_50%)] motion-safe:z-200 motion-safe:block`} />
      </div>

      {/* Layer 5 (stasiun 4): statistik, muncul setelah dot menelan layar */}
      <div
        className={`${WHITE_GRADIENT} px-4 py-16 text-primary md:px-10 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:flex motion-safe:flex-col motion-safe:items-center motion-safe:justify-center motion-safe:bg-transparent motion-safe:bg-none motion-safe:py-0`}
      >
        <div className="stat-title text-center motion-safe:opacity-0">
          <h2 className="font-display text-[clamp(2rem,5vw,4.5rem)] leading-[1.05]">Brand yang bekerja sama dengan kami</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg opacity-70">Dipercaya brand dan institusi dari berbagai industri untuk tumbuh lewat konten, desain, dan strategi digital yang terukur.</p>
        </div>

        <ul className="mt-10 grid w-full max-w-368 gap-4 md:grid-cols-3 md:gap-6">
          {stats.map((s) => (
            <li key={s.label} className={`stat-card rounded-3xl ${BLUE_GRADIENT} p-8 text-center text-background shadow-2xl md:p-10 motion-safe:opacity-0`}>
              <p className="stat-num font-display text-[clamp(3rem,7vw,7rem)] leading-none">{formatStat(s, 1)}</p>
              <p className="mt-4 text-xl font-semibold">{s.label}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Layer 6 (stasiun 5): Satu Pintu. Teks di kiri, foto di kanan */}
      <div
        className={`${WHITE_GRADIENT} px-6 py-16 text-primary md:px-10 motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:flex motion-safe:items-center motion-safe:bg-transparent motion-safe:bg-none motion-safe:py-0`}
      >
        <div className="mx-auto grid w-full max-w-368 items-center gap-6 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-none">
              <span className="sol-item block motion-safe:opacity-0">Satu Pintu</span>
              <span className="sol-item block motion-safe:opacity-0">Beragam Solusi Kreatif</span>
            </h2>

            <p className="sol-item mt-7 max-w-xl text-lg motion-safe:opacity-0">
              Dari strategi, desain, sampai produksi konten dan kampanye digital, semuanya kami urus di satu tempat. Kamu cukup fokus ke bisnis, kami yang bikin brand kamu terlihat, diingat, dan dipilih.
            </p>

            <div className="sol-item mt-8 motion-safe:opacity-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`pointer-events-auto inline-block rounded-lg ${BLUE_GRADIENT} px-6 py-3 text-background transition-opacity hover:opacity-90 focus-visible:outline-primary`}
              >
                Konsultasi Gratis
              </a>
            </div>
          </div>

          <div className="sol-photo h-[32svh] overflow-hidden rounded-3xl md:h-[min(70svh,42rem)] motion-safe:[clip-path:inset(0_0_0_100%_round_1.5rem)]">
            <img src={solusiPhoto} alt="Tim kreatif sedang berdiskusi" width={1000} height={1100} decoding="async" className="sol-img h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
