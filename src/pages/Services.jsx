import { useRef } from "react";
import useSanityQuery from "../hooks/useSanityQuery";
import useReveal from "../hooks/useReveal";
import { urlFor } from "../lib/image";
import RichText from "../components/ui/RichText";
import MaskText from "../components/ui/MaskText";
import RevealLine from "../components/ui/RevealLine";
import WorkFlow from "../components/sections/WorkFlow";

const query = `*[_type == "service"] | order(order asc){
  _id,
  title,
  shortDescription,
  description,
  "image": image{asset, hotspot, crop, alt}
}`;

function imageUrl(image, width) {
  return urlFor(image)
    .width(width)
    .height(Math.round(width * 0.75))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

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
                <div key={i} className="h-48 bg-foreground/10" />
              ))}
            </div>
          )}

          {error && <p role="alert">Layanan belum bisa dimuat. Coba refresh halaman.</p>}

          {data && data.length === 0 && <p>Belum ada layanan yang ditampilkan.</p>}

          {data && data.length > 0 && (
            <>
              <ol>
                {data.map((service, index) => (
                  <li key={service._id} className="group relative grid gap-8 py-12 md:grid-cols-12">
                    <RevealLine className="absolute inset-x-0 top-0" />

                    <span data-reveal="fade" className="text-sm md:col-span-1">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="md:col-span-6">
                      <h2 className="font-display text-4xl transition-colors duration-500 group-hover:text-black md:text-6xl">
                        <MaskText>{service.title}</MaskText>
                      </h2>

                      {service.shortDescription && (
                        <p data-reveal="fade" data-delay="0.15" className="mt-6 text-xl">
                          {service.shortDescription}
                        </p>
                      )}

                      {service.description?.length > 0 && (
                        <div data-reveal="fade" data-delay="0.25" className="mt-6">
                          <RichText value={service.description} />
                        </div>
                      )}
                    </div>

                    {service.image?.asset && (
                      <div data-reveal="clip" data-delay="0.1" className="overflow-hidden md:col-span-5">
                        <img
                          src={imageUrl(service.image, 800)}
                          srcSet={`${imageUrl(service.image, 480)} 480w, ${imageUrl(service.image, 800)} 800w, ${imageUrl(service.image, 1200)} 1200w`}
                          sizes="(min-width: 768px) 40vw, 100vw"
                          width={800}
                          height={600}
                          alt={service.image.alt || ""}
                          loading="lazy"
                          decoding="async"
                          className="aspect-4/3 w-full bg-foreground/10 object-cover"
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ol>

              <RevealLine />
              <WorkFlow />
              <RevealLine className="mt-12" />
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default Services;
