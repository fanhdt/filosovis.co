import { ArrowUpRight, Sparkles } from "lucide-react";
import { Link } from "react-router";
import { FaWhatsapp } from "react-icons/fa6";
import { WHITE_GRADIENT } from "../../lib/gradients";

const WHATSAPP_NUMBER = "6289519870168";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo Filosovis, saya ingin konsultasi.")}`;

function AICampaignCTA() {
  return (
    <section className={`${WHITE_GRADIENT} px-6 py-12 md:px-10 md:py-16`} aria-label="Mulai konsultasi atau rancang campaign">
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-52 flex-col justify-between rounded-3xl border border-white/80 bg-white/70 p-6 shadow-[0_12px_40px_rgba(1,116,255,0.10)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(1,116,255,0.18)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none md:p-8"
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#00d756]/10 text-[#00a944]">
            <FaWhatsapp aria-hidden="true" className="size-7" />
          </span>
          <span className="mt-7 block">
            <span className="block font-display text-2xl text-secondary md:text-3xl">Ngobrol langsung</span>
            <span className="mt-2 block max-w-md text-sm leading-relaxed text-secondary/70 md:text-base">
              Ceritakan kebutuhan brand Anda langsung kepada tim Filosovis.
            </span>
          </span>
          <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">
            Hubungi via WhatsApp <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </a>

        <Link
          to="/ai-campaign-builder"
          className="group relative flex min-h-52 flex-col justify-between overflow-hidden rounded-3xl border border-white/50 bg-primary p-6 text-white shadow-[0_12px_40px_rgba(1,116,255,0.20)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(1,116,255,0.30)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none md:p-8"
        >
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 size-64 rounded-full bg-cyan-300/30 blur-3xl" />
          <span className="relative flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <Sparkles aria-hidden="true" className="size-6" />
          </span>
          <span className="relative mt-7 block">
            <span className="block font-display text-2xl md:text-3xl">Rancang campaign dengan AI</span>
            <span className="mt-2 block max-w-md text-sm leading-relaxed text-white/80 md:text-base">
              Isi profil bisnis singkat untuk mendapatkan draft strategi yang lebih terarah.
            </span>
          </span>
          <span className="relative mt-6 inline-flex items-center gap-2 font-semibold">
            Coba AI Campaign Builder <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </Link>
      </div>
    </section>
  );
}

export default AICampaignCTA;
