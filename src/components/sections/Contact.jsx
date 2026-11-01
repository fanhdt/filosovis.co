import useSanityQuery from "../../hooks/useSanityQuery";

const query = `*[_type == "siteSettings"][0]{
  email,
  phone,
  "socialLinks": socialLinks[defined(url)]{
    _key,
    platform,
    url
  }
}`;

function Contact() {
  const { data, error } = useSanityQuery(query);

  const email = data?.email;
  const phone = data?.phone;
  const socialLinks = data?.socialLinks ?? [];

  return (
    <section className="bg-primary px-6 py-24 text-background" aria-labelledby="contact-title">
      <h2 id="contact-title" className="font-display text-[clamp(3rem,11vw,10rem)] leading-[0.9]">
        Yuk, ngobrol dulu.
      </h2>

      <div className="mt-16 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          {email && (
            <a href={`mailto:${email}`} className="break-all font-display text-3xl underline underline-offset-8 focus-visible:outline-background md:text-5xl">
              {email}
            </a>
          )}

          {phone && <p className="mt-6 text-lg">{phone}</p>}

          {error && <p role="alert">Kontak belum bisa dimuat. Coba refresh halaman.</p>}
        </div>

        {socialLinks.length > 0 && (
          <ul className="space-y-2 md:col-span-5">
            {socialLinks.map((link) => (
              <li key={link._key}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-block text-lg hover:underline focus-visible:outline-background">
                  {link.platform}
                  <span className="sr-only"> (buka di tab baru)</span> ↗
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default Contact;
