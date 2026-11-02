import { useRef } from "react";
import useSanityQuery from "../hooks/useSanityQuery";
import useColumns from "../hooks/useColumns";
import useReveal from "../hooks/useReveal";
import ProjectCard from "../components/ui/ProjectCard";
import MaskText from "../components/ui/MaskText";
import RevealLine from "../components/ui/RevealLine";

const query = `*[_type == "project" && defined(heroImage.asset)]
  | order(year desc, _createdAt asc){
    _id,
    title,
    "slug": slug.current,
    year,
    "client": client->name,
    "category": coalesce(projectCategory->title, category),
    "image": heroImage{asset, hotspot, crop, alt}
  }`;

const STAGGER = 0.1;

function Works() {
  const { data: projects, error, loading } = useSanityQuery(query);
  const columns = useColumns();
  const headRef = useRef(null);
  const listRef = useRef(null);

  const total = projects?.length ?? 0;

  // Header dibuat sekali. Daftar dibuat ulang saat data masuk.
  useReveal(headRef);
  useReveal(listRef, [projects]);

  return (
    <>
      <title>Karya | Ruang Filo</title>
      <meta name="description" content="Kumpulan karya Ruang Filo: FnB, properti, wellness dan beauty, fashion, ritel, dan lainnya." />

      <section className="bg-white px-6 pb-24 pt-18 text-primary">
        <div ref={headRef}>
          <h1 className="font-display text-[clamp(2rem,6vw,5rem)] leading-[0.9]">
            <MaskText>Karya</MaskText>
          </h1>

          <RevealLine className="mt-12 text-primary" />
          <p data-reveal="fade" data-delay="0.2" className="mt-6 max-w-xl text-lg">
            Hasil kerja bareng klien kami.
          </p>
        </div>

        <div ref={listRef} className="mt-16" aria-busy={loading}>
          {loading && (
            <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="aspect-4/5 bg-primary/30" />
              ))}
            </div>
          )}

          {error && <p role="alert">Karya belum bisa dimuat. Coba refresh halaman.</p>}

          {projects && total === 0 && <p>Belum ada karya yang ditampilkan.</p>}

          {total > 0 && (
            <>
              <p data-reveal="fade" className="text-sm opacity-60">
                {String(total).padStart(2, "0")} karya
              </p>

              <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
                {projects.map((project, index) => (
                  <ProjectCard key={project._id} project={project} revealDelay={(index % columns) * STAGGER} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default Works;
