import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// Penanda elemen (mirip pola data-reveal di useReveal):
//   [data-gallery-slide] = layer foto gallery (urutan DOM = urutan tampil, bertumpuk)
//   [data-gallery-bars]  = pembungkus progress bar (muncul saat hover)
//   [data-gallery-fill]  = isi tiap segmen progress bar (satu per frame, termasuk cover)
// scope = ref pembungkus kartu. Hover/focus pada pembungkus ini yang memicu animasi.
// interval = lama tiap foto tampil (detik).
export default function useGalleryHover(scope, { interval = 1.4 } = {}) {
  useGSAP(
    (_, contextSafe) => {
      const root = scope.current;
      if (!root) return;

      const slides = gsap.utils.toArray("[data-gallery-slide]", root);
      if (slides.length === 0) return;

      const mm = gsap.matchMedia();

      // Hanya untuk perangkat yang punya hover dan tidak minta reduced motion
      mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
        const bars = root.querySelector("[data-gallery-bars]");
        const fills = gsap.utils.toArray("[data-gallery-fill]", root);
        const total = slides.length + 1; // frame 0 = cover, sisanya = gallery

        let index = 0;
        let timer = null;

        const fillBar = (i) => {
          const fill = fills[i];
          if (!fill) return;
          gsap.killTweensOf(fill);
          gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: interval, ease: "none" });
        };

        const resetBars = () => {
          fills.forEach((fill) => {
            gsap.killTweensOf(fill);
            gsap.set(fill, { scaleX: 0 });
          });
        };

        // Semua layer wipe keluar ke kiri, menyingkap cover di bawahnya
        const wipeOut = (duration) => {
          gsap.killTweensOf(slides);
          gsap.to(slides, {
            clipPath: "inset(0% 100% 0% 0%)",
            duration,
            ease: "power4.inOut",
          });
        };

        // Satu foto masuk dari kanan, gambarnya bergeser berlawanan arah (parallax)
        const wipeIn = (slide) => {
          const img = slide.querySelector("img");

          gsap.killTweensOf([slide, img]);
          gsap
            .timeline()
            .fromTo(slide, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power4.inOut" }, 0)
            .fromTo(img, { xPercent: 30, scale: 1.15 }, { xPercent: 0, scale: 1, duration: 1.3, ease: "power3.out" }, 0);
        };

        const showFrame = contextSafe((i) => {
          index = i;

          if (i === 0) {
            // Putaran selesai: kembali ke cover
            wipeOut(0.8);
            resetBars();
          } else {
            // Segmen sebelumnya dipastikan penuh
            const prev = fills[i - 1];
            if (prev) {
              gsap.killTweensOf(prev);
              gsap.set(prev, { scaleX: 1 });
            }
            wipeIn(slides[i - 1]);
          }

          fillBar(i);
          timer = gsap.delayedCall(interval, () => showFrame((index + 1) % total));
        });

        const start = contextSafe(() => {
          if (timer) timer.kill();
          index = 0;
          resetBars();
          if (bars) gsap.to(bars, { opacity: 1, duration: 0.3, overwrite: true });
          fillBar(0);
          // Perpindahan pertama dibuat lebih cepat supaya hover terasa responsif
          timer = gsap.delayedCall(interval * 0.6, () => showFrame(1));
        });

        const stop = contextSafe(() => {
          if (timer) timer.kill();
          timer = null;
          index = 0;
          wipeOut(0.6);
          resetBars();
          if (bars) gsap.to(bars, { opacity: 0, duration: 0.3, overwrite: true });
        });

        root.addEventListener("pointerenter", start);
        root.addEventListener("pointerleave", stop);
        root.addEventListener("focusin", start);
        root.addEventListener("focusout", stop);

        return () => {
          if (timer) timer.kill();
          root.removeEventListener("pointerenter", start);
          root.removeEventListener("pointerleave", stop);
          root.removeEventListener("focusin", start);
          root.removeEventListener("focusout", stop);
        };
      });

      return () => mm.revert();
    },
    { scope },
  );
}
