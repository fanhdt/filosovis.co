import { useRef, useState } from "react";
import useSanityQuery from "../hooks/useSanityQuery";
import useReveal from "../hooks/useReveal";
import MaskText from "../components/ui/MaskText";
import RevealLine from "../components/ui/RevealLine";
import WorkFlow from "../components/sections/WorkFlow";

const query = `*[_type == "service"] | order(order asc){
  _id,
  title,
  shortDescription
}`;

function Services() {
  const { data, error, loading } = useSanityQuery(query);
  const headRef = useRef(null);
  const listRef = useRef(null);

  // Menyimpan banyak id yang terbuka sekaligus (multi-open)
  const [openIds, setOpenIds] = useState([]);

  useReveal(headRef);
  useReveal(listRef, [data]);

  const toggle = (id) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <>
      <title>Layanan | Ruang Filo</title>
      <meta name="description" content="Layanan Ruang Filo: desain, foto, endorse, branding, manajemen media sosial, dan konten." />

      <section className="px-6 pb-24 pt-14 text-primary">
        <div ref={headRef} className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
          <h1 className="font-display text-[clamp(2rem,6vw,5rem)]">
            <MaskText>Layanan</MaskText>
          </h1>
          <p data-reveal="fade" data-delay="0.2" className="max-w-xl text-lg md:mb-[0.4em] md:max-w-sm lg:max-w-md">
            Dari satu desain kecil sampai paket branding lengkap. Pilih yang kamu butuhkan, sisanya kita obrolkan.
          </p>
        </div>

        <div ref={listRef} className="mt-28" aria-busy={loading}>
          {loading && (
            <div className="space-y-px">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 bg-foreground/10" />
              ))}
            </div>
          )}

          {error && <p role="alert">Layanan belum bisa dimuat. Coba refresh halaman.</p>}

          {data && data.length === 0 && <p>Belum ada layanan yang ditampilkan.</p>}

          {data && data.length > 0 && (
            <>
              <ol>
                {data.map((service, index) => {
                  const isOpen = openIds.includes(service._id);
                  const panelId = `service-panel-${service._id}`;
                  const buttonId = `service-button-${service._id}`;
                  const hasContent = Boolean(service.shortDescription);

                  return (
                    <li key={service._id} className="group relative">
                      <RevealLine className="absolute inset-x-0 top-0" />

                      <h2>
                        <button type="button" id={buttonId} aria-expanded={isOpen} aria-controls={panelId} onClick={() => hasContent && toggle(service._id)} className="flex w-full items-center gap-6 py-10 text-left md:gap-8 md:py-12">
                          <span data-reveal="fade" className="w-8 shrink-0 text-sm md:w-12">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="flex-1 font-display text-3xl transition-colors duration-500 group-hover:text-black md:text-6xl">
                            <MaskText>{service.title}</MaskText>
                          </span>

                          {hasContent && (
                            <span aria-hidden="true" className={`relative block h-6 w-6 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-8 md:w-8 ${isOpen ? "rotate-45" : "rotate-0"}`}>
                              <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
                              <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
                            </span>
                          )}
                        </button>
                      </h2>

                      {hasContent && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                        >
                          <div className="overflow-hidden">
                            <div className={`grid gap-6 pb-12 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:grid-cols-12 ${isOpen ? "translate-y-0" : "-translate-y-4"}`}>
                              <p className="text-xl md:col-span-10 md:col-start-2 lg:col-span-7 lg:col-start-2">{service.shortDescription}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>

              <RevealLine />
              <WorkFlow />
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default Services;
