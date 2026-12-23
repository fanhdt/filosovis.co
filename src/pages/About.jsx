import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../hooks/useSanityQuery";
import useReveal from "../hooks/useReveal";
import { urlFor } from "../lib/image";
import MaskText from "../components/ui/MaskText";
import { WHITE_GRADIENT } from "../lib/gradients";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const query = `*[_type == "about"][0]{
  title,
  introText,
  "introItems": introItems[defined(photo.asset)]{
    _key,
    "photo": photo{asset, hotspot, crop, alt}
  },
  identity{
    title,
    intro,
    storyLabel,
    story,
    hashtags,
    "photo": photo{asset, hotspot, crop, alt},
    "doodle": doodle{asset, alt}
  }
}`;

const AGENCY = "Ruang Filo";

// Apit teks dengan **dua bintang** untuk menebalkannya
const DEFAULT_HASHTAGS = ["#bantu**UMKM**naikkelas", "#simbiosis**MUTUALAN**"];

const DEFAULT_INTRO = `Kisah dimulai dari **Tahun 2022**, Filosovis tumbuh sebagai perusahaan yang tidak hanya fokus pada bisnis kreatif yang dijalankan, tetapi juga mengupayakan dampak positif bagi ekosistem dan industri melalui program **“Bantu UMKM Naik Kelas”** dan **“Simbiosis Mutualan”**.`;

const WHY_LABEL = "Why We Go";
const WHY_STORY =
  "Kami hadir dari keresahan melihat potensi UMKM yang belum berkembang secara maksimal. Kami membangun ruang kolaborasi untuk mendorong bisnis lokal naik kelas sekaligus menciptakan ekosistem kreatif yang saling mendukung, membuka peluang, dan bertumbuh bersama.";

const CARD_H = [34, 44, 30, 40, 36, 46, 32, 42];
const RING_SRCSET_WIDTHS = [400, 640, 960, 1280, 1600, 1920, 2560, 3200];
// 1 = lewat di depan judul, 0 = di belakang judul. Y_OFF dalam vh.
const FRONT = [0, 1, 0, 1, 1, 0, 1, 0];
const Y_OFF = [-12, 14, 4, -16, 16, -6, 10, -14];
const RING_TILTS = [-4, 3, -2, 4, -3, 2, -4, 3];

function photoUrl(photo, width) {
  return urlFor(photo)
    .width(width)
    .height(Math.round(width * 1.25))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

function ringUrl(photo, width) {
  return urlFor(photo).width(width).format("webp").quality(80).url();
}

function doodleUrl(photo, width) {
  return urlFor(photo).width(width).format("webp").url();
}

// Ubah **teks** menjadi bold, sisanya mewarisi weight dari induk
function Bold({ text }) {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={i} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      ) : (
        part
      ),
    );
}

// Buang penanda ** untuk teks screen reader
const stripBold = (text) => text.replace(/\*\*/g, "");

function TapeRow({ tags, outline = false }) {
  const half = Array.from({ length: 3 }, () => tags).flat();
  return (
    <div className="tape-track flex w-max will-change-transform" aria-hidden="true">
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-center">
          {half.map((tag, i) => (
            <span key={`${copy}-${i}`} className="flex shrink-0 items-center pr-8 md:pr-14">
              <span className={`font-display text-[clamp(1.5rem,4vw,3.5rem)] leading-none ${outline ? "text-transparent [-webkit-text-stroke:1px_currentColor]" : ""}`}>
                <Bold text={tag} />
              </span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function About() {
  const { data, error, loading } = useSanityQuery(query);
  const root = useRef(null);
  const hero = useRef(null);

  useReveal(root, [data]);

  // Hero: tiap foto polaroid bergerak sendiri-sendiri (posisi, ukuran, kecepatan,
  // dan lapisan berbeda), sebagian lewat di depan judul, sebagian di belakangnya.
  // Judul terdorong keluar layar ke dua sisi. Polaroid terakhir mendarat di tengah lalu
  // melebar jadi layar penuh saat di-scroll. Di HP atau gerak dikurangi:
  // statis, foto bisa di-swipe.
  useGSAP(
    () => {
      const items = data?.introItems;
      const h = hero.current;
      if (!items || items.length === 0 || !h) return;

      const strip = h.querySelector(".hero-strip");
      const box = h.querySelector(".hero-title");
      const intro = h.querySelector(".hero-intro");
      const cards = gsap.utils.toArray(".hero-slot", h);
      const frames = gsap.utils.toArray(".hero-card", h);
      const lines = gsap.utils.toArray(".hero-line", h);
      const last = cards[cards.length - 1];
      if (!strip || !box || !last) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const n = cards.length;
        const W = () => window.innerWidth;
        // Ukuran polaroid terakhir saat mendarat di tengah; area fotonya berasio 4:5.
        const lastH = () => window.innerHeight * 0.7;
        const lastW = () => ((lastH() - 60) * 4) / 5 + 24;

        gsap.set(h, { height: "100svh", overflow: "hidden" });
        gsap.set(box, { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 10 });
        gsap.set(strip, { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", overflow: "visible", padding: 0, display: "block" });
        // Goyang & tertarik: bingkai tergantung di titik atas. Tiap foto punya
        // goyang pelan sendiri (idle). Saat scroll, kecepatan scroll menarik foto
        // (miring + melar), lalu saat berhenti foto berayun balik seperti pegas.
        const sw = cards.map((_, i) => {
          const front = i === n - 1 || FRONT[i % FRONT.length] === 1;
          return { d: 2.4 + (i % 4) * 0.55, p: i * 1.7, a: front ? 1.6 : 1.1, k: front ? 1.25 : 0.75, pull: 0, skew: 0 };
        });
        const lastWeight = { v: 1 };
        let active = true;
        gsap.set(frames, { transformOrigin: "50% 0%" });

        const pull = (v) => sw.forEach((o, i) => gsap.to(o, { pull: gsap.utils.clamp(-14, 14, (-v / 150) * o.k), skew: gsap.utils.clamp(-9, 9, (v / 380) * o.k), duration: 0.5, delay: i * 0.02, ease: "power3.out", overwrite: true }));
        const settle = () => sw.forEach((o, i) => gsap.to(o, { pull: 0, skew: 0, duration: 1.8, delay: i * 0.04, ease: "elastic.out(1, 0.28)", overwrite: true }));

        const tick = () => {
          if (!active) return;
          const t = gsap.ticker.time;
          frames.forEach((f, i) => {
            const o = sw[i];
            const w = i === n - 1 ? lastWeight.v : 1;
            gsap.set(f, {
              rotation: (Math.sin((t / o.d) * 6.283 + o.p) * o.a + o.pull) * w,
              skewX: o.skew * w,
              y: Math.sin((t / (o.d * 1.3)) * 6.283 + o.p) * 4 * w,
            });
          });
        };
        gsap.ticker.add(tick);
        ScrollTrigger.addEventListener("scrollEnd", settle);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: h, start: "top top", end: "+=360%", pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: (self) => pull(self.getVelocity()), onToggle: (self) => (active = self.isActive) },
        });

        cards.forEach((card, i) => {
          const isLast = i === n - 1;
          const front = isLast || FRONT[i % FRONT.length] === 1;
          const tilt = RING_TILTS[i % RING_TILTS.length];

          gsap.set(card, {
            position: "absolute",
            left: 0,
            top: "50%",
            yPercent: -50,
            y: isLast ? 0 : `${Y_OFF[i % Y_OFF.length]}vh`,
            scale: isLast ? 1 : front ? 1.1 : 0.8,
            zIndex: isLast ? 25 : front ? 20 : 5,
            ...(isLast ? { width: lastW(), height: lastH() } : {}),
          });

          // Foto belakang lebih lambat, foto depan lebih cepat. Polaroid terakhir
          // paling lama bergerak supaya pembesarannya halus.
          const dur = isLast ? 0.42 : front ? 0.34 : 0.46;
          const at = isLast ? 0.62 - dur : Math.min(i * (0.28 / Math.max(n - 1, 1)), 0.78 - dur);
          const from = i === 0 ? () => W() * 0.8 : () => W() * 1.05;
          const to = isLast ? () => (W() - lastW()) / 2 : () => -card.offsetWidth * 1.2;

          tl.fromTo(card, { x: from }, { x: to, duration: dur }, at);
          tl.fromTo(card, { rotation: tilt * 1.5 }, { rotation: isLast ? -2 : -tilt * 1.5, duration: dur }, at);
        });

        if (intro) tl.to(intro, { opacity: 0, y: -24, duration: 0.15 }, 0.04);

        tl.to(
          lines,
          {
            x: (i) => (i % 2 ? 1 : -1) * W() * 0.95,
            skewX: (i) => (i % 2 ? -10 : 10),
            rotation: (i) => (i % 2 ? 2 : -2),
            ease: "power2.in",
            duration: 0.45,
            stagger: 0.08,
          },
          0.12,
        );

        // Polaroid terakhir MELEBAR jadi layar penuh (lebar dan tinggi sungguhan,
        // bukan scale): bingkai putih menipis sampai habis, foto mengisi layar.
        const open = { duration: 0.34, immediateRender: false };
        tl.to(lastWeight, { v: 0, duration: 0.1, immediateRender: false }, 0.56);
        tl.fromTo(last, { width: lastW, height: lastH, x: () => (W() - lastW()) / 2, rotation: -2 }, { width: W, height: () => h.offsetHeight, x: 0, rotation: 0, ...open }, 0.66);
        tl.fromTo(frames[n - 1], { paddingTop: 12, paddingRight: 12, paddingLeft: 12, paddingBottom: 48 }, { paddingTop: 0, paddingRight: 0, paddingLeft: 0, paddingBottom: 0, ...open }, 0.66);

        return () => {
          gsap.ticker.remove(tick);
          ScrollTrigger.removeEventListener("scrollEnd", settle);
        };
      });
    },
    { scope: root, dependencies: [data], revertOnUpdate: true },
  );

  // Kenalan Dulu Yuk + Why We Go: foto dibuka seperti tirai, cerita muncul
  // kata demi kata dari blur menjadi jelas mengikuti scroll.
  useGSAP(
    () => {
      if (!data || !root.current?.querySelector(".id-photo")) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".id-photo", {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 1.3,
          ease: "power4.inOut",
          clearProps: "clipPath",
          scrollTrigger: { trigger: ".id-photo", start: "top 80%", once: true },
        });

        gsap.fromTo(
          ".id-img",
          { scale: 1.25 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: ".id-photo", start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        gsap.fromTo(
          ".id-word",
          { opacity: 0.12, filter: "blur(8px)", yPercent: 25 },
          {
            opacity: 1,
            filter: "blur(0px)",
            yPercent: 0,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: ".id-story", start: "top 80%", end: "bottom 45%", scrub: 0.6 },
          },
        );

        gsap.fromTo(
          ".id-deco",
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: ".id-deco", start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [data], revertOnUpdate: true },
  );

  // Pita hashtag: dua baris berlawanan arah, scroll mempercepat dan memiringkannya.
  useGSAP(
    () => {
      const tracks = gsap.utils.toArray(".tape-track");
      if (!data || tracks.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tweens = tracks.map((t, i) => gsap.fromTo(t, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 34 + i * 8, ease: "none", repeat: -1 }));

        const fx = { boost: 0, skew: 0 };
        const apply = () => {
          tweens.forEach((tw) => tw.timeScale(1 + fx.boost));
          gsap.set(tracks, { skewX: fx.skew });
        };

        const settle = () => gsap.to(fx, { boost: 0, skew: 0, duration: 1.2, ease: "power3.out", onUpdate: apply });

        const trigger = ScrollTrigger.create({
          trigger: ".tape-zone",
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => tweens.forEach((tw) => (self.isActive ? tw.resume() : tw.pause())),
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-3000, 3000, self.getVelocity());
            gsap.to(fx, {
              boost: Math.abs(v) / 450,
              skew: gsap.utils.clamp(-8, 8, v / -350),
              duration: 0.25,
              overwrite: true,
              onUpdate: apply,
              onComplete: settle,
            });
          },
        });

        gsap.from(".tape-wrap", {
          xPercent: (i) => (i % 2 ? 8 : -8),
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
          stagger: 0.15,
          scrollTrigger: { trigger: ".tape-zone", start: "top 80%", once: true },
        });

        return () => {
          trigger.kill();
          tweens.forEach((tw) => tw.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [data], revertOnUpdate: true },
  );

  if (loading) {
    return (
      <div className="px-6 pb-24 pt-12" aria-busy="true">
        <div className="h-32 w-2/3 bg-foreground/10" />
        <div className="mt-12 h-64 bg-foreground/10" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 pb-24 pt-12">
        <p role="alert">Halaman belum bisa dimuat. Coba refresh halaman.</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="px-6 pb-24 pt-12">
        <title>Tentang | Ruang Filo</title>
        <h1 className="font-display text-6xl">Tentang</h1>
        <p className="mt-6">Konten halaman ini belum diisi.</p>
      </div>
    );
  }

  const { title, introText, introItems, identity } = data;

  const titleText = title || "Tentang";
  const titleLines = titleText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const titleFlat = titleLines.join(" ");

  const idTitleLines = (identity?.title || "Kenalan\nDulu Yuk!")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const idPhoto = identity?.photo?.asset ? identity.photo : null;
  const idDoodle = identity?.doodle?.asset ? identity.doodle : null;
  const idIntro = identity?.intro || DEFAULT_INTRO;
  const idLabel = identity?.storyLabel || WHY_LABEL;
  const idStory = identity?.story || WHY_STORY;
  const idWords = idStory.split(/\s+/).filter(Boolean);
  const idTags = identity?.hashtags?.filter(Boolean).length ? identity.hashtags.filter(Boolean) : DEFAULT_HASHTAGS;

  return (
    <>
      <title>{`${titleFlat} | Ruang Filo`}</title>

      <div ref={root} className={`${WHITE_GRADIENT} text-primary mt-0 overflow-x-clip`}>
        {/* Hero: judul raksasa + foto yang lewat saat scroll */}
        <section ref={hero} aria-label="Galeri tim" className="relative">
          <div className="hero-title relative z-10 flex flex-col items-center justify-center px-6 py-16 text-center md:py-24">
            <h1 className="font-display text-[clamp(3rem,11vw,10rem)] leading-[0.9]">
              {titleLines.map((line, i) => (
                <span key={i} className="hero-line block will-change-transform">
                  <MaskText delay={i * 0.1}>{line}</MaskText>
                </span>
              ))}
            </h1>
            {introText && (
              <p data-reveal="fade" data-delay="0.3" className="hero-intro mt-6 max-w-sm text-base leading-relaxed md:text-lg">
                {introText}
              </p>
            )}
          </div>

          <div className="hero-strip relative flex snap-x gap-[5vw] overflow-x-auto px-6 pb-16 md:pb-0">
            {introItems?.map((item, i) => {
              const cardHeightVh = CARD_H[i % CARD_H.length];
              return (
                <div
                  key={item._key}
                  className="hero-slot shrink-0 snap-center"
                  style={{
                    height: `clamp(240px, ${cardHeightVh}svh, 560px)`,
                    width: `clamp(168px, calc(${cardHeightVh * 0.8}svh - 24px), 424px)`,
                  }}
                >
                  <div className="hero-card h-full w-full bg-background p-3 pb-12 text-primary shadow-[0_2px_6px_rgb(0_0_0/0.06),0_14px_32px_-10px_rgb(0_0_0/0.18)]">
                    <div className="h-full w-full overflow-hidden bg-foreground/10">
                      <img
                        src={ringUrl(item.photo, 640)}
                        srcSet={RING_SRCSET_WIDTHS.map((width) => `${ringUrl(item.photo, width)} ${width}w`).join(", ")}
                        sizes={i === introItems.length - 1 ? "(min-width: 768px) 100vw, 62vw" : "(min-width: 768px) 30vw, 62vw"}
                        alt={item.photo.alt || ""}
                        loading={i < 3 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                        className="hero-img h-full w-full select-none object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Kenalan Dulu Yuk */}
        <section className="relative px-6 pb-12 pt-24 md:px-12 md:pb-16 md:pt-40 lg:px-20" aria-labelledby="identity-title">
          <div className="relative mx-auto max-w-350">
            {idDoodle ? (
              <img src={doodleUrl(idDoodle, 1000)} alt="" aria-hidden="true" loading="lazy" decoding="async" className="id-deco pointer-events-none absolute -top-8 right-0 hidden w-[45%] max-w-2xl opacity-70 md:block" />
            ) : (
              <div aria-hidden="true" className="id-deco pointer-events-none absolute right-0 top-0 hidden h-full w-[40%] md:block">
                <div className="absolute -right-24 top-1/2 size-136 -translate-y-1/2 rounded-full border border-primary/15" />
                <div className="absolute -right-4 top-1/2 size-88 -translate-y-1/2 rounded-full border border-primary/20" />
                <div className="absolute right-16 top-1/2 size-40 -translate-y-1/2 rounded-full bg-primary/5" />
              </div>
            )}

            <div className="relative z-10 grid gap-12 md:grid-cols-12 md:items-center md:gap-x-12 lg:gap-x-20">
              <div className="md:col-span-5">
                <div className="id-photo overflow-hidden rounded-2xl">
                  {idPhoto ? (
                    <img
                      src={photoUrl(idPhoto, 800)}
                      srcSet={`${photoUrl(idPhoto, 500)} 500w, ${photoUrl(idPhoto, 800)} 800w, ${photoUrl(idPhoto, 1200)} 1200w`}
                      sizes="(min-width: 768px) 40vw, 100vw"
                      width={800}
                      height={1000}
                      alt={idPhoto.alt || `Tim ${AGENCY}`}
                      loading="lazy"
                      decoding="async"
                      className="id-img aspect-4/5 w-full bg-foreground/10 object-cover"
                    />
                  ) : (
                    <div aria-hidden="true" className="id-img aspect-4/5 w-full bg-foreground/10" />
                  )}
                </div>
              </div>

              <div className="md:col-span-7">
                <h2 id="identity-title" className="font-display text-[clamp(3.5rem,9vw,9rem)] leading-[0.92]">
                  <span className="sr-only">{idTitleLines.join(" ")}</span>
                  <span aria-hidden="true">
                    {idTitleLines.map((line, i) => (
                      <span key={i} className="font-light">
                        <MaskText delay={i * 0.12}>{line}</MaskText>
                      </span>
                    ))}
                  </span>
                </h2>

                <p data-reveal="fade" data-delay="0.3" className="mt-10 max-w-2xl text-lg leading-relaxed md:text-xl lg:text-2xl">
                  <Bold text={idIntro} />
                </p>
              </div>
            </div>

            {/* Why We Go */}
            <div className="relative z-10 mt-24 grid gap-6 md:mt-32 md:grid-cols-12 md:gap-x-12 lg:gap-x-20">
              <p data-reveal="fade" className="text-sm font-medium md:col-span-2 md:pt-4">
                {idLabel}
              </p>
              <p className="id-story font-display text-[clamp(1.5rem,3vw,2.75rem)] leading-snug md:col-span-10">
                {idWords.map((word, i) => (
                  <span key={i}>
                    <span className="id-word inline-block will-change-[filter,opacity,transform]">{word}</span>{" "}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>

        {/* Hashtag */}
        <section aria-label="Hashtag kami" className="tape-zone relative overflow-hidden py-12 md:py-20">
          <p className="sr-only">{idTags.map(stripBold).join(", ")}</p>

          <div className="tape-wrap relative z-10 mx-[-5%] w-[110%] -rotate-2 bg-primary py-3 text-white md:py-4">
            <TapeRow tags={idTags} />
          </div>

          <div className="tape-wrap relative mx-[-5%] -mt-4 w-[110%] rotate-1 py-3 text-secondary md:-mt-6 md:py-4">
            <TapeRow tags={[...idTags].reverse()} outline />
          </div>
        </section>
      </div>
    </>
  );
}

export default About;
