import { useMemo, useRef, useState } from "react";
import useSanityQuery from "../hooks/useSanityQuery";
import useColumns from "../hooks/useColumns";
import useReveal from "../hooks/useReveal";
import ProjectCard from "../components/ui/ProjectCard";
import MaskText from "../components/ui/MaskText";
import RevealLine from "../components/ui/RevealLine";

const projectsQuery = `*[_type == "project" && (defined(thumbnail.asset) || defined(heroImage.asset))]
  | order(year desc, _createdAt asc){
    _id,
    title,
    "slug": slug.current,
    year,
    "category": coalesce(projectCategory->title, category),
    "services": services[]->title,
    "thumbnail": thumbnail{asset, hotspot, crop, alt},
    "hero": heroImage{asset, hotspot, crop, alt}
  }`;

// Kategori diurutkan sesuai field "order" di Sanity.
const categoriesQuery = `*[_type == "projectCategory"] | order(order asc, title asc){
  _id,
  title
}`;

const STAGGER = 0.1;
const ALL = "__all__";

function Works() {
  const { data: projects, error, loading } = useSanityQuery(projectsQuery);
  const { data: categoryDocs } = useSanityQuery(categoriesQuery);
  const columns = useColumns();
  const headRef = useRef(null);
  const listRef = useRef(null);
  const [active, setActive] = useState(ALL);

  // Pakai thumbnail kalau ada, kalau belum pakai heroImage
  const items = useMemo(
    () =>
      (projects || []).map((p) => ({
        ...p,
        image: p.thumbnail?.asset ? p.thumbnail : p.hero,
      })),
    [projects],
  );

  // Hitung jumlah karya per kategori. Kategori kosong tidak ditampilkan.
  const categories = useMemo(() => {
    if (!projects || !categoryDocs) return [];
    return categoryDocs
      .map((c) => ({
        id: c._id,
        title: c.title,
        count: items.filter((p) => p.category === c.title).length,
      }))
      .filter((c) => c.count > 0);
  }, [projects, categoryDocs, items]);

  const filtered = useMemo(() => {
    if (!projects) return null;
    if (active === ALL) return items;
    return items.filter((p) => p.category === active);
  }, [projects, items, active]);

  const total = filtered?.length ?? 0;

  // Header dibuat sekali. Daftar dibuat ulang saat data atau filter berubah.
  useReveal(headRef);
  useReveal(listRef, [projects, active]);

  const filterItems = [{ id: ALL, title: "Semua", count: projects?.length ?? 0 }, ...categories];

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
          {/* Filter kategori */}
          {categories.length > 0 && (
            <nav aria-label="Filter kategori" data-reveal="fade" className="mb-2">
              <ul className="mt-3 flex flex-wrap items-start gap-x-3 gap-y-2 text-xl md:text-lg">
                {filterItems.map((item, i) => {
                  const isActive = active === (item.id === ALL ? ALL : item.title);
                  return (
                    <li key={item.id} className="flex items-start gap-x-3">
                      <button type="button" onClick={() => setActive(item.id === ALL ? ALL : item.title)} aria-pressed={isActive} className={`cursor-pointer transition-opacity hover:opacity-100 ${isActive ? "opacity-100" : "opacity-40"}`}>
                        {item.title}
                        <sup className="ml-1 text-sm align-super">{item.count}</sup>
                      </button>
                      {i < filterItems.length - 1 && (
                        <span aria-hidden="true" className="opacity-40">
                          /
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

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
              {/* key = active supaya kartu dibuat ulang & animasi reveal jalan lagi */}
              <div key={active} className="mt-6 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
                {filtered.map((project, index) => (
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
