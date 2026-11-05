import { useRef } from "react";
import { Link, useParams } from "react-router";
import useSanityQuery from "../hooks/useSanityQuery";
import useReveal from "../hooks/useReveal";
import { urlFor } from "../lib/image";
import RichText from "../components/ui/RichText";
import MaskText from "../components/ui/MaskText";
import RevealLine from "../components/ui/RevealLine";

const query = `*[_type == "project" && slug.current == $slug][0]{
  title,
  category,
  year,
  excerpt,
  "client": client->name,
  "services": services[]->title,
  "heroImage": heroImage{asset, hotspot, crop, alt},
  description,
  challenge,
  approach,
  result,
"gallery": gallery[defined(asset)]{
  _key,
  asset,
  hotspot,
  crop,
  alt,
  aspectRatio,
  isVideo,
  videoUrl,
  "dimensions": asset->metadata.dimensions{width, height}
}
}`;

function imageUrl(image, width, ratio) {
  let builder = urlFor(image).width(width);
  if (ratio) {
    builder = builder.height(Math.round((width * ratio.h) / ratio.w)).fit("crop");
  }
  return builder.format("webp").quality(80).url();
}

// Class ditulis utuh supaya terbaca oleh Tailwind
// Class ditulis utuh supaya terbaca oleh Tailwind
const ratios = {
  "4:5": {
    w: 4,
    h: 5,
    aspect: "aspect-[4/5]",
    span: "lg:col-span-5",
    sizes: "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw",
  },
  "16:9": {
    w: 16,
    h: 9,
    aspect: "aspect-video",
    span: "md:col-span-2 lg:col-span-10",
    sizes: "(min-width: 1024px) 50vw, 100vw",
  },
  "9:16": {
    w: 9,
    h: 16,
    aspect: "aspect-[9/16]",
    span: "lg:col-span-4",
    sizes: "(min-width: 1024px) 20vw, (min-width: 768px) 50vw, 100vw",
  },
};

const stories = [
  { key: "challenge", label: "Tantangan" },
  { key: "approach", label: "Pendekatan" },
  { key: "result", label: "Hasil" },
];

function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, error, loading } = useSanityQuery(query, { slug });
  const root = useRef(null);

  useReveal(root, [project]);

  // text-primary dipasang di tiap pembungkus paling luar, semua teks di dalamnya mewarisi
  if (loading) {
    return (
      <div className="px-6 pb-24 pt-12 text-primary" aria-busy="true">
        <div className="h-24 w-2/3 bg-primary/30" />
        <div className="mt-12 aspect-video bg-primary/30" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 pb-24 pt-12 text-primary">
        <p role="alert">Project belum bisa dimuat. Coba refresh halaman.</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="px-6 pb-24 pt-12 text-primary">
        <title>Project tidak ditemukan | Ruang Filo</title>
        <h1 className="font-display text-6xl">Project tidak ditemukan</h1>
        <Link to="/works" className="mt-8 inline-block underline underline-offset-4">
          ← Kembali ke semua karya
        </Link>
      </div>
    );
  }

  const { title, category, year, excerpt, client, services, heroImage, gallery } = project;

  const meta = [
    { label: "Klien", value: client },
    { label: "Tahun", value: year },
    { label: "Kategori", value: category },
    { label: "Layanan", value: services?.filter(Boolean).join(", ") },
  ].filter((item) => item.value);

  const filledStories = stories.filter((s) => project[s.key]?.length > 0);

  return (
    <article ref={root} className="text-primary mt-12">
      <title>{`${title} | Ruang Filo`}</title>
      {excerpt && <meta name="description" content={excerpt} />}

      <header className="px-6 pb-12 pt-12">
        <Link to="/works" data-reveal="fade" className="inline-block underline underline-offset-4">
          ← Semua karya
        </Link>

        <h1 className="mt-8 font-display text-[clamp(2rem,6vw,5rem)] leading-[0.9]">
          <MaskText delay={0.1}>{title}</MaskText>
        </h1>

        {meta.length > 0 && (
          <div className="mt-12">
            <RevealLine delay={0.3} />
            <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {meta.map((item, index) => (
                <div key={item.label} data-reveal="fade" data-delay={0.4 + index * 0.08}>
                  <dt className="text-sm opacity-60">{item.label}</dt>
                  <dd className="mt-1">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </header>

      {heroImage?.asset && (
        <div data-reveal="clip" data-delay="0.2" className="overflow-hidden">
          <img
            src={imageUrl(heroImage, 1600)}
            srcSet={`${imageUrl(heroImage, 800)} 800w, ${imageUrl(heroImage, 1600)} 1600w, ${imageUrl(heroImage, 2400)} 2400w`}
            sizes="100vw"
            alt={heroImage.alt || title}
            fetchPriority="high"
            decoding="async"
            className="h-auto max-h-[85svh] w-full object-cover"
          />
        </div>
      )}

      {(excerpt || project.description?.length > 0) && (
        <section className="grid gap-8 px-6 py-24 md:grid-cols-12">
          <div className="md:col-span-8 md:col-start-5">
            {excerpt && (
              <p data-reveal="fade" className="font-display text-3xl leading-tight md:text-5xl">
                {excerpt}
              </p>
            )}
            {project.description?.length > 0 && (
              <div data-reveal="fade" data-delay="0.15" className="mt-8">
                <RichText value={project.description} className="text-lg" />
              </div>
            )}
          </div>
        </section>
      )}

      {filledStories.length > 0 && (
        <section className="px-6 py-12">
          {filledStories.map((story) => (
            <div key={story.key} className="relative grid gap-6 pb-16 pt-8 md:grid-cols-12">
              <RevealLine className="absolute inset-x-0 top-0" />

              <h2 className="font-display text-4xl md:col-span-4 md:text-5xl">
                <MaskText delay={0.1}>{story.label}</MaskText>
              </h2>
              <div data-reveal="fade" data-delay="0.2" className="md:col-span-8">
                <RichText value={project[story.key]} className="text-lg" />
              </div>
            </div>
          ))}
        </section>
      )}

      {gallery?.length > 0 && (
        <section className="px-6 pb-24" aria-label="Galeri project">
          <div className="grid grid-flow-dense items-start gap-6 md:grid-cols-2 lg:grid-cols-[repeat(20,minmax(0,1fr))]">
            {gallery.map((image, index) => {
              const ratio = ratios[image.aspectRatio];
              const isReels = image.isVideo && image.videoUrl;
              const { width, height } = image.dimensions || {};

              const img = (
                <img
                  src={imageUrl(image, 1200, ratio)}
                  srcSet={`${imageUrl(image, 600, ratio)} 600w, ${imageUrl(image, 1200, ratio)} 1200w, ${imageUrl(image, 1800, ratio)} 1800w`}
                  sizes={ratio?.sizes ?? "(min-width: 768px) 50vw, 100vw"}
                  width={1200}
                  height={ratio ? Math.round((1200 * ratio.h) / ratio.w) : width && height ? Math.round((1200 * height) / width) : 800}
                  alt={image.alt || ""}
                  loading="lazy"
                  decoding="async"
                  className={ratio ? "h-full w-full object-cover" : "h-auto w-full"}
                />
              );

              return (
                <div key={image._key} data-reveal="clip" data-delay={(index % 4) * 0.1} className={`overflow-hidden ${ratio?.span ?? "lg:col-span-5"}`}>
                  <div className={ratio?.aspect}>
                    {isReels ? (
                      <a href={image.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Lihat Reels${image.alt ? `: ${image.alt}` : ""}`} className="group relative block h-full w-full">
                        {img}

                        <span aria-hidden="true" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-sm text-white">
                          ▶
                        </span>

                        <span className="absolute inset-0 flex items-center justify-center bg-black/50 font-display text-2xl uppercase tracking-wide text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                          View Reels
                        </span>
                      </a>
                    ) : (
                      img
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}

export default ProjectDetail;
