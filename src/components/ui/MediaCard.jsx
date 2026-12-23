import { useEffect, useRef } from "react";

const VIDEO_PATTERN = /\.(mp4|webm|ogg|mov)(\?.*)?$/i;

function isVideo(item) {
  return item.type === "video" || VIDEO_PATTERN.test(item.src);
}

// Kartu polaroid untuk gambar atau video. .photo-tilt dipakai Hero untuk memiringkan kartu secara acak
function MediaCard({ item, className = "" }) {
  const videoRef = useRef(null);
  const video = isVideo(item);

  // Hormati prefers-reduced-motion: video dijeda dan hanya menampilkan poster
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (mq.matches) el.pause();
      else el.play().catch(() => {});
    };

    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [item.src]);

  return (
    <div className={`photo-tilt relative rounded-[3px] bg-white p-1.5 pb-5 shadow-[0_10px_28px_rgba(0,0,0,0.35)] md:p-2 md:pb-7 ${className}`}>
      <div className={`relative overflow-hidden bg-background/20 ${video ? "aspect-9/16" : "aspect-4/5"}`}>
        {video ? (
          <video ref={videoRef} src={item.src} poster={item.poster} aria-label={item.alt || undefined} aria-hidden={item.alt ? undefined : "true"} autoPlay muted loop playsInline preload="metadata" className="h-full w-full object-cover" />
        ) : (
          <img
            src={item.src}
            srcSet={item.srcSet}
            sizes="(min-width: 768px) calc(clamp(5rem, 9vw, 11rem) - 16px), calc(25vw - 12px)"
            alt={item.alt ?? ""}
            width={320}
            height={400}
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>
    </div>
  );
}

export default MediaCard;
