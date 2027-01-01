import { ROUTES } from "../../../config/routes.config";
import { env } from "../../../config/env";
import React, { useEffect, useState } from "react";
import { HeroCinematicSection } from "../components/HeroCinematicSection";
import { MovieSlider } from "../components/MovieSlider";
import { HistoryWatchHomeSection } from "../components/HistoryWatchHomeSection";
import { movieService } from "../../movies/services/movieService";
import { FeaturedMovies } from "../../movies/types/movie.types";
import { Crown, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/Button";
import { historyService } from "../../history/services/historyService";
import type { WatchHistoryDto } from "../../history/types/history.types";
import { subscribeAuthChanged } from "../../../utils/authEvents";
import { usePageMeta } from "../../../utils/usePageMeta";

export const HomePage: React.FC = () => {
  usePageMeta(
    `${env.appName} | Phim lẻ và phim bộ`,
    `Khám phá phim, tìm theo thể loại và tiếp tục xem trên ${env.appName}.`,
    ROUTES.ROOT,
  );
  const [featured, setFeatured] = useState<FeaturedMovies | null>(null);
  const [loading, setLoading] = useState(true);
  const [continueItems, setContinueItems] = useState<WatchHistoryDto[]>([]);
  const [continueTotalItems, setContinueTotalItems] = useState(0);
  const [topSingles, setTopSingles] = useState<FeaturedMovies["trending"]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("accessToken"),
  );
  const [featuredError, setFeaturedError] = useState(false);
  const [featuredRetry, setFeaturedRetry] = useState(0);
  useEffect(
    () =>
      subscribeAuthChanged(() =>
        setIsAuthenticated(!!localStorage.getItem("accessToken")),
      ),
    [],
  );
  useEffect(() => {
    if (!isAuthenticated) {
      setContinueItems([]);
      setContinueTotalItems(0);
      return;
    }
    let active = true;
    historyService
      .continueWatching()
      .then((result) => {
        if (active) {
          setContinueItems((result.items ?? []).slice(0, 10));
          setContinueTotalItems(result.totalItems ?? 0);
        }
      })
      .catch(() => {
        if (active) {
          setContinueItems([]);
          setContinueTotalItems(0);
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const fetchFeatured = async () => {
      try {
        const data = await movieService.getFeaturedMovies({ signal: controller.signal });
        if (active) {
          setFeatured(data);
          setFeaturedError(false);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to load featured movies for home:", err);
        if (active) {
          setFeatured({ hero: [], trending: [], topRated: [] });
          setFeaturedError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchFeatured();
    return () => {
      active = false;
      controller.abort();
    };
  }, [featuredRetry]);

  useEffect(() => {
    let active = true;
    movieService
      .getFeaturedMovies({ hero: 1, trending: 10, topRated: 1, type: "SINGLE" })
      .then((result) => {
        if (active) setTopSingles(result.trending.slice(0, 10));
      })
      .catch(() => {
        if (active) setTopSingles([]);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="w-full h-[80vh] flex flex-col items-center justify-center gap-4 bg-[#F4F7FB] dark:bg-[#070913]">
        <div className="w-12 h-12 border-3 border-[#00A6FF] dark:border-[#00F0FF] border-t-transparent rounded-full animate-spin shadow-md dark:shadow-[0_0_15px_#00F0FF]" />
        <span className="text-xs uppercase font-mono tracking-widest text-[#00A6FF] dark:text-[#00F0FF] animate-pulse">
          Đang tải phim…
        </span>
      </div>
    );
  }

  const hero = featured?.hero ?? [];
  const trending = featured?.trending ?? [];
  const topRated = featured?.topRated ?? [];

  return (
    <div className="space-y-8 bg-[#F4F7FB] dark:bg-[#070913] text-slate-900 dark:text-white transition-colors duration-300">
      <HeroCinematicSection movies={hero} />
      {featuredError && (
        <div
          role="alert"
          className="site-container space-y-3 text-center text-sm text-rose-600 dark:text-rose-300"
        >
          <p>Không tải được phim nổi bật.</p>
          <Button
            variant="outline"
            onClick={() => {
              setLoading(true);
              setFeaturedRetry((value) => value + 1);
            }}
          >
            Thử lại
          </Button>
        </div>
      )}

      <div className="site-container">
        <HistoryWatchHomeSection
          items={continueItems}
          totalItems={continueTotalItems}
        />

        {hero.length > 0 && (
          <MovieSlider
            title="PHIM MỚI CẬP NHẬT"
            subtitle={`Những tác phẩm vừa lên sóng mới nhất tại ${env.appName}`}
            movies={hero}
            badgeColor="cyan"
          />
        )}

        {trending.length > 0 && (
          <MovieSlider
            title="PHIM THỊNH HÀNH"
            subtitle="Top tác phẩm được đánh giá cao và có lượt xem nhiều nhất"
            movies={trending}
            badgeColor="magenta"
          />
        )}

        <div className="my-8">
          <div className="relative rounded-3xl p-6 sm:p-10 overflow-hidden bg-linear-to-r from-purple-100/80 via-white to-blue-50/80 dark:from-[#140b2b] dark:via-[#0d1224] dark:to-[#071d2b] border border-purple-200 dark:border-[#9D00FF]/40 shadow-xl dark:shadow-[0_0_35px_rgba(157,0,255,0.25)] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#00F0FF]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#9D00FF]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-2 max-w-xl text-center md:text-left z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-[#FFEE00]/15 border border-amber-300 dark:border-[#FFEE00]/40 text-amber-600 dark:text-[#FFEE00] text-xs font-bold uppercase tracking-wider">
                <Crown size={14} /> Đặc Quyền Thành Viên VIP
              </div>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Khám phá các gói xem phim trên {env.appName}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
                Xem giá, thời hạn và chất lượng phát của từng gói trước khi đăng
                ký qua PayOS.
              </p>
            </div>

            <div className="z-10 shrink-0">
              <Link to={ROUTES.VIP}>
                <Button
                  size="lg"
                  variant="glow"
                  rightIcon={<ArrowRight size={18} />}
                >
                  NÂNG CẤP VIP NGAY
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {topRated.length > 0 && (
          <MovieSlider
            title="ĐÁNH GIÁ CAO NHẤT"
            subtitle="Những bộ phim nhận điểm số cao nhất từ cộng đồng người xem"
            movies={topRated}
            badgeColor="yellow"
          />
        )}
        {topSingles.length > 0 && (
          <MovieSlider
            title="TOP 10 PHIM LẺ NỔI BẬT"
            subtitle={`Những phim lẻ đang được nhiều người xem nhất trên ${env.appName}`}
            movies={topSingles}
            badgeColor="yellow"
            variant="ranked"
          />
        )}
      </div>
    </div>
  );
};
