import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Crown, Film, Heart, Play, Share2, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { routeTo } from "../../../config/routes.config";
import type { Movie } from "../../movies/types/movie.types";
import { favoriteService } from "../../favorites/services/favoriteService";
import {
  invalidateFavoriteSlugs,
  loadFavoriteSlugs,
} from "../../favorites/services/favoriteCache";
import { useAuthModal } from "../../auth/context/AuthModalContext";

interface Props {
  movie: Movie;
  anchorRect: DOMRect;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function MovieHoverPreview({
  movie,
  anchorRect,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: Props) {
  const navigate = useNavigate();
  const { openLogin } = useAuthModal();
  const [isFavorite, setIsFavorite] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    if (localStorage.getItem("accessToken"))
      void loadFavoriteSlugs().then((slugs) => {
        if (active) setIsFavorite(slugs.has(movie.slug));
      });
    return () => {
      active = false;
    };
  }, [movie.slug]);
  const width = Math.min(
    480,
    Math.max(320, anchorRect.width * 1.3),
    window.innerWidth - 32,
  );
  const left = Math.max(
    16,
    Math.min(
      anchorRect.left + anchorRect.width / 2 - width / 2,
      window.innerWidth - width - 16,
    ),
  );
  const maxHeight = Math.max(0, window.innerHeight - 32);
  useLayoutEffect(() => {
    const height = previewRef.current?.offsetHeight ?? 0;
    const cardCenter = anchorRect.top + anchorRect.height / 2;
    setTop(cardCenter - height / 2);
  }, [anchorRect, movie.id, shareMessage]);
  const toggleFavorite = async () => {
    if (!localStorage.getItem("accessToken")) {
      openLogin();
      onClose();
      return;
    }
    try {
      if (isFavorite) await favoriteService.remove(movie.slug);
      else await favoriteService.add(movie.slug);
      setIsFavorite(!isFavorite);
      invalidateFavoriteSlugs();
      window.dispatchEvent(new Event("favorites-changed"));
    } catch {
      /* keep previous state when API fails */
    }
  };
  const share = async () => {
    const url = new URL(routeTo.movie(movie.slug), window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: movie.title, url });
      } catch {
        /* dismissed */
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setShareMessage("Đã sao chép liên kết phim.");
    }
  };

  return createPortal(
    <div
      ref={previewRef}
      data-movie-preview
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
      className={`${top === null ? "invisible" : "movie-preview-tv-open"} fixed z-30 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-[#253351] dark:bg-[#0d1224] dark:text-white`}
      style={{ left, top: top ?? 0, width, maxHeight }}
    >
      <div className="relative aspect-video bg-slate-200 dark:bg-slate-900">
        <Film
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400"
        />
        {(movie.backdropUrl || movie.posterUrl) && (
          <img
            src={movie.backdropUrl || movie.posterUrl}
            alt=""
            className="relative h-full w-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(routeTo.watch(movie.slug));
            }}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#00A6FF] font-bold text-white hover:bg-sky-600 dark:bg-[#00F0FF] dark:text-[#070913]"
          >
            <Play size={19} fill="currentColor" />
            Xem ngay
          </button>
          <button
            type="button"
            onClick={() => void toggleFavorite()}
            aria-label={
              isFavorite
                ? "Xóa khỏi danh sách xem sau"
                : "Lưu vào danh sách xem sau"
            }
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-300 hover:border-[#E100FF] dark:border-[#33415e]"
          >
            <Heart size={19} fill={isFavorite ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={() => void share()}
            aria-label="Chia sẻ phim"
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-300 hover:border-[#00A6FF] dark:border-[#33415e]"
          >
            <Share2 size={19} />
          </button>
        </div>
        <Link
          to={routeTo.movie(movie.slug)}
          onClick={onClose}
          className="block cursor-pointer text-lg font-bold"
        >
          {movie.title}
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          {movie.rating > 0 && (
            <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-[#FFEE00]">
              <Star size={14} fill="currentColor" />
              {movie.rating.toFixed(1)}
              {movie.ratingCount ? ` (${movie.ratingCount})` : ""}
            </span>
          )}
          {movie.isVip && (
            <span
              aria-label="Phim dành cho thành viên"
              className="inline-flex items-center rounded-full bg-amber-400 px-2 py-1 text-slate-950"
            >
              <Crown size={16} aria-hidden="true" />
            </span>
          )}
          {movie.quality && (
            <span>
              {movie.quality === "FOUR_K"
                ? "4K"
                : movie.quality === "FULL_HD"
                  ? "FHD"
                  : "HD"}
            </span>
          )}
          {movie.audioTracks.length > 0 && (
            <span>
              {movie.audioTracks
                .map(
                  (track) =>
                    ({
                      VIETSUB: "Vietsub",
                      DUBBED: "Lồng tiếng",
                      VOICEOVER: "Thuyết minh",
                      MULTI_AUDIO: "Đa âm thanh",
                    })[
                      track as
                        | "VIETSUB"
                        | "DUBBED"
                        | "VOICEOVER"
                        | "MULTI_AUDIO"
                    ] ?? track,
                )
                .join(", ")}
            </span>
          )}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {[
            movie.releaseYear || null,
            movie.ageRating,
            movie.totalEpisodes ? `${movie.totalEpisodes} tập` : null,
            movie.country,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {movie.description && (
          <p className="max-h-24 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-sm leading-6 text-slate-700 dark:text-slate-200">
            {movie.description}
          </p>
        )}
        {shareMessage && (
          <p role="status" className="text-xs text-sky-700 dark:text-cyan-300">
            {shareMessage}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
