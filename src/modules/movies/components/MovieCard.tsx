import { routeTo } from "../../../config/routes.config";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Play, Star, Heart, Film, Crown } from "lucide-react";
import { Movie } from "../types/movie.types";
import { Badge } from "../../../components/ui/Badge";
import { favoriteService } from "../../favorites/services/favoriteService";
import { useAuthModal } from "../../auth/context/AuthModalContext";
import {
  loadFavoriteSlugs,
  invalidateFavoriteSlugs,
} from "../../favorites/services/favoriteCache";
import { subscribeAuthChanged } from "../../../utils/authEvents";
import { isNewMovie } from "../../../utils/moviePresentation";

export interface MovieCardProps {
  movie: Movie;
  className?: string;
  initiallyFavorited?: boolean;
  variant?: "default" | "home";
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  className = "",
  initiallyFavorited = false,
  variant = "default",
}) => {
  const navigate = useNavigate();
  const { openLogin } = useAuthModal();
  const [isFavorited, setIsFavorited] = useState<boolean>(initiallyFavorited);
  const [showToast, setShowToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!localStorage.getItem("accessToken")) {
        setIsFavorited(false);
        return;
      }
      void loadFavoriteSlugs()
        .then((slugs) => {
          if (active) setIsFavorited(slugs.has(movie.slug));
        })
        .catch(() => undefined);
    };
    refresh();
    const unsubscribe = subscribeAuthChanged(refresh);
    window.addEventListener("favorites-changed", refresh);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("favorites-changed", refresh);
    };
  }, [movie.slug]);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!localStorage.getItem("accessToken")) {
      openLogin();
      return;
    }
    const previous = isFavorited;
    setIsFavorited(!previous);
    try {
      if (previous) await favoriteService.remove(movie.slug);
      else await favoriteService.add(movie.slug);
      setShowToast(
        previous
          ? "Đã xóa phim khỏi danh sách xem sau."
          : "Đã thêm phim vào danh sách xem sau.",
      );
      window.setTimeout(() => setShowToast(null), 2200);
      invalidateFavoriteSlugs();
    } catch {
      setIsFavorited(previous);
      setShowToast("Chưa thể cập nhật. Vui lòng thử lại.");
      window.setTimeout(() => setShowToast(null), 2200);
    }
  };

  const handleQuickPlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(routeTo.watch(movie.slug));
  };

  // Chuẩn hóa tên chất lượng hiển thị
  const qualityLabel =
    movie.quality === "FOUR_K"
      ? "4K Ultra"
      : movie.quality === "FULL_HD"
        ? "FHD"
        : "HD";

  return (
    <Link
      to={routeTo.movie(movie.slug)}
      className={`group flex flex-col relative select-none cursor-pointer ${variant === "home" ? "" : "rounded-2xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] hover:border-[#00A6FF]/60 dark:hover:border-[#00F0FF]/60 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-sm hover:shadow-xl"} ${className}`}
    >
      {/* Toast thông báo nhanh khi bấm yêu thích */}
      {showToast && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 bg-[#070913]/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-full border border-[#00F0FF]/40 shadow-[0_0_15px_rgba(0,240,255,0.4)] backdrop-blur-md whitespace-nowrap animate-in fade-in zoom-in-95 pointer-events-none">
          {showToast}
        </div>
      )}

      {/* Khung Poster tỷ lệ 2:3 */}
      <div data-movie-poster className={`relative aspect-2/3 w-full overflow-hidden bg-slate-900 ${variant === "home" ? "rounded-xl" : ""}`}>
        {isNewMovie(movie.createdAt) && <span className="movie-new-ribbon">MỚI</span>}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 grid place-items-center bg-linear-to-br from-slate-800 to-slate-950 text-slate-300"
        >
          <Film size={32} />
        </div>
        <img
          src={movie.posterUrl || movie.backdropUrl}
          alt={movie.title}
          className="relative z-1 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />

        {/* Lớp phủ Gradient điện ảnh */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40 group-hover:from-black/90 group-hover:via-black/40 transition-colors" />

        {/* Badges góc trên bên trái: 4K/FHD + VIP Exclusive */}
        {variant !== "home" && <div className={`absolute left-2.5 flex flex-col gap-1 z-10 ${isNewMovie(movie.createdAt) ? "top-10" : "top-2.5"}`}>
          <Badge variant="quality" className="backdrop-blur-xs font-black">
            {qualityLabel}
          </Badge>
        </div>}

        {/* Cụm góc trên bên phải: Rating sao + Nút Yêu thích (Heart) */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-20">
          {movie.isVip && <span aria-label="Phim dành cho thành viên" className="inline-flex items-center rounded-full bg-amber-400 px-2 py-1 text-slate-950"><Crown size={16} aria-hidden="true" /></span>}
          {movie.rating > 0 && <div className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/15 text-[10px] text-[#FFEE00] font-black flex items-center gap-1 shadow-xs">
            <Star size={11} className="fill-[#FFEE00]" /> {movie.rating}
          </div>}

          {variant !== "home" && <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={
              isFavorited
                ? "Xóa khỏi danh sách xem sau"
                : "Lưu vào danh sách xem sau"
            }
            className={`w-7 h-7 rounded-lg flex items-center justify-center backdrop-blur-md transition-all active:scale-90 cursor-pointer ${
              isFavorited
                ? "bg-rose-500/25 text-rose-500 border border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.4)] opacity-100"
                : "bg-black/50 text-white/80 hover:text-rose-400 border border-white/15 hover:border-rose-400/50 opacity-0 group-hover:opacity-100"
            }`}
          >
            <Heart
              size={14}
              className={`transition-colors ${isFavorited ? "fill-rose-500 text-rose-500" : ""}`}
            />
          </button>}
        </div>

        {variant !== "home" && <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none">
          <button
            type="button"
            onClick={handleQuickPlay}
            aria-label="Xem phim ngay"
            className="w-13 h-13 rounded-full bg-[#00A6FF] dark:bg-[#00F0FF] text-white dark:text-[#070913] flex items-center justify-center shadow-[0_0_22px_#00F0FF] scale-90 group-hover:scale-100 hover:scale-110 active:scale-95 transition-all cursor-pointer pointer-events-auto"
          >
            <Play size={22} className="fill-current ml-1" />
          </button>
        </div>}

        {/* Nhãn loại phim ở mép đáy poster */}
        {variant !== "home" && <div className="absolute bottom-2 left-2.5 z-10">
          <span className="text-[10px] font-semibold text-slate-300/90 bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded border border-white/10">
            {movie.movieType === "SINGLE"
              ? "Phim Lẻ"
              : movie.totalEpisodes
                ? `${movie.totalEpisodes} Tập`
                : "Phim Bộ"}
          </span>
        </div>}
      </div>

      {/* Thông tin phim bên dưới poster */}
      <div className="px-[clamp(.25rem,.5vw,.5rem)] py-[clamp(.5rem,.8vw,.75rem)] flex flex-col justify-between flex-1 gap-1.5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
          {movie.title}
        </h3>

        {variant !== "home" && <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-medium">{movie.releaseYear}</span>
          <span className="text-slate-600 dark:text-slate-500">•</span>
          <span className="truncate max-w-[120px] sm:max-w-[140px] text-slate-400">
            {movie.genres.slice(0, 2).join(", ")}
          </span>
        </div>}
      </div>
    </Link>
  );
};
