import { Link } from "react-router";
import useSanityQuery from "../../hooks/useSanityQuery";

const query = `*[_type == "service"] | order(order asc){
  _id,
  title,
  shortDescription
}`;

function Services() {
  const { data, error, loading } = useSanityQuery(query);

  return (
    <section className="px-6 py-24" aria-labelledby="services-title">
      <div className="flex items-end justify-between gap-6">
        <h2 id="services-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
          Bisa bantu apa?
        </h2>
        <Link to="/services" className="shrink-0 underline underline-offset-4">
          Semua layanan →
        </Link>
      </div>

      <div className="mt-12" aria-busy={loading}>
        {loading && (
          <div className="space-y-px">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 bg-foreground/10" />
            ))}
          </div>
        )}

        {error && <p role="alert">Layanan belum bisa dimuat. Coba refresh halaman.</p>}

        {data && data.length === 0 && <p>Belum ada layanan yang ditampilkan.</p>}

        {data && data.length > 0 && (
          <ol className="border-t border-foreground">
            {data.map((service, index) => (
              <li key={service._id} className="group grid gap-4 border-b border-foreground py-8 md:grid-cols-12 md:items-baseline">
                <span className="text-sm md:col-span-1">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-4xl transition-colors group-hover:text-primary md:col-span-6 md:text-6xl">{service.title}</h3>
                {service.shortDescription && <p className="max-w-md md:col-span-5">{service.shortDescription}</p>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

export default Services;
