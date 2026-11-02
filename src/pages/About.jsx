import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../hooks/useSanityQuery";
import useReveal from "../hooks/useReveal";
import { urlFor } from "../lib/image";
import RichText from "../components/ui/RichText";
import MaskText from "../components/ui/MaskText";
import RevealLine from "../components/ui/RevealLine";
import { WHITE_GRADIENT } from "../lib/gradients";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const query = `*[_type == "about"][0]{
  title,
  "introItems": introItems[defined(photo.asset)]{
    _key,
    "photo": photo{asset, hotspot, crop, alt}
  },
  philosophy,
  vision,
  mission,
  "workflow": workflow[defined(title)]{_key, title, description},
  "team": team[defined(name)]{
    _key,
    name,
    role,
    "photo": photo{asset, hotspot, crop, alt}
  }
}`;

function photoUrl(photo, width) {
  return urlFor(photo)
    .width(width)
    .height(Math.round(width * 1.25))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

function introUrl(photo, width) {
  return urlFor(photo)
    .width(width)
    .height(Math.round(width * 0.5625))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

function About() {
  const { data, error, loading } = useSanityQuery(query);
  const root = useRef(null);
  const stage = useRef(null);

  useReveal(root, [data]);

  // Intro: judul + galeri di-pin bersama. Saat scroll, judul tetap terlihat,
  // foto naik satu per satu dan foto sebelumnya mengecil menumpuk ke belakang.
  // Setelah foto terakhir, baru lanjut ke Filosofi dst.
  useGSAP(
    () => {
      const items = data?.introItems;
      if (!items || items.length < 2 || !stage.current) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray(".intro-card", stage.current);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage.current,
            start: "top top+=48", // 48px = mt-12 pada root
            end: `+=${(cards.length - 1) * 100}%`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        cards.forEach((card, i) => {
          if (i === 0) return;

          // Foto baru naik dari bawah dan menutupi yang lama
          tl.fromTo(card, { yPercent: 105 }, { yPercent: 0, duration: 1 }, i - 1);

          // Foto sebelumnya mengecil dan bergeser ke atas, jadi terlihat menumpuk
          for (let j = 0; j < i; j++) {
            const depth = Math.min(i - j, 3);
            tl.to(cards[j], { y: -depth * 24, scale: 1 - depth * 0.05, duration: 1 }, i - 1);
          }
        });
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

  const { title, introItems, philosophy, vision, mission, workflow, team } = data;

  const missionItems = mission?.filter(Boolean) ?? [];

  const titleText = title || "Tentang";
  const titleLines = titleText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const titleFlat = titleLines.join(" ");

  return (
    <>
      <title>{`${titleFlat} | Ruang Filo`}</title>

      <div ref={root} className={`${WHITE_GRADIENT} text-primary mt-12`}>
        {/* Wrapper yang di-pin: judul + galeri */}
        <div ref={stage} className="flex h-svh flex-col overflow-hidden motion-reduce:block motion-reduce:h-auto motion-reduce:overflow-visible">
          <header className="shrink-0 px-6 pb-4 pt-12">
            <h1 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[0.9]">
              {titleLines.map((line, i) => (
                <span key={i} className="block">
                  <MaskText delay={i * 0.1}>{line}</MaskText>
                </span>
              ))}
            </h1>
          </header>

          {introItems?.length > 0 && (
            <section aria-label="Galeri tim" className="relative flex min-h-0 flex-1 items-start justify-center px-6 pb-8 pt-4 motion-reduce:block">
              <div className="relative aspect-video max-h-full w-full max-w-7xl motion-reduce:mx-auto motion-reduce:aspect-auto motion-reduce:max-h-none motion-reduce:space-y-6">
                {introItems.map((item, i) => (
                  <div key={item._key} className="intro-card absolute inset-0 origin-top overflow-hidden bg-foreground/10 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.4)] motion-reduce:static motion-reduce:aspect-video">
                    <img
                      src={introUrl(item.photo, 1200)}
                      srcSet={`${introUrl(item.photo, 800)} 800w, ${introUrl(item.photo, 1200)} 1200w, ${introUrl(item.photo, 1800)} 1800w`}
                      sizes="(min-width: 896px) 896px, 100vw"
                      alt={item.photo.alt || ""}
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {philosophy?.length > 0 && (
          <section className="relative px-6 py-24" aria-labelledby="philosophy-title">
            <RevealLine className="absolute inset-x-0 top-0" />

            <div className="grid gap-6 md:grid-cols-12">
              <h2 id="philosophy-title" className="font-display text-4xl md:col-span-4 md:text-5xl">
                <MaskText>Filosofi</MaskText>
              </h2>
              <div data-reveal="fade" data-delay="0.15" className="md:col-span-8">
                <RichText value={philosophy} className="text-lg" />
              </div>
            </div>
          </section>
        )}

        {(vision || missionItems.length > 0) && (
          <section className="bg-primary px-6 py-24 text-background" aria-label="Visi dan misi">
            <div className="grid gap-16 md:grid-cols-2">
              {vision && (
                <div>
                  <h2 className="font-display text-4xl md:text-5xl">
                    <MaskText>Visi</MaskText>
                  </h2>
                  <p data-reveal="fade" data-delay="0.15" className="mt-6 whitespace-pre-line font-display text-3xl leading-tight md:text-4xl">
                    {vision}
                  </p>
                </div>
              )}

              {missionItems.length > 0 && (
                <div>
                  <h2 className="font-display text-4xl md:text-5xl">
                    <MaskText delay={0.1}>Misi</MaskText>
                  </h2>
                  <ul className="mt-6 space-y-4 text-lg">
                    {missionItems.map((item, index) => (
                      <li key={index} className="relative pt-4">
                        <RevealLine tone="bg-background/40" delay={0.15 + index * 0.1} className="absolute inset-x-0 top-0" />
                        <span data-reveal="fade" data-delay={0.2 + index * 0.1} className="block">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {workflow?.length > 0 && (
          <section className="px-6 py-24" aria-labelledby="workflow-title">
            <h2 id="workflow-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
              <MaskText>Cara kerja</MaskText>
            </h2>

            <ol className="mt-12">
              {workflow.map((step, index) => (
                <li key={step._key} className="relative grid gap-4 py-8 md:grid-cols-12 md:items-baseline">
                  <RevealLine className="absolute inset-x-0 top-0" />

                  <span data-reveal="fade" className="text-sm md:col-span-1">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-3xl md:col-span-5 md:text-5xl">
                    <MaskText delay={0.1}>{step.title}</MaskText>
                  </h3>
                  {step.description && (
                    <p data-reveal="fade" data-delay="0.2" className="max-w-md md:col-span-6">
                      {step.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>

            <RevealLine />
          </section>
        )}

        {team?.length > 0 && (
          <section className="relative px-6 pb-24" aria-labelledby="team-title">
            {/* <RevealLine className="absolute inset-x-0 top-0" /> */}

            <h2 id="team-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
              <MaskText>Tim</MaskText>
            </h2>

            <ul className="mt-12 grid gap-x-4 gap-y-10 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              {team.map((member, index) => {
                const delay = (index % 6) * 0.08;

                return (
                  <li key={member._key}>
                    {member.photo?.asset ? (
                      <div data-reveal="clip" data-delay={delay} className="overflow-hidden">
                        <img
                          src={photoUrl(member.photo, 600)}
                          srcSet={`${photoUrl(member.photo, 400)} 400w, ${photoUrl(member.photo, 600)} 600w, ${photoUrl(member.photo, 900)} 900w`}
                          sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                          width={600}
                          height={750}
                          alt={member.photo.alt || member.name}
                          loading="lazy"
                          decoding="async"
                          className="aspect-4/5 w-full bg-foreground/10 object-cover"
                        />
                      </div>
                    ) : (
                      <div data-reveal="clip" data-delay={delay} aria-hidden="true" className="aspect-4/5 w-full bg-foreground/10" />
                    )}

                    <h3 data-reveal="fade" data-delay={delay + 0.3} className="mt-3 font-display text-lg md:text-xl">
                      {member.name}
                    </h3>
                    {member.role && (
                      <p data-reveal="fade" data-delay={delay + 0.4} className="mt-1 text-sm opacity-60">
                        {member.role}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

export default About;
