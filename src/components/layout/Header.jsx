import { useEffect, useRef, useState } from "react";
import { NavLink, Link } from "react-router";
import { Menu, X } from "lucide-react";
import { navLinks } from "../../lib/navLinks";

const HIDE_DELAY = 8000; // 8 detik
const SCROLL_THRESHOLD = 6; // abaikan gerakan scroll yang sangat kecil

function Header() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false); // awalnya tersembunyi
  const headerRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const close = () => setOpen(false);

  // Tampil/sembunyi berdasarkan arah scroll + auto-hide 8 detik
  useEffect(() => {
    let lastY = window.scrollY;
    let hideTimer = null;

    const clearTimer = () => {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    };

    const startHideTimer = () => {
      clearTimer();
      hideTimer = setTimeout(() => {
        // jangan tutup kalau menu mobile sedang terbuka atau fokus ada di dalam header
        if (openRef.current) return;
        if (headerRef.current?.contains(document.activeElement)) return;
        setVisible(false);
      }, HIDE_DELAY);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;

      if (Math.abs(delta) < SCROLL_THRESHOLD) return;

      if (delta < 0 && currentY > 0) {
        // scroll ke atas -> munculkan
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
      clearTimer();
    };
  }, []);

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

  return (
    <header ref={headerRef} onFocus={() => setVisible(true)} className={`fixed inset-x-0 top-0 z-50 border-b border-foreground/10 bg-background transition-transform duration-300 ease-out ${shown ? "translate-y-0" : "-translate-y-full"}`}>
      <div className={`relative z-20 flex h-16 items-center justify-between px-6 ${open ? "text-background" : ""}`}>
        <Link to="/" onClick={close} className={`font-display text-xl ${open ? "focus-visible:outline-background" : ""}`}>
          Ruang Filo
        </Link>

        <nav aria-label="Main navigation" className="hidden md:block">
          <ul className="flex gap-6">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={({ isActive }) => (isActive ? "text-primary" : "hover:text-primary")}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className={`md:hidden ${open ? "focus-visible:outline-background" : ""}`}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      <div id="mobile-menu" ref={panelRef} data-lenis-prevent className={`fixed inset-0 z-10 flex-col bg-primary px-6 pt-28 text-background md:hidden ${open ? "flex" : "hidden"}`}>
        <nav aria-label="Mobile navigation">
          <ul className="space-y-4">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} onClick={close} className={({ isActive }) => `font-display text-6xl focus-visible:outline-background ${isActive ? "underline underline-offset-8" : ""}`}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
