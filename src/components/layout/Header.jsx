import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { navLinks } from "../../lib/navLinks";
import FiloLogo from "../../assets/Filologo.svg";

const HIDE_DELAY = 5000;
const SCROLL_THRESHOLD = 6;

const MENU_MS = 700; // durasi lingkaran membesar/mengecil
const LINK_START = 300; // jeda sebelum link pertama jatuh (ms)
const LINK_STAGGER = 90;
const CIRCLE_ORIGIN = "calc(100% - 2.25rem) 2rem";

// Titik cek warna latar: tengah tinggi navbar (h-16 = 64px)
const NAV_PROBE_Y = 32;

// Navigasi di tengah navbar desktop: hanya 3 item pertama dari navLinks
const NAV_CENTER_COUNT = 3;
const centerLinks = navLinks.slice(0, NAV_CENTER_COUNT);

const WHATSAPP_NUMBER = "6289519870168";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo Filosovis, saya mau konsultasi gratis.")}`;

// Tombol Contact: hijau WhatsApp + ikon di sampingnya
function ContactButton({ className = "", onClick }) {
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={`relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#00d756] px-5 py-2 text-white shadow-[0_4px_14px_rgba(0,215,86,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-[#00bf4c] focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none ${className}`}
    >
      {/* chip logo: putih transparan polos dengan sedikit highlight, tanpa blur dan specular */}
      <span aria-hidden="true" className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[30%] bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/25 to-transparent" />
        <FaWhatsapp className="relative size-5" />
      </span>
      Contact
      <span className="sr-only"> (buka WhatsApp di tab baru)</span>
    </a>
  );
}

// Warna latar konten di titik navbar: "primary" atau "light".
// Dibaca dari section terakhir (urutan DOM) bertanda data-nav-theme yang melintasi titik cek. Tanpa penanda = "light"
function readBehind() {
  let theme = "light";
  document.querySelectorAll("[data-nav-theme]").forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top <= NAV_PROBE_Y && rect.bottom > NAV_PROBE_Y) theme = el.dataset.navTheme;
  });
  return theme;
}

function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false); // awalnya tersembunyi
  const [behind, setBehind] = useState("light"); // warna konten di belakang navbar
  const headerRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const openRef = useRef(open);
  const hideTimer = useRef(null);
  const hoverRef = useRef(false); // kursor mouse sedang di atas header

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const close = () => setOpen(false);

  // Deteksi warna latar: saat scroll, resize, pindah halaman, dan saat Hero memberi sinyal "navthemechange"
  useEffect(() => {
    let raf = 0;

    const update = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setBehind(readBehind());
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("navthemechange", update);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("navthemechange", update);
    };
  }, [pathname]);

  const clearTimer = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  // Fokus keyboard di dalam header (bukan fokus sisa dari klik mouse)
  const keyboardFocusInside = useCallback(() => {
    const el = document.activeElement;
    return !!el && !!headerRef.current?.contains(el) && el.matches(":focus-visible");
  }, []);

  const startHideTimer = useCallback(() => {
    clearTimer();
    hideTimer.current = setTimeout(() => {
      hideTimer.current = null;
      // jangan sembunyikan kalau menu mobile terbuka, kursor di atas header, atau fokus keyboard ada di header.
      // Dua yang terakhir memulai timer lagi sendiri saat kursor keluar / fokus berpindah (lihat handler di <header>)
      if (openRef.current || hoverRef.current || keyboardFocusInside()) return;
      setVisible(false);
    }, HIDE_DELAY);
  }, [clearTimer, keyboardFocusInside]);

  // Tiap kali header terlihat (scroll ke atas, klik link, fokus, menu ditutup), timer auto-hide dimulai.
  // Selama menu mobile terbuka, timer dihentikan
  useEffect(() => {
    if (visible && !open) startHideTimer();
    else clearTimer();

    return clearTimer;
  }, [visible, open, startHideTimer, clearTimer]);

  // Tampil/sembunyi berdasarkan arah scroll
  useEffect(() => {
    let lastY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;

      if (Math.abs(delta) < SCROLL_THRESHOLD) return;

      if (delta < 0 && currentY > 0) {
        // scroll ke atas -> munculkan, dan mulai ulang hitungan mundur
        setVisible(true);
        startHideTimer();
      } else if (delta > 0) {
        // scroll ke bawah -> sembunyikan
        if (!openRef.current) setVisible(false);
        clearTimer();
      }

      lastY = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [startHideTimer, clearTimer]);

  useEffect(() => {
    if (!open) return;

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    panelRef.current?.querySelector("a")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const items = [...headerRef.current.querySelectorAll("a, button")].filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (event) => {
      if (event.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onChange);

    return () => {
      html.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onChange);
    };
  }, [open]);

  // Header harus terlihat selama menu mobile terbuka
  const shown = visible || open;

  // Navbar berwarna primary kalau konten di belakangnya putih. Saat menu mobile terbuka, panel primary
  // menutupi layar, jadi baris atas ikut bergaya primary
  const primaryBar = open || behind === "light";
  const outline = primaryBar ? "focus-visible:outline-white" : "focus-visible:outline-primary";

  const linkClass = ({ isActive }) =>
    `relative px-1 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none ${outline}
     after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-current after:transition-transform after:duration-300 after:ease-out motion-reduce:after:transition-none
     ${isActive ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"}`;

  return (
    // Saat tampil, tidak ada transform/translate di header supaya panel menu (fixed) benar-benar menutupi seluruh layar.
    // Animasi sembunyi sengaja hanya memakai translate (diproses GPU). Bayangan selalu menyala, dan header digeser
    // sedikit lebih jauh dari tingginya supaya bayangan ikut keluar layar. Transisi warna hanya berlaku saat tampil.
    <header
      ref={headerRef}
      onFocus={() => setVisible(true)}
      // Fokus keluar dari header: mulai hitung mundur lagi (untuk pengguna keyboard)
      onBlur={(event) => {
        if (!headerRef.current?.contains(event.relatedTarget)) startHideTimer();
      }}
      // Kursor di atas header: jangan sembunyikan. Keluar: mulai hitung mundur lagi
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        hoverRef.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hoverRef.current = false;
        startHideTimer();
      }}
      className={`fixed inset-x-0 top-0 z-50 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
        shown ? "transition-[translate,color]" : "-translate-y-[calc(100%+3rem)] transition-[translate]"
      } ${primaryBar ? "text-white" : "text-primary"}`}
    >
      {/* Mobile: logo | hamburger. Desktop: logo | navigasi (tepat di tengah) | Contact */}
      <div className="relative z-20 grid h-16 grid-cols-[1fr_auto] items-center px-6 md:grid-cols-[1fr_auto_1fr]">
        {/* Lapisan glass di belakang konten bar */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 border-b backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 motion-reduce:transition-none ${
            primaryBar ? "border-white/30 bg-primary/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]" : "border-white/80 bg-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,1)]"
          }`}
        >
          <span className={`absolute inset-0 ${primaryBar ? "bg-white/15" : "bg-linear-to-b from-white/70 to-transparent"}`} />
        </span>
        <Link to="/" onClick={close} className={`justify-self-start font-display text-xl focus-visible:outline-2 focus-visible:outline-offset-4 ${outline}`}>
          {/* Logo asli ada di atas navbar putih. Di navbar primary diubah jadi putih lewat filter */}
          <img src={FiloLogo} className={`h-8 w-auto object-contain transition-[filter] duration-300 ${primaryBar ? "brightness-0 invert" : ""}`} alt="" />
        </Link>

        <nav aria-label="Main navigation" className="hidden md:block">
          <ul className="flex gap-2">
            {centerLinks.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={linkClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact desktop: pembungkus yang disembunyikan di mobile, tombol di dalamnya tetap inline-flex */}
        <div className="hidden justify-self-end md:block">
          <ContactButton className={outline} />
        </div>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className={`justify-self-end focus-visible:outline-2 focus-visible:outline-offset-4 md:hidden ${outline}`}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      <div
        id="mobile-menu"
        ref={panelRef}
        data-lenis-prevent
        className={`fixed inset-0 z-10 flex flex-col bg-primary px-6 pb-10 pt-28 text-background transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none md:hidden ${open ? "visible" : "invisible"}`}
        style={{
          clipPath: `circle(${open ? "150vmax" : "0px"} at ${CIRCLE_ORIGIN})`,
          // visibility baru disembunyikan setelah lingkaran selesai mengecil
          transitionDelay: open ? "0ms, 0ms" : `0ms, ${MENU_MS}ms`,
        }}
      >
        <nav aria-label="Mobile navigation">
          <ul className="space-y-4">
            {navLinks.map((link, i) => (
              <li
                key={link.to}
                className="transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.34,1.35,0.64,1)] motion-reduce:transition-none"
                style={{
                  transform: open ? "translateY(0)" : "translateY(-5rem)",
                  opacity: open ? 1 : 0,
                  // buka: jatuh satu per satu setelah lingkaran mulai membesar; tutup: langsung hilang
                  transitionDelay: open ? `${LINK_START + i * LINK_STAGGER}ms` : "0ms",
                }}
              >
                <NavLink to={link.to} onClick={close} className={({ isActive }) => `font-display text-6xl focus-visible:outline-background ${isActive ? "underline underline-offset-8" : ""}`}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact di bawah menu mobile, jatuh setelah link terakhir */}
        <div
          className="mt-auto transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.34,1.35,0.64,1)] motion-reduce:transition-none"
          style={{
            transform: open ? "translateY(0)" : "translateY(-5rem)",
            opacity: open ? 1 : 0,
            transitionDelay: open ? `${LINK_START + navLinks.length * LINK_STAGGER}ms` : "0ms",
          }}
        >
          <ContactButton onClick={close} className="px-6 py-3 text-lg focus-visible:outline-background" />
        </div>
      </div>
    </header>
  );
}

export default Header;
