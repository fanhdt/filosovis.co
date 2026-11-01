import { Link, useParams } from "react-router";
import useSanityQuery from "../hooks/useSanityQuery";
import { urlFor } from "../lib/image";
import RichText from "../components/ui/RichText";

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
    "dimensions": asset->metadata.dimensions{width, height}
  }
}`;

function imageUrl(image, width) {
  return urlFor(image).width(width).format("webp").quality(80).url();
}

const stories = [
  { key: "challenge", label: "Tantangan" },
  { key: "approach", label: "Pendekatan" },
  { key: "result", label: "Hasil" },
];

function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, error, loading } = useSanityQuery(query, { slug });

  if (loading) {
    return (
      <div className="px-6 pb-24 pt-12" aria-busy="true">
        <div className="h-24 w-2/3 bg-foreground/10" />
        <div className="mt-12 aspect-video bg-foreground/10" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 pb-24 pt-12">
        <p role="alert">Project belum bisa dimuat. Coba refresh halaman.</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="px-6 pb-24 pt-12">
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
    <article>
      <title>{`${title} | Ruang Filo`}</title>
      {excerpt && <meta name="description" content={excerpt} />}

      <header className="px-6 pb-12 pt-12">
        <Link to="/works" className="underline underline-offset-4">
          ← Semua karya
        </Link>

        <h1 className="mt-8 font-display text-[clamp(3rem,11vw,10rem)] leading-[0.9]">{title}</h1>

        {meta.length > 0 && (
          <dl className="mt-12 grid gap-6 border-t border-foreground pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="text-sm opacity-60">{item.label}</dt>
                <dd className="mt-1">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {heroImage?.asset && (
        <img
          src={imageUrl(heroImage, 1600)}
          srcSet={`${imageUrl(heroImage, 800)} 800w, ${imageUrl(heroImage, 1600)} 1600w, ${imageUrl(heroImage, 2400)} 2400w`}
          sizes="100vw"
          alt={heroImage.alt || title}
          fetchPriority="high"
          decoding="async"
          className="h-auto max-h-[85svh] w-full object-cover"
        />
      )}

      {(excerpt || project.description?.length > 0) && (
        <section className="grid gap-8 px-6 py-24 md:grid-cols-12">
          <div className="md:col-span-8 md:col-start-5">
            {excerpt && <p className="font-display text-3xl leading-tight md:text-5xl">{excerpt}</p>}
            <RichText value={project.description} className="mt-8 text-lg" />
          </div>
        </section>
      )}

      {filledStories.length > 0 && (
        <section className="border-t border-foreground px-6 py-24">
          {filledStories.map((story) => (
            <div key={story.key} className="grid gap-6 border-b border-foreground/30 py-12 first:pt-0 last:border-b-0 md:grid-cols-12">
              <h2 className="font-display text-4xl md:col-span-4 md:text-5xl">{story.label}</h2>
              <RichText value={project[story.key]} className="text-lg md:col-span-8" />
            </div>
          ))}
        </section>
      )}

      {gallery?.length > 0 && (
        <section className="px-6 pb-24" aria-label="Galeri project">
          <div className="grid gap-6 md:grid-cols-2">
            {gallery.map((image) => {
              const { width, height } = image.dimensions || {};

              return (
                <img
                  key={image._key}
                  src={imageUrl(image, 1200)}
                  srcSet={`${imageUrl(image, 600)} 600w, ${imageUrl(image, 1200)} 1200w, ${imageUrl(image, 1800)} 1800w`}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  width={1200}
                  height={width && height ? Math.round((1200 * height) / width) : 800}
                  alt={image.alt || ""}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}

export default ProjectDetail;
