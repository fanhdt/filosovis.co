import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// Penanda: elemen kartu yang dimiringkan diberi atribut data-tilt.
// scope = ref pembungkus (article). Posisi kursor dihitung dari pembungkus ini, bukan dari kartu yang
// ikut berputar, supaya area hover stabil dan tidak berkedip di tepi kartu.
// max   = sudut miring maksimum (derajat)
// depth = seberapa dalam kartu tenggelam saat disentuh (px)
export default function useCardTilt(scope, { max = 8, perspective = 900, depth = 14 } = {}) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const card = root.querySelector("[data-tilt]");
      if (!card) return;

      const mm = gsap.matchMedia();

      // Hanya untuk mouse/trackpad dan bila tidak meminta reduced motion
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        gsap.set(card, { transformPerspective: perspective, transformOrigin: "50% 50%" });

        const rotX = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
        const rotY = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
        const sink = gsap.quickTo(card, "z", { duration: 0.7, ease: "power3.out" });

        const clamp = gsap.utils.clamp(-1, 1);

        const onMove = (event) => {
          if (event.pointerType !== "mouse") return;

          const rect = root.getBoundingClientRect();
          const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1); // -1 kiri .. 1 kanan
          const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1); // -1 atas .. 1 bawah

          // Sisi yang disentuh kursor mundur, sisi seberangnya maju:
          // rotationY positif membuat tepi kanan mundur, rotationX negatif membuat tepi bawah mundur
          rotY(nx * max);
          rotX(-ny * max);
        };

        const onEnter = (event) => {
          if (event.pointerType !== "mouse") return;
          sink(-depth);
        };

        const onLeave = () => {
          rotX(0);
          rotY(0);
          sink(0);
        };

        root.addEventListener("pointerenter", onEnter);
        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", onLeave);

        return () => {
          root.removeEventListener("pointerenter", onEnter);
          root.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          gsap.set(card, { clearProps: "transform" });
        };
      });

      return () => mm.revert();
    },
    { scope },
  );
}
