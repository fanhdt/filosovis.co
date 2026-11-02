import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { revealOnView } from "../lib/reveal";

gsap.registerPlugin(useGSAP);

// Tiap preset mengembalikan animasi yang di-pause. Dijalankan saat elemen benar-benar terlihat.
const presets = {
  // Teks naik dari balik topeng (elemen = topeng, anak pertama = teks)
  mask: (el, delay) =>
    gsap.from(el.firstElementChild, {
      yPercent: 110,
      duration: 1,
      ease: "power4.out",
      delay,
      paused: true,
      clearProps: "transform",
    }),

  // Muncul sambil naik sedikit
  fade: (el, delay) =>
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      delay,
      paused: true,
      clearProps: "transform,opacity",
    }),

  // Garis digambar dari kiri ke kanan
  line: (el, delay) =>
    gsap.from(el, {
      scaleX: 0,
      transformOrigin: "0% 50%",
      duration: 1.1,
      ease: "power3.inOut",
      delay,
      paused: true,
      clearProps: "transform",
    }),

  // Bingkai terbuka dari atas ke bawah, anak pertama (gambar) zoom-out pelan
  clip: (el, delay) => {
    const tl = gsap.timeline({ paused: true, delay });

    tl.fromTo(
      el,
      { clipPath: "inset(0% 0% 100% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.1,
        ease: "power4.inOut",
        clearProps: "clipPath",
      },
      0,
    );

    if (el.firstElementChild) {
      tl.from(el.firstElementChild, { scale: 1.3, duration: 1.4, ease: "power3.out", clearProps: "transform" }, 0);
    }

    return tl;
  },
};

export default function useReveal(scope, dependencies = []) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const stops = gsap.utils.toArray("[data-reveal]", root).map((el) => {
          const make = presets[el.dataset.reveal];
          if (!make) return () => {};

          const delay = Number(el.dataset.delay) || 0;
          return revealOnView(el, make(el, delay));
        });

        return () => stops.forEach((stop) => stop());
      });

      return () => mm.revert();
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}
