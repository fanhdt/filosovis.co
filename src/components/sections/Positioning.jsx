const points = [
  {
    title: "Teman Konsultasi",
    description: "Kami mendengarkan dulu, baru mencari solusi. Komunikasinya santai dan menyesuaikan siapa kamu.",
  },
  {
    title: "Membawa Visi",
    description: "Ide kamu kami bantu terjemahkan jadi karya yang punya arah, bukan sekadar tampil bagus.",
  },
  {
    title: "Budget Relatif",
    description: "Biaya proyek menyesuaikan kebutuhan. Mulai dari yang kecil pun bisa kita obrolkan.",
  },
];

function Positioning() {
  return (
    <section className="bg-foreground px-6 py-24 text-background" aria-labelledby="positioning-title">
      <h2 id="positioning-title" className="max-w-5xl font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
        Kerja bareng kami rasanya begini.
      </h2>

      <ul className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
        {points.map((point, index) => (
          <li key={point.title} className="border-t border-background/40 pt-6">
            <span className="text-sm opacity-60">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="mt-4 font-display text-3xl md:text-4xl">{point.title}</h3>
            <p className="mt-4 max-w-sm opacity-80">{point.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Positioning;
