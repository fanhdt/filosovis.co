import useSanityQuery from "../hooks/useSanityQuery";
import { urlFor } from "../lib/image";
import RichText from "../components/ui/RichText";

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

  return (
    <>
      <title>Layanan | Ruang Filo</title>
      <meta name="description" content="Layanan Ruang Filo: desain, foto, endorse, branding, manajemen media sosial, dan konten." />

      <section className="px-6 pb-24 pt-12">
        <h1 className="font-display text-[clamp(3.5rem,13vw,12rem)] leading-[0.9]">Layanan</h1>
        <p className="mt-8 max-w-xl text-lg">Dari satu desain kecil sampai paket branding lengkap. Pilih yang kamu butuhkan, sisanya kita obrolkan.</p>

        <div className="mt-16" aria-busy={loading}>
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
            <ol className="border-t border-foreground">
              {data.map((service, index) => (
                <li key={service._id} className="grid gap-8 border-b border-foreground py-12 md:grid-cols-12">
                  <span className="text-sm md:col-span-1">{String(index + 1).padStart(2, "0")}</span>

                  <div className="md:col-span-6">
                    <h2 className="font-display text-4xl md:text-6xl">{service.title}</h2>
                    {service.shortDescription && <p className="mt-6 text-xl">{service.shortDescription}</p>}
                    <RichText value={service.description} className="mt-6" />
                  </div>

                  {service.image?.asset && (
                    <div className="md:col-span-5">
                      <img
                        src={imageUrl(service.image, 800)}
                        srcSet={`${imageUrl(service.image, 480)} 480w, ${imageUrl(service.image, 800)} 800w, ${imageUrl(service.image, 1200)} 1200w`}
                        sizes="(min-width: 768px) 40vw, 100vw"
                        width={800}
                        height={600}
                        alt={service.image.alt || ""}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full bg-foreground/10 object-cover"
                      />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}

export default Services;
