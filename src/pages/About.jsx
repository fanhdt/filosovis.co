import useSanityQuery from "../hooks/useSanityQuery";
import { urlFor } from "../lib/image";
import RichText from "../components/ui/RichText";

const query = `*[_type == "about"][0]{
  title,
  introduction,
  philosophy,
  vision,
  mission,
  "workflow": workflow[defined(title)]{_key, title, description},
  "team": team[defined(name)]{
    _key,
    name,
    role,
    "photo": photo{asset, hotspot, crop, alt}
  }
}`;

function photoUrl(photo, width) {
  return urlFor(photo)
    .width(width)
    .height(Math.round(width * 1.25))
    .fit("crop")
    .format("webp")
    .quality(80)
    .url();
}

function About() {
  const { data, error, loading } = useSanityQuery(query);

  if (loading) {
    return (
      <div className="px-6 pb-24 pt-12" aria-busy="true">
        <div className="h-32 w-2/3 bg-foreground/10" />
        <div className="mt-12 h-64 bg-foreground/10" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 pb-24 pt-12">
        <p role="alert">Halaman belum bisa dimuat. Coba refresh halaman.</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="px-6 pb-24 pt-12">
        <title>Tentang | Ruang Filo</title>
        <h1 className="font-display text-6xl">Tentang</h1>
        <p className="mt-6">Konten halaman ini belum diisi.</p>
      </div>
    );
  }

  const { title, introduction, philosophy, vision, mission, workflow, team } = data;

  const hasMission = mission?.filter(Boolean).length > 0;

  return (
    <>
      <title>{`${title || "Tentang"} | Ruang Filo`}</title>

      <header className="px-6 pb-24 pt-12">
        <h1 className="font-display text-[clamp(3rem,11vw,10rem)] leading-[0.9]">{title || "Tentang"}</h1>
        <RichText value={introduction} className="mt-12 max-w-3xl text-xl md:text-2xl" />
      </header>

      {philosophy?.length > 0 && (
        <section className="border-t border-foreground px-6 py-24" aria-labelledby="philosophy-title">
          <div className="grid gap-6 md:grid-cols-12">
            <h2 id="philosophy-title" className="font-display text-4xl md:col-span-4 md:text-5xl">
              Filosofi
            </h2>
            <RichText value={philosophy} className="text-lg md:col-span-8" />
          </div>
        </section>
      )}

      {(vision || hasMission) && (
        <section className="bg-primary px-6 py-24 text-background" aria-label="Visi dan misi">
          <div className="grid gap-16 md:grid-cols-2">
            {vision && (
              <div>
                <h2 className="font-display text-4xl md:text-5xl">Visi</h2>
                <p className="mt-6 whitespace-pre-line font-display text-3xl leading-tight md:text-4xl">{vision}</p>
              </div>
            )}

            {hasMission && (
              <div>
                <h2 className="font-display text-4xl md:text-5xl">Misi</h2>
                <ul className="mt-6 space-y-4 text-lg">
                  {mission.filter(Boolean).map((item, index) => (
                    <li key={index} className="border-t border-background/40 pt-4">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {workflow?.length > 0 && (
        <section className="px-6 py-24" aria-labelledby="workflow-title">
          <h2 id="workflow-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
            Cara kerja
          </h2>

          <ol className="mt-12 border-t border-foreground">
            {workflow.map((step, index) => (
              <li key={step._key} className="grid gap-4 border-b border-foreground py-8 md:grid-cols-12 md:items-baseline">
                <span className="text-sm md:col-span-1">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-3xl md:col-span-5 md:text-5xl">{step.title}</h3>
                {step.description && <p className="max-w-md md:col-span-6">{step.description}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {team?.length > 0 && (
        <section className="border-t border-foreground px-6 py-24" aria-labelledby="team-title">
          <h2 id="team-title" className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
            Tim
          </h2>

          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <li key={member._key}>
                {member.photo?.asset ? (
                  <img
                    src={photoUrl(member.photo, 600)}
                    srcSet={`${photoUrl(member.photo, 400)} 400w, ${photoUrl(member.photo, 600)} 600w, ${photoUrl(member.photo, 900)} 900w`}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    width={600}
                    height={750}
                    alt={member.photo.alt || member.name}
                    loading="lazy"
                    decoding="async"
                    className="aspect-4/5 w-full bg-foreground/10 object-cover"
                  />
                ) : (
                  <div className="aspect-4/5 w-full bg-foreground/10" aria-hidden="true" />
                )}
                <h3 className="mt-4 font-display text-2xl">{member.name}</h3>
                {member.role && <p className="mt-1 text-sm opacity-60">{member.role}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default About;
