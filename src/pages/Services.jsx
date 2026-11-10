import { useRef } from "react";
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

  useReveal(headRef);
  useReveal(listRef, [data]);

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
                {data.map((service, index) => (
                  <li key={service._id} className="group relative">
                    <RevealLine className="absolute inset-x-0 top-0" />

                    <div className="flex flex-col gap-6 py-10 md:grid md:grid-cols-[minmax(0,1fr)_24rem] md:items-start md:gap-x-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_28rem]">
                      {/* Kiri: nomor + judul */}
                      <h2 className="flex items-start gap-6 md:gap-8">
                        <span data-reveal="fade" className="w-8 shrink-0 pt-2 text-sm md:w-12 md:translate-x-4 md:pt-4 lg:translate-x-6">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="font-display text-3xl transition-colors duration-500 group-hover:text-black md:text-6xl">
                          <MaskText>{service.title}</MaskText>
                        </span>
                      </h2>

                      {/* Kanan: sejajar dengan paragraf intro di atas */}
                      {service.shortDescription && (
                        <p data-reveal="fade" data-delay="0.1" className="pl-14 text-lg md:pl-0 md:pt-3">
                          {service.shortDescription}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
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
