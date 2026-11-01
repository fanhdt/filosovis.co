import { Link } from "react-router";
import useSanityQuery from "../../hooks/useSanityQuery";
import { navLinks } from "../../lib/navLinks";

const query = `*[_type == "siteSettings"][0]{
  agencyName,
  tagline
}`;

function Footer() {
  const { data } = useSanityQuery(query);

  const agencyName = data?.agencyName || "Ruang Filo";
  const tagline = data?.tagline;

  return (
    <footer className="bg-foreground px-6 pb-8 pt-20 text-background">
      <p className="font-display text-[clamp(3.5rem,15vw,14rem)] leading-[0.85]">{agencyName}</p>

      <div className="mt-16 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        {tagline && <p className="max-w-sm text-lg opacity-80">{tagline}</p>}

        <nav aria-label="Footer navigation">
          <ul className="flex gap-6">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="hover:underline focus-visible:outline-background">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-12 flex items-center justify-between border-t border-background/30 pt-6 text-sm">
        <p>
          © {new Date().getFullYear()} {agencyName}
        </p>
        <button type="button" onClick={() => window.scrollTo({ top: 0 })} className="hover:underline focus-visible:outline-background">
          Kembali ke atas ↑
        </button>
      </div>
    </footer>
  );
}

export default Footer;
