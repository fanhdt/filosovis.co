import { Link } from "react-router";
import useSanityQuery from "../../hooks/useSanityQuery";
import ProjectCard from "../ui/ProjectCard";

const query = `*[_type == "project" && featured == true && defined(heroImage.asset)]
  | order(year desc, _createdAt asc)[0...6]{
    _id,
    title,
    "slug": slug.current,
    category,
    year,
    "client": client->name,
    "image": heroImage{asset, hotspot, crop, alt}
  }`;

function SelectedWorks() {
  const { data, error, loading } = useSanityQuery(query);

  return (
    <section className="px-6 py-24" aria-labelledby="selected-works-title">
      <div className="flex items-end justify-between gap-6">
        <h2 id="selected-works-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
          Karya pilihan
        </h2>
        <Link to="/works" className="shrink-0 underline underline-offset-4">
          Semua karya →
        </Link>
      </div>

      <div className="mt-12" aria-busy={loading}>
        {loading && (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-4/5 bg-foreground/10" />
            ))}
          </div>
        )}

        {error && <p role="alert">Karya belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada karya yang ditampilkan.</p>}

        {data && data.length > 0 && (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SelectedWorks;
