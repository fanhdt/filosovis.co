import useSanityQuery from "../hooks/useSanityQuery";
import ProjectCard from "../components/ui/ProjectCard";

const query = `*[_type == "project" && defined(heroImage.asset)]
  | order(year desc, _createdAt asc){
    _id,
    title,
    "slug": slug.current,
    category,
    year,
    "client": client->name,
    "image": heroImage{asset, hotspot, crop, alt}
  }`;

function Works() {
  const { data, error, loading } = useSanityQuery(query);

  return (
    <>
      <title>Karya | Ruang Filo</title>
      <meta name="description" content="Kumpulan karya Ruang Filo: branding, kampanye, desain, dan konten." />

      <section className="px-6 pb-24 pt-12">
        <h1 className="font-display text-[clamp(3.5rem,13vw,12rem)] leading-[0.9]">Karya</h1>

        <div className="mt-16" aria-busy={loading}>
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
    </>
  );
}

export default Works;
