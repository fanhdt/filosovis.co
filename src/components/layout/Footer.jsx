import { useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import useSanityQuery from "../../hooks/useSanityQuery";
import { navLinks } from "../../lib/navLinks";
import { revealOnView } from "../../lib/reveal";
import { BLUE_GRADIENT } from "../../lib/gradients";

gsap.registerPlugin(useGSAP);

const query = `*[_type == "siteSettings"][0]{
  agencyName,
  tagline,
  email,
  phone,
  address
}`;

// Ganti href dengan akun sosial media yang asli
const socialLinks = [
  { label: "Instagram", href: "https://instagram.com/" },
  { label: "Email", href: "mailto:filosovis.co@gmail.com" },
  { label: "WhatsApp", href: "https://wa.me/6289519870168" },
];

// Ubah nomor dari Sanity ke format wa.me: hanya angka, awalan 0 diganti 62
function toWhatsAppNumber(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

function Footer() {
  const { data, error } = useSanityQuery(query);
  const root = useRef(null);

  const agencyName = data?.agencyName || "Filosovis";
  const tagline = data?.tagline;
  const email = data?.email;
  const phone = data?.phone;
  const address = data?.address;

  const whatsappUrl = phone ? `https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(`Halo ${agencyName}, saya ingin konsultasi gratis.`)}` : null;

  // Reveal: judul naik dari balik topeng, sisanya menyusul. Hanya saat footer benar-benar terlihat
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ paused: true });

        tl.from(".ft-word", {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          clearProps: "transform",
        }).from(
          ".ft-fade",
          {
            opacity: 0,
            y: 20,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.1,
            clearProps: "transform,opacity",
          },
          0.4,
        );

        return revealOnView(root.current, tl, { margin: "0px 0px -5% 0px" });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} data-nav-theme="primary" className={`relative isolate overflow-hidden ${BLUE_GRADIENT} px-6 pb-6 pt-16 text-background`} aria-labelledby="footer-title">
      <h2 id="footer-title" className="font-display text-[clamp(2rem,8vw,7rem)] leading-[0.9]">
        <span className="block overflow-hidden pb-[0.1em] mb-[-0.1em]">
          <span className="ft-word block">Ngobrol Aja Dulu.</span>
        </span>
      </h2>

      {tagline && <p className="ft-fade mt-4 max-w-sm text-lg opacity-80">{tagline}</p>}

      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ft-fade mt-6 inline-flex items-center gap-2 rounded-lg bg-background px-6 py-3 font-medium text-primary transition-colors duration-300 hover:bg-secondary hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background motion-reduce:transition-none"
        >
          Konsultasi gratis
          <span className="sr-only"> (buka WhatsApp di tab baru)</span>
          <span aria-hidden="true">↗</span>
        </a>
      )}

      {/* Navigasi | sosial media | info bisnis */}
      <div className="mt-10 grid gap-8 md:grid-cols-12">
        <nav aria-label="Footer navigation" className="ft-fade md:col-span-2">
          <ul className="space-y-2">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="inline-block text-lg hover:underline focus-visible:outline-background">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Sosial media" className="ft-fade md:col-span-3">
          <ul className="space-y-2">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-block text-lg hover:underline focus-visible:outline-background">
                  {link.label}
                  <span className="sr-only"> (buka di tab baru)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ft-fade md:col-span-5 md:col-start-8">
          <p className="text-sm opacity-90 ">Alamat :</p>

          <div className="ft-fade md:col-span-5 md:col-start-8 text-sm">
            {email && (
              <a href={`mailto:${email}`} className="mt-1 block break-all hover:underline focus-visible:outline-background text-sm">
                {email}
              </a>
            )}

            {phone && <p className="mt-1 text-sm">{phone}</p>}

            {address && <address className="mt-1 whitespace-pre-line text-sm not-italic w-1/2">{address}</address>}

            {error && <p role="alert">Kontak belum bisa dimuat. Coba refresh halaman.</p>}
          </div>
        </div>
      </div>

      {/* Bawah: latar sudah terang, teks memakai primary */}
      <div className="ft-fade mt-12 flex flex-col gap-3 border-t border-white/40 pt-4 text-sm text-white sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {agencyName}. All Rights Reserved.
        </p>
        <button type="button" onClick={() => window.scrollTo({ top: 0 })} className="self-start hover:underline focus-visible:outline-primary sm:self-auto">
          Lompat ↑
        </button>
      </div>
    </footer>
  );
}

export default Footer;
