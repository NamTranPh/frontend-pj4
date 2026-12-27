import { Play } from "lucide-react";

export function getYoutubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    let id: string | null = null;
    if (host === "youtu.be")
      id = url.pathname.split("/").filter(Boolean)[0] ?? null;
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const parts = url.pathname.split("/").filter(Boolean);
      if (url.pathname === "/watch") id = url.searchParams.get("v");
      else if (["embed", "shorts", "live"].includes(parts[0] ?? ""))
        id = parts[1] ?? null;
    }
    return id
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`
      : null;
  } catch {
    return null;
  }
}

export function isDirectVideoTrailer(value: string): boolean {
  try {
    return /\.(mp4|webm|m3u8|mov)$/i.test(
      new URL(value, window.location.origin).pathname,
    );
  } catch {
    return false;
  }
}

interface MovieTrailerProps {
  title: string;
  poster?: string;
  onPlay: () => void;
}

export function MovieTrailer({ title, poster, onPlay }: MovieTrailerProps) {
  return (
    <section aria-labelledby="movie-trailer-heading" className="space-y-3">
      <h2
        id="movie-trailer-heading"
        className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl"
      >
        Trailer
      </h2>
      <button
        type="button"
        onClick={onPlay}
        className="group relative block aspect-video w-[min(82vw,320px)] max-w-full overflow-hidden rounded-2xl border border-white/90 bg-slate-900 text-left shadow-[0_0_0_1px_rgba(255,255,255,0.9),0_0_16px_rgba(255,255,255,0.7),0_8px_24px_rgba(15,23,42,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(255,255,255,1),0_0_25px_rgba(255,255,255,0.95),0_12px_28px_rgba(15,23,42,0.16)] dark:border-white/20 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_0_18px_rgba(255,255,255,0.2)] dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.45),0_0_28px_rgba(255,255,255,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
        aria-label={`Phát trailer ${title}`}
      >
        {poster && (
          <img
            src={poster}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/10" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-12 place-items-center rounded-full bg-cyan-400/55 text-white/70 shadow-lg transition-transform group-hover:scale-110">
            <Play
              size={22}
              fill="currentColor"
              className="ml-0.5"
              aria-hidden="true"
            />
          </span>
        </span>
      </button>
    </section>
  );
}
