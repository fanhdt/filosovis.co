import useSanityQuery from "../../hooks/useSanityQuery";
import { urlFor } from "../../lib/image";

const query = `*[_type == "client" && defined(logo.asset)] | order(order asc){
  _id,
  name,
  website,
  "logo": logo{asset, hotspot, crop, alt}
}`;

function logoUrl(logo, width) {
  return urlFor(logo).width(width).fit("max").format("webp").quality(80).url();
}

function Clients() {
  const { data, error, loading } = useSanityQuery(query);

  return (
    <section className="px-6 py-24" aria-labelledby="clients-title">
      <h2 id="clients-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
        Udah kerja bareng
      </h2>

      <div className="mt-12" aria-busy={loading}>
        {loading && (
          <div className="grid grid-cols-2 gap-px md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-foreground/10" />
            ))}
          </div>
        )}

        {error && <p role="alert">Daftar klien belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada klien yang ditampilkan.</p>}

        {data && data.length > 0 && (
          <ul className="grid grid-cols-2 border-l border-t border-foreground md:grid-cols-4">
            {data.map((client) => {
              const image = (
                <img
                  src={logoUrl(client.logo, 320)}
                  srcSet={`${logoUrl(client.logo, 320)} 1x, ${logoUrl(client.logo, 640)} 2x`}
                  alt={client.logo.alt || client.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-16 w-auto max-w-full object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                />
              );

              return (
                <li key={client._id} className="border-b border-r border-foreground">
                  {client.website ? (
                    <a href={client.website} target="_blank" rel="noopener noreferrer" aria-label={`${client.name} (buka di tab baru)`} className="group flex h-40 items-center justify-center p-6">
                      {image}
                    </a>
                  ) : (
                    <div className="group flex h-40 items-center justify-center p-6">{image}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export default Clients;
