import { ROUTES } from "../../../config/routes.config";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, Trash2, Sparkles, Film } from "lucide-react";
import { favoriteService } from "../services/favoriteService";
import { movieService } from "../../movies/services/movieService";
import { Movie } from "../../movies/types/movie.types";
import { MovieCard } from "../../movies/components/MovieCard";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Button } from "../../../components/ui/Button";
import { showToast, showConfirmDialog } from "../../../utils/alert";
import { ApiError } from "../../../api/fetchClient";
import { useAuthModal } from "../../auth/context/AuthModalContext";
import { subscribeAuthChanged } from "../../../utils/authEvents";
import { invalidateFavoriteSlugs } from "../services/favoriteCache";

export const FavoritesPage: React.FC = () => {
  const [favoriteMovies, setFavoriteMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("accessToken"),
  );
  const { openLogin } = useAuthModal();
  useEffect(
    () =>
      subscribeAuthChanged(() =>
        setIsAuthenticated(!!localStorage.getItem("accessToken")),
      ),
    [],
  );

  const loadFavorites = async () => {
    if (!isAuthenticated) {
      setFavoriteMovies([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const first = await favoriteService.list();
      const favorites = [...first.items];
      for (let page = 2; page <= (first.totalPages ?? 1); page += 1)
        favorites.push(...(await favoriteService.list(page)).items);
      const movies = await Promise.all(
        favorites.map(async (favorite) => {
          const detail = await movieService.getMovieBySlug(favorite.movieSlug);
          return detail;
        }),
      );
      setFavoriteMovies(
        movies.filter((movie): movie is Movie => movie !== null),
      );
      setLoadError(false);
    } catch (error) {
      setFavoriteMovies([]);
      setLoadError(error instanceof ApiError);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadFavorites();
  }, [isAuthenticated]);

  const handleClearAll = async () => {
    if (favoriteMovies.length === 0) return;

    const res = await showConfirmDialog({
      title: "Xóa Toàn Bộ Danh Sách Xem Sau?",
      text: "Toàn bộ danh sách phim bạn đã lưu sẽ bị gỡ bỏ khỏi bộ sưu tập. Hành động này không thể hoàn tác.",
      confirmText: "Xóa Hết",
      cancelText: "Giữ Lại",
      icon: "warning",
    });

    if (res.isConfirmed) {
      try {
        await Promise.all(
          favoriteMovies.map((movie) => favoriteService.remove(movie.slug)),
        );
        setFavoriteMovies([]);
        invalidateFavoriteSlugs();
      } catch {
        showToast.error(
          "\u004b\u0068\u00f4\u006e\u0067 \u0074\u0068\u1ec3 x\u00f3a to\u00e0n b\u1ed9 danh s\u00e1ch. Vui l\u00f2ng th\u1eed l\u1ea1i.",
        );
        return;
      }
      showToast.success("Đã xóa toàn bộ danh sách xem sau!");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Thanh Điều Hướng & Tiêu Đề */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 dark:border-[#162038] pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
              <Heart size={20} className="fill-rose-500" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                Danh sách xem sau
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Tổng cộng {favoriteMovies.length} bộ phim được lưu trong danh
                sách cá nhân
              </p>
            </div>
          </div>
        </div>

        {/* Nút Thao Tác Nhanh */}
        {favoriteMovies.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleClearAll}
              className="min-h-[40px] px-4 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Trash2 size={14} />
              <span>Xóa Tất Cả</span>
            </Button>
            <Link to={ROUTES.MOVIES}>
              <Button
                variant="primary"
                className="min-h-[40px] px-4 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer"
              >
                <span>Khám Phá Phim Mới</span>
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Nội Dung: Danh Sách Hoặc Empty State */}
      {!isAuthenticated ? (
        <div className="rounded-2xl border border-slate-200 dark:border-[#162038] p-8 text-center space-y-3">
          <p className="text-slate-600 dark:text-slate-300">
            Đăng nhập để xem danh sách xem sau.
          </p>
          <Button variant="primary" onClick={openLogin}>
            Đăng nhập
          </Button>
        </div>
      ) : (
        <>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-2/3 rounded-2xl bg-slate-200 dark:bg-slate-800/60 animate-pulse border border-slate-300 dark:border-slate-700/40"
                />
              ))}
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-300 dark:border-rose-500/40 p-8 text-center space-y-3"
            >
              <p className="text-rose-700 dark:text-rose-300">
                \u004b\u0068\u00f4\u006e\u0067 \u0074\u1ea3\u0069
                \u0111\u01b0\u1ee3\u0063 danh s\u00e1ch y\u00eau th\u00edch.
              </p>
              <Button variant="outline" onClick={() => void loadFavorites()}>
                \u0054\u0068\u1eed l\u1ea1i
              </Button>
            </div>
          ) : favoriteMovies.length === 0 ? (
            <EmptyState
              icon={
                <Heart
                  size={38}
                  className="text-rose-500 fill-rose-500/20 animate-pulse"
                />
              }
              title="Danh sách xem sau đang trống"
              description="Kho phim điện ảnh bom tấn và anime đang chờ bạn khám phá. Hãy chọn “Xem sau” trên phim để lưu vào danh sách này."
              actionLabel="Khám Phá Phim Ngay"
              linkTo={ROUTES.MOVIES}
              secondaryLabel="Về Trang Chủ"
              secondaryLinkTo={ROUTES.ROOT}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {favoriteMovies.map((movie) => (
                <div key={movie.id} className="relative group">
                  <MovieCard movie={movie} initiallyFavorited />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
