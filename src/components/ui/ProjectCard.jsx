import { Link } from "react-router";
import { urlFor } from "../../lib/image";

const widths = [480, 800, 1200];

function buildUrl(image, width) {
  return urlFor(image)
    .width(width)
    .height(Math.round(width * 1.25))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

function ProjectCard({ project, className = "" }) {
  const { title, slug, category, year, client, image } = project;

  const srcSet = widths.map((w) => `${buildUrl(image, w)} ${w}w`).join(", ");

  return (
    <article className={className}>
      <Link to={`/works/${slug}`} className="group block">
        <div className="aspect-4/5 overflow-hidden bg-foreground/10">
          <img
            src={buildUrl(image, 800)}
            srcSet={srcSet}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            width={800}
            height={1000}
            alt={image.alt || title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="mt-4 font-display text-2xl md:text-3xl">{title}</h3>
          <p className="mt-1 text-sm opacity-60">{[category, year, client].filter(Boolean).join(" · ")}</p>
        </div>
        {client && <p className="mt-1 text-sm opacity-60">{client}</p>}
      </Link>
    </article>
  );
}

export default ProjectCard;
