import { routeTo } from "../../../config/routes.config";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Star,
  ChevronLeft,
  ChevronRight,
  Info,
  Volume2,
  VolumeX,
  Pause,
  Crown,
  Dot,
  Ellipsis,
  ArrowBigDown,
  ArrowBigUp,
  ChevronDown,
} from "lucide-react";
import { Movie } from "../../movies/types/movie.types";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { formatDurationMinutes } from "../../../utils/duration";

interface HeroCinematicSectionProps {
  movies: Movie[];
}

function isNativeTrailer(url: string | undefined): boolean {
  if (!url) return false;
  try {
    return /\.(mp4|webm)$/i.test(new URL(url, window.location.origin).pathname);
  } catch {
    return false;
  }
}

export const HeroCinematicSection: React.FC<HeroCinematicSectionProps> = ({
  movies,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const descriptionCloseTimerRef = useRef<number | null>(null);

  // Video Ref & Swipe handling
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoPlayTimerRef = useRef<number | null>(null);

  const total = movies.length;
  const activeMovie = movies[activeIndex] || movies[0];
  const trailerVideoUrl = isNativeTrailer(activeMovie?.trailerUrl)
    ? activeMovie.trailerUrl
    : null;
  const durationLabel = formatDurationMinutes(activeMovie?.durationMinutes);

  const expandDescription = () => {
    if (descriptionCloseTimerRef.current !== null) {
      window.clearTimeout(descriptionCloseTimerRef.current);
      descriptionCloseTimerRef.current = null;
    }
    setIsDescriptionExpanded(true);
  };

  const scheduleDescriptionClose = () => {
    if (descriptionCloseTimerRef.current !== null) {
      window.clearTimeout(descriptionCloseTimerRef.current);
    }
    descriptionCloseTimerRef.current = window.setTimeout(() => {
      setIsDescriptionExpanded(false);
      descriptionCloseTimerRef.current = null;
    }, 1000);
  };

  useEffect(
    () => () => {
      if (descriptionCloseTimerRef.current !== null) {
        window.clearTimeout(descriptionCloseTimerRef.current);
      }
    },
    [],
  );

  // Đồng bộ trạng thái mute trực tiếp với thẻ video
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    setIsVideoReady(false);
    const video = videoRef.current;
    if (!video || !trailerVideoUrl) return;
    let active = true;
    void video.play().catch(() => {
      if (active) setIsVideoReady(false);
    });
    return () => {
      active = false;
      video.pause();
    };
  }, [trailerVideoUrl, activeMovie?.id]);

  const handleNext = useCallback(() => {
    if (isAnimating || total <= 1) return;
    videoRef.current?.pause();
    setIsAnimating(true);
    setIsVideoReady(false);
    setPrevIndex(activeIndex);
    setActiveIndex((prev) => (prev + 1) % total);
    setTimeout(() => {
      setIsAnimating(false);
      setPrevIndex(null);
    }, 750);
  }, [isAnimating, total, activeIndex]);

  const handlePrev = useCallback(() => {
    if (isAnimating || total <= 1) return;
    videoRef.current?.pause();
    setIsAnimating(true);
    setIsVideoReady(false);
    setPrevIndex(activeIndex);
    setActiveIndex((prev) => (prev - 1 + total) % total);
    setTimeout(() => {
      setIsAnimating(false);
      setPrevIndex(null);
    }, 750);
  }, [isAnimating, total, activeIndex]);

  const handleSelectIndex = (index: number) => {
    if (index === activeIndex || isAnimating) return;
    videoRef.current?.pause();
    setIsAnimating(true);
    setIsVideoReady(false);
    setPrevIndex(activeIndex);
    setActiveIndex(index);
    setTimeout(() => {
      setIsAnimating(false);
      setPrevIndex(null);
    }, 750);
  };

  // 1. Tự động chuyển slide mượt mà (Auto-play sau 6 giây, tạm dừng khi hover)
  useEffect(() => {
    if (isPaused || total <= 1) return;

    autoPlayTimerRef.current = window.setInterval(() => {
      handleNext();
    }, 6000);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isPaused, total, handleNext]);

  // 2. Phím tắt bàn phím mũi tên Trái / Phải
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev]);

  // 3. Kéo chuột / Vuốt cảm ứng
  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX;
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    touchEndX.current = e.clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) handleNext();
    if (diff < -50) handlePrev();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) handleNext();
    if (diff < -50) handlePrev();
  };

  if (!activeMovie || total === 0) return null;

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="hero-cinematic relative group/banner w-full overflow-hidden select-none bg-[#070913]"
    >
      {/* 1. Backdrop Background  */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Lớp nền dưới cùng */}
        {prevIndex !== null && movies[prevIndex] && (
          <img
            src={movies[prevIndex].backdropUrl || movies[prevIndex].posterUrl}
            alt="Previous movie backdrop"
            className="absolute inset-0 w-full h-full object-cover object-center scale-102"
          />
        )}

        {/* Lớp nền mở bung ra theo hiệu ứng Cinema Aperture */}
        <img
          key={activeMovie.id}
          src={activeMovie.backdropUrl || activeMovie.posterUrl}
          alt={activeMovie.title}
          className={`absolute inset-0 w-full h-full object-cover object-center ${
            prevIndex !== null ? "animate-tv-reveal" : "scale-102"
          }`}
        />

        {/* Video Trailer */}
        {trailerVideoUrl && (
          <video
            key={`trailer-${activeMovie.id}-${trailerVideoUrl}`}
            ref={videoRef}
            src={trailerVideoUrl}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            onPlaying={() => setIsVideoReady(true)}
            onPause={() => setIsVideoReady(false)}
            onWaiting={() => setIsVideoReady(false)}
            onError={() => setIsVideoReady(false)}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ${
              isVideoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Lớp phủ */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070913] via-[#070913]/65 to-transparent z-1" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070913] via-[#070913]/85 to-transparent lg:w-3/4 z-1" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-transparent via-[#070913]/30 to-[#070913] z-1" />

        {/* Ambient Glow ánh sáng phản chiếu */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00F0FF]/10 rounded-full blur-[140px] pointer-events-none z-1" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#9D00FF]/10 rounded-full blur-[140px] pointer-events-none z-1" />

        {/* Lưới Synthwave Grid mờ dưới đáy màn hình */}
        <div className="absolute bottom-0 left-0 right-0 h-44 bg-[linear-gradient(to_right,#00F0FF12_1px,transparent_1px),linear-gradient(to_bottom,#00F0FF12_1px,transparent_1px)] bg-[size:44px_44px] [transform:perspective(500px)_rotateX(60deg)] pointer-events-none opacity-40 z-1" />
      </div>

      {/* 2. Nội dung Banner */}
      <div className="site-container hero-content relative z-10 flex h-full min-w-0 flex-col justify-between py-[clamp(1.5rem,3vh,3rem)]">
        <div className="flex items-center justify-end">
          {trailerVideoUrl && isVideoReady && (
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2.5 rounded-full bg-black/50 hover:bg-[#00F0FF]/20 text-slate-300 hover:text-[#00F0FF] border border-white/10 hover:border-[#00F0FF]/40 backdrop-blur-md transition-all cursor-pointer shadow-md"
              title={isMuted ? "Bật âm thanh" : "Tắt tiếng"}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          )}
        </div>

        {/* Bố cục hai cột chỉ bật khi đủ chỗ cho nội dung và dãy poster. */}
        <div className="my-auto hidden min-w-0 grid-cols-12 items-center gap-[clamp(2rem,3vw,3rem)] xl:grid">
          {/* CỘT TRÁI (7/12): Thông tin phim sinh động */}
          <div className="col-span-7 min-w-0 max-w-2xl space-y-4">
            <h1
              key={activeMovie.id}
              className="break-words py-[0.12em] text-[clamp(2.25rem,3vw,4rem)] font-black leading-[1.18] tracking-tight uppercase text-transparent bg-clip-text bg-linear-to-r from-white via-slate-100 to-[#00F0FF] drop-shadow-[0_0_25px_rgba(0,240,255,0.35)] animate-in fade-in slide-in-from-bottom-5 duration-700"
            >
              {activeMovie.title}
            </h1>

            {/* Thông số */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-1 text-xs bg-black/50 text-slate-200 px-2.5 py-1 rounded-md border border-[#FFEE00]/30 backdrop-blur-xs shadow-xs">
                <span className="text-[#FFEE00] font-black flex items-center gap-1">
                  <Star size={13} className="fill-[#FFEE00]" />{" "}
                  {activeMovie.rating}
                </span>
                <span>({activeMovie.ratingCount})</span>
              </div>
              <Badge variant="quality" className="backdrop-blur-xs font-black">
                {activeMovie.quality === "FOUR_K" ? "4K" : activeMovie.quality}
              </Badge>
              {activeMovie.isVip && (
                <span
                  aria-label="Phim dành cho thành viên"
                  className="inline-flex items-center rounded-full bg-amber-400 px-2 py-1 text-slate-950"
                >
                  <Crown size={16} aria-hidden="true" />
                </span>
              )}
            </div>

            <div
              className="flex items-center gap-4"
              onMouseEnter={expandDescription}
              onMouseLeave={scheduleDescriptionClose}
              onFocus={expandDescription}
              onBlur={scheduleDescriptionClose}
            >
              <div className="flex gap-x-1 gap-y-1 text-sm font-semibold text-slate-300">
                <span>{activeMovie.releaseYear}</span>
                <span aria-hidden="true">
                  <Dot />
                </span>
                <span>{activeMovie.ageRating}</span>
                {durationLabel && (
                  <>
                    <span aria-hidden="true">
                      <Dot />
                    </span>
                    <span>{durationLabel}</span>
                  </>
                )}
              </div>
              {!isDescriptionExpanded && (
                <div className="rounded-full p-1 border border-slate-500 bg-slate-400/10 text-slate-200">
                  <ChevronDown size={14} />
                </div>
              )}
            </div>

            {/* Tóm tắt nội dung */}
            <p
              key={activeMovie.description}
              onMouseEnter={expandDescription}
              onMouseLeave={scheduleDescriptionClose}
              className={`overflow-hidden text-sm md:text-base text-slate-300 leading-relaxed drop-shadow-md transition-[max-height,opacity,transform,margin] duration-500 ease-out ${isDescriptionExpanded ? "mt-0 max-h-40 translate-y-0 opacity-100" : "pointer-events-none -mt-2 max-h-0 translate-y-4 opacity-0"}`}
            >
              {activeMovie.description}
            </p>

            {/* Cụm Nút CTA Xem Ngay & Chi Tiết */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to={routeTo.watch(activeMovie.slug)}>
                <Button
                  size="lg"
                  variant="glow"
                  leftIcon={<Play size={18} className="fill-current" />}
                  className="shadow-[0_0_20px_rgba(0,240,255,0.4)]"
                >
                  XEM NGAY
                </Button>
              </Link>
              <Link to={routeTo.movie(activeMovie.slug)}>
                <Button
                  size="lg"
                  variant="secondary"
                  leftIcon={<Info size={18} />}
                >
                  Chi Tiết
                </Button>
              </Link>
            </div>
          </div>

          {/* CỘT PHẢI (5/12): DÃY THẺ SPOTLIGHT 3D DECK (Chỉ giữ trên Desktop) */}
          <div className="col-span-5 min-w-0 flex items-center justify-end">
            <div className="hero-poster-deck relative shrink-0 select-none">
              {movies.map((movie, index) => {
                let diff = (index - activeIndex + total) % total;
                const isCurrent = diff === 0;
                const isNext = diff === 1;
                const isFarNext = diff === 2;
                const isPrev = diff === total - 1;

                let translateX = 0;
                let scale = 1;
                let opacity = 0;
                let zIndex = 0;
                let pointerEvents: "auto" | "none" = "none";

                if (isCurrent) {
                  translateX = 0;
                  scale = 1.04;
                  opacity = 1;
                  zIndex = 30;
                  pointerEvents = "auto";
                } else if (isNext) {
                  translateX = 0.68;
                  scale = 0.9;
                  opacity = 0.75;
                  zIndex = 20;
                  pointerEvents = "auto";
                } else if (isFarNext) {
                  translateX = 1.32;
                  scale = 0.78;
                  opacity = 0.45;
                  zIndex = 10;
                  pointerEvents = "auto";
                } else if (isPrev) {
                  translateX = -0.4;
                  scale = 0.85;
                  opacity = 0;
                  zIndex = 5;
                } else {
                  translateX = 1.8;
                  scale = 0.7;
                  opacity = 0;
                  zIndex = 0;
                }

                return (
                  <div
                    key={movie.id}
                    onClick={() => handleSelectIndex(index)}
                    style={{
                      transform: `translateX(calc(var(--hero-poster-width) * ${translateX})) scale(${scale})`,
                      zIndex,
                      opacity,
                      pointerEvents,
                      transition: "all 550ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    className={`hero-poster-card absolute top-0 left-0 rounded-2xl overflow-hidden cursor-pointer border shadow-2xl group ${
                      isCurrent
                        ? "border-[#00F0FF] shadow-[0_0_28px_rgba(0,240,255,0.5)] ring-2 ring-[#00F0FF]/50"
                        : "border-white/20 hover:border-[#00F0FF]/60 hover:opacity-90 hover:scale-105"
                    }`}
                  >
                    <img
                      src={movie.posterUrl || movie.backdropUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070913] via-[#070913]/35 to-transparent" />
                    {!isCurrent && (
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dạng một cột cho điện thoại, tablet và laptop hẹp. */}
        <div className="mt-auto flex min-w-0 flex-col justify-end space-y-4 pb-2 xl:hidden">
          {/* Thông tin phim neo ở 1/3 phía chân màn hình (Thumb reach zone) */}
          <div className="space-y-2.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Badge
                variant="quality"
                className="backdrop-blur-xs font-black text-[10px] sm:text-xs"
              >
                {activeMovie.quality === "FOUR_K"
                  ? "4K Ultra HD"
                  : activeMovie.quality}
              </Badge>
              <Badge variant="type" className="text-[10px] sm:text-xs">
                {activeMovie.movieType === "SINGLE" ? "Phim Lẻ" : "Phim Bộ"}
              </Badge>
              {activeMovie.isVip && (
                <span
                  aria-label="Phim dành cho thành viên"
                  className="inline-flex items-center rounded-full bg-amber-400 px-2 py-1 text-slate-950"
                >
                  <Crown size={16} aria-hidden="true" />
                </span>
              )}
              <span className="text-[11px] sm:text-xs text-[#FFEE00] font-black flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-md border border-[#FFEE00]/30 backdrop-blur-xs">
                <Star size={12} className="fill-[#FFEE00]" />{" "}
                {activeMovie.rating}
              </span>
            </div>

            <h1
              key={activeMovie.title}
              className="break-words text-[clamp(1.5rem,4vw,2.75rem)] font-black leading-[1.1] tracking-tight uppercase text-transparent bg-clip-text bg-linear-to-r from-white via-slate-100 to-[#00F0FF] drop-shadow-[0_0_20px_rgba(0,240,255,0.4)] animate-in fade-in slide-in-from-bottom-3 duration-500"
            >
              {activeMovie.title}
            </h1>

            <p
              key={activeMovie.description}
              className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed drop-shadow-md"
            >
              {activeMovie.description}
            </p>

            {/* Cụm Nút CTA Xem Ngay & Chi Tiết (Diện tích chạm >= 44px) */}
            <div className="flex items-center gap-2.5 sm:gap-3 pt-1">
              <Link
                to={routeTo.watch(activeMovie.slug)}
                className="flex-1 sm:flex-initial"
              >
                <Button
                  size="md"
                  variant="glow"
                  leftIcon={<Play size={16} className="fill-current" />}
                  className="w-full sm:w-auto min-h-[44px] px-5 sm:px-6 shadow-[0_0_20px_rgba(0,240,255,0.4)] text-xs sm:text-sm"
                >
                  XEM NGAY
                </Button>
              </Link>
              <Link
                to={routeTo.movie(activeMovie.slug)}
                className="flex-1 sm:flex-initial"
              >
                <Button
                  size="md"
                  variant="secondary"
                  leftIcon={<Info size={16} />}
                  className="w-full sm:w-auto min-h-[44px] px-4 sm:px-5 text-xs sm:text-sm"
                >
                  Chi Tiết
                </Button>
              </Link>
            </div>
          </div>

          {/* Dãy Floating Thumbnail Dock Vuốt Chạm Đáy */}
          <div className="pt-1.5 space-y-2">
            {/* Vạch Story Progress Phân Đoạn */}
            <div className="flex items-center gap-1.5 pb-1">
              {movies.map((_, idx) => {
                const isCur = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectIndex(idx)}
                    aria-label={`Chọn phim ${idx + 1}`}
                    className="flex-1 h-1 rounded-full bg-slate-700/50 hover:bg-slate-600 overflow-hidden cursor-pointer transition-colors"
                  >
                    {isCur ? (
                      <div className="h-full bg-linear-to-r from-[#00A6FF] to-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Mini Carousel Dock Chạm & Vuốt Ngang */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory">
              {movies.map((m, idx) => {
                const isCur = idx === activeIndex;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectIndex(idx)}
                    className={`shrink-0 snap-start rounded-xl overflow-hidden transition-all duration-300 relative text-left cursor-pointer active:scale-95 ${
                      isCur
                        ? "w-20 sm:w-24 h-28 sm:h-34 border-2 border-[#00F0FF] shadow-[0_0_16px_rgba(0,240,255,0.6)] -translate-y-1"
                        : "w-16 sm:w-20 h-24 sm:h-28 border border-white/20 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={m.posterUrl || m.backdropUrl}
                      alt={m.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                    <span className="absolute bottom-1.5 left-1.5 right-1.5 text-[9px] sm:text-[10px] font-bold text-white truncate block">
                      {m.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Cặp nút mũi tên chỉ hiện khi bố cục hai cột đủ rộng. */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Phim trước"
        className="hidden xl:flex absolute left-[clamp(.75rem,1.5vw,2rem)] top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-slate-900/60 hover:bg-[#00F0FF] text-white hover:text-[#070913] border border-white/20 hover:border-[#00F0FF] shadow-lg hover:shadow-[0_0_20px_#00F0FF] backdrop-blur-md items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer opacity-0 -translate-x-4 group-hover/banner:opacity-100 group-hover/banner:translate-x-0 pointer-events-auto"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Phim kế tiếp"
        className="hidden xl:flex absolute right-[clamp(.75rem,1.5vw,2rem)] top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-slate-900/60 hover:bg-[#00F0FF] text-white hover:text-[#070913] border border-white/20 hover:border-[#00F0FF] shadow-lg hover:shadow-[0_0_20px_#00F0FF] backdrop-blur-md items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer opacity-0 translate-x-4 group-hover/banner:opacity-100 group-hover/banner:translate-x-0 pointer-events-auto"
      >
        <ChevronRight size={22} />
      </button>

      {/* Dãy điểm chỉ báo căn CHÍNH GIỮA theo chiều ngang (Chỉ hiện trên Desktop) */}
      <div className="hidden xl:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-30 items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-lg">
        {movies.map((_, idx) => {
          const isCur = idx === activeIndex;
          return (
            <button
              key={idx}
              onClick={() => handleSelectIndex(idx)}
              aria-label={`Chuyển đến phim ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                isCur
                  ? "w-8 bg-[#00F0FF] shadow-[0_0_12px_#00F0FF]"
                  : "w-2.5 bg-slate-600/70 hover:bg-slate-400"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
