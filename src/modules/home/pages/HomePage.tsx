import { ROUTES, routeTo } from '../../../config/routes.config';
import { env } from '../../../config/env';
import React, { useEffect, useState } from 'react';
import { HeroCinematicOpening } from '../components/HeroCinematicOpening';
import { MovieSlider } from '../components/MovieSlider';
import { movieService } from '../../movies/services/movieService';
import { FeaturedMovies } from '../../movies/types/movie.types';
import { Crown, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { historyService } from '../../history/services/historyService';
import type { WatchHistoryDto } from '../../history/types/history.types';
import { subscribeAuthChanged } from '../../../utils/authEvents';
import { usePageMeta } from '../../../utils/usePageMeta';

export const HomePage: React.FC = () => {
  usePageMeta(`${env.appName} | Phim lẻ và phim bộ`, `Khám phá phim, tìm theo thể loại và tiếp tục xem trên ${env.appName}.`, ROUTES.ROOT);
  const [featured, setFeatured] = useState<FeaturedMovies | null>(null);
  const [loading, setLoading] = useState(true);
  const [continueItems, setContinueItems] = useState<WatchHistoryDto[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('accessToken'));
  const [featuredError, setFeaturedError] = useState(false);
  const [featuredRetry, setFeaturedRetry] = useState(0);
  useEffect(() => subscribeAuthChanged(() => setIsAuthenticated(!!localStorage.getItem('accessToken'))), []);
  useEffect(() => {
    if (!isAuthenticated) { setContinueItems([]); return; }
    let active = true;
    historyService.continueWatching().then((result) => { if (active) setContinueItems(result.items ?? []); }).catch(() => { if (active) setContinueItems([]); });
    return () => { active = false; };
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;
    const fetchFeatured = async () => {
      try {
        const data = await movieService.getFeaturedMovies();
        if (active) { setFeatured(data); setFeaturedError(false); }
      } catch (err) {
        console.error('Failed to load featured movies for home:', err);
        if (active) { setFeatured({ hero: [], trending: [], topRated: [] }); setFeaturedError(true); }
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchFeatured();
    return () => { active = false; };
  }, [featuredRetry]);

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
      {/* 1. Hero Banner: 10 phim mới nhất */}
      <HeroCinematicOpening movies={hero} />
      {featuredError && <div role="alert" className="mx-auto max-w-7xl space-y-3 px-4 text-center text-sm text-rose-600 dark:text-rose-300"><p>Không tải được phim nổi bật.</p><Button variant="outline" onClick={() => { setLoading(true); setFeaturedRetry((value) => value + 1); }}>Thử lại</Button></div>}

      <div className="max-w-7xl mx-auto">
        {continueItems.length > 0 && <section aria-labelledby="continue-watching-title" className="px-4 sm:px-6 lg:px-8 py-4"><h2 id="continue-watching-title" className="text-xl font-bold mb-3">Xem tiếp</h2><div className="flex gap-3 overflow-x-auto pb-2">{continueItems.map((item) => <Link key={item.id} to={routeTo.watch(item.movieSlug)} className="min-w-52 max-w-64 flex-1 rounded-xl overflow-hidden border border-slate-200 dark:border-[#162038] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"><img src={item.backdropUrl || item.posterUrl} alt="" loading="lazy" className="aspect-video w-full object-cover"/><span className="block p-3 text-sm font-semibold truncate">{item.movieTitle}</span></Link>)}</div></section>}
        {/* 2. Phim mới cập nhật (cùng nguồn hero) */}
        {hero.length > 0 && (
          <MovieSlider
            title="PHIM MỚI CẬP NHẬT"
            subtitle={`Những tác phẩm vừa lên sóng mới nhất tại ${env.appName}`}
            movies={hero}
            badgeColor="cyan"
          />
        )}

        {/* 3. Phim thịnh hành: rating * ln(viewCount + 1) */}
        {trending.length > 0 && (
          <MovieSlider
            title="PHIM THỊNH HÀNH"
            subtitle="Top tác phẩm được đánh giá cao và có lượt xem nhiều nhất"
            movies={trending}
            badgeColor="magenta"
          />
        )}

        {/* 4. Banner Quảng Bá Gói VIP VietQR PayOS Cyberpunk */}
        <div className="px-4 sm:px-6 lg:px-8 my-8">
          <div className="relative rounded-3xl p-6 sm:p-10 overflow-hidden bg-linear-to-r from-purple-100/80 via-white to-blue-50/80 dark:from-[#140b2b] dark:via-[#0d1224] dark:to-[#071d2b] border border-purple-200 dark:border-[#9D00FF]/40 shadow-xl dark:shadow-[0_0_35px_rgba(157,0,255,0.25)] flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Background glowing effects */}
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
                Xem giá, thời hạn và chất lượng phát của từng gói trước khi đăng ký qua PayOS.
              </p>
            </div>

            <div className="z-10 shrink-0">
              <Link to={ROUTES.VIP}>
                <Button size="lg" variant="glow" rightIcon={<ArrowRight size={18} />}>
                  NÂNG CẤP VIP NGAY
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 5. Phim đánh giá cao nhất */}
        {topRated.length > 0 && (
          <MovieSlider
            title="ĐÁNH GIÁ CAO NHẤT"
            subtitle="Những bộ phim nhận điểm số cao nhất từ cộng đồng người xem"
            movies={topRated}
            badgeColor="yellow"
          />
        )}
      </div>
    </div>
  );
};
