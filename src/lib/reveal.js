// Menjalankan timeline tepat saat elemen benar-benar terlihat di layar.
// Memakai posisi nyata (bukan hitungan ScrollTrigger), jadi aman dari perubahan tinggi halaman.
export function revealOnView(el, tl, { margin = "0px 0px -10% 0px" } = {}) {
  if (!el) return () => {};

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tl.play();
          io.disconnect();
        } else if (entry.boundingClientRect.top < 0) {
          tl.progress(1);
          io.disconnect();
        }
      });
    },
    { rootMargin: margin },
  );

  io.observe(el);
  return () => io.disconnect();
}
