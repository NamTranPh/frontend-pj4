import { ROUTES, routeTo } from "../../../config/routes.config";
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Share2,
  Maximize,
  Minimize2,
  SkipForward,
  AlertCircle,
  Sparkles,
  Volume2,
  CalendarDays,
  Clock3,
  MapPin,
  Film,
  ChevronDown,
  ChevronUp,
  Flag,
  Crown,
} from "lucide-react";
import { movieService } from "../../movies/services/movieService";
import { Movie } from "../../movies/types/movie.types";
import { VideoPlayer } from "../components/VideoPlayer";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { Avatar } from "../../../components/ui/Avatar";
import { useAuthModal } from "../../auth/context/AuthModalContext";
import { showToast as alertToast } from "../../../utils/alert";
import { subscribeAuthChanged } from "../../../utils/authEvents";
import {
  usePlaybackSession,
  PlaybackFatalKind,
} from "../hooks/usePlaybackSession";
import { historyService } from "../../history/services/historyService";
import { getErrorPresentation } from "../../../api/errorPresentation";
import type { PublicEpisodeDto } from "../../movies/types/movie.types";
import { favoriteService } from "../../favorites/services/favoriteService";
import {
  loadFavoriteSlugs,
  invalidateFavoriteSlugs,
} from "../../favorites/services/favoriteCache";
import { ReportMovieDialog } from "../components/ReportMovieDialog";
import { MovieRatingControl } from "../../movies/components/MovieRatingControl";
import { RelatedMoviesSection } from "../../movies/components/RelatedMoviesSection";
import {
  getYoutubeEmbedUrl,
  isDirectVideoTrailer,
  MovieTrailer,
} from "../../movies/components/MovieTrailer";
import { WatchComments } from "../components/WatchComments";
import { EpisodeSidebar } from "../components/EpisodeSidebar";
import { TrendingMoviesSidebar } from "../components/TrendingMoviesSidebar";

const ageRatingLabels: Record<string, string> = {
  P: "Mọi lứa tuổi",
  K: "Dưới 13 tuổi, có phụ huynh",
  T13: "Từ 13 tuổi",
  T16: "Từ 16 tuổi",
  T18: "Từ 18 tuổi",
  C: "Cấm phổ biến",
};

const qualityLabels: Record<string, string> = {
  HD: "HD",
  FULL_HD: "Full HD",
  FOUR_K: "4K",
};

export const WatchPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loadingMovie, setLoadingMovie] = useState(true);
  const [movieError, setMovieError] = useState(false);
  const [currentEpisode, setCurrentEpisode] = useState<number>(1);
  const [episodes, setEpisodes] = useState<PublicEpisodeDto[]>([]);
  const [isCinemaMode, setIsCinemaMode] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isTrailerPlaying, setIsTrailerPlaying] = useState(false);
  const playerContainerRef = React.useRef<HTMLDivElement>(null);
  const lastProgressSentAt = React.useRef(0);
  const progressIdentityRef = React.useRef<string | null>(null);
  const progressFailureRef = React.useRef<string | null>(null);
  const playbackErrorCheckRef = React.useRef<string | null>(null);
  const { openLogin } = useAuthModal();
  const navigate = useNavigate();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () =>
      typeof window !== "undefined" && !!localStorage.getItem("accessToken"),
  );
  useEffect(
    () =>
      subscribeAuthChanged(() => {
        setIsAuthenticated(!!localStorage.getItem("accessToken"));
      }),
    [],
  );

  const handlePlaybackFatal = (kind: PlaybackFatalKind) => {
    if (kind === "membership") {
      navigate(ROUTES.VIP);
    } else if (kind === "auth") {
      openLogin();
    }
  };

  const recheckPlaybackAfterPlayerError = () => {
    const attemptKey = `${movie?.slug ?? ""}:${movie?.movieType === "SERIES" ? currentEpisode : "movie"}`;
    if (playbackErrorCheckRef.current === attemptKey) return;
    playbackErrorCheckRef.current = attemptKey;
    session.retry();
  };

  // Phiên phát: gọi /play lấy luồng + token, tự gia hạn token mỗi 180s.
  const session = usePlaybackSession({
    movieSlug: movie?.slug,
    episodeNumber: movie?.movieType === "SERIES" ? currentEpisode : null,
    isAuthenticated,
    onFatal: handlePlaybackFatal,
  });

  // Trang xem phim bắt buộc đăng nhập (backend yêu cầu cho mọi /play).
  useEffect(() => {
    if (movie && !isAuthenticated) openLogin();
  }, [movie, isAuthenticated]);

  useEffect(() => {
    if (session.error) alertToast.error(session.error);
  }, [session.error]);

  // Nạp dữ liệu phim từ slug
  useEffect(() => {
    const controller = new AbortController();
    const fetchMovie = async () => {
      if (!slug) {
        setLoadingMovie(false);
        return;
      }
      setLoadingMovie(true);
      setMovieError(false);
      try {
        const data = await movieService.getMovieBySlug(slug, controller.signal);
        if (controller.signal.aborted) return;
        setMovie(data);
        if (data?.movieType === "SERIES") {
          const result = await movieService.getEpisodes(slug, controller.signal);
          if (controller.signal.aborted) return;
          setEpisodes(result.filter((episode) => episode.status === "READY"));
          if (result[0]?.episodeNumber)
            setCurrentEpisode(result[0].episodeNumber);
        }
      } catch {
        if (controller.signal.aborted) return;
        setMovie(null);
        setEpisodes([]);
        setMovieError(true);
      } finally {
        if (!controller.signal.aborted) setLoadingMovie(false);
      }
    };
    void fetchMovie();
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!movie || !isAuthenticated) {
      setIsFavorite(
        Boolean(
          movie && (movie as Movie & { isFavorite?: boolean }).isFavorite,
        ),
      );
      return;
    }
    let active = true;
    loadFavoriteSlugs()
      .then((slugs) => {
        if (active) setIsFavorite(slugs.has(movie.slug));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [movie, isAuthenticated]);

  useEffect(() => {
    const refresh = () => {
      if (!movie || !isAuthenticated) {
        setIsFavorite(false);
        return;
      }
      void loadFavoriteSlugs()
        .then((slugs) => setIsFavorite(slugs.has(movie.slug)))
        .catch(() => undefined);
    };
    window.addEventListener("favorites-changed", refresh);
    return () => window.removeEventListener("favorites-changed", refresh);
  }, [movie, isAuthenticated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleToggleFavorite = async () => {
    if (!movie) return;
    if (!isAuthenticated) {
      openLogin();
      return;
    }
    const previous = isFavorite;
    setIsFavorite(!previous);
    try {
      if (previous) await favoriteService.remove(movie.slug);
      else await favoriteService.add(movie.slug);
      invalidateFavoriteSlugs();
      showToast(
        previous
          ? "Đã xóa phim khỏi danh sách xem sau."
          : "Đã thêm phim vào danh sách xem sau.",
      );
    } catch {
      setIsFavorite(previous);
      showToast("Chưa thể cập nhật danh sách xem sau. Vui lòng thử lại.");
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast("Đã sao chép liên kết chia sẻ phim!");
  };

  if (!movie) {
    return (
      <div className="relative flex min-h-[75vh] flex-col items-center justify-center overflow-hidden bg-[#F4F7FB] px-4 dark:bg-[#070913]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-400/10"
        />
        {loadingMovie ? (
          <div
            role="status"
            className="relative flex flex-col items-center gap-5 text-center"
          >
            <div className="relative grid size-16 place-items-center">
              <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-cyan-500/20 border-t-[#00A6FF] dark:border-cyan-400/20 dark:border-t-[#00F0FF]" />
              <span className="absolute inset-2 animate-[spin_1.6s_linear_infinite_reverse] rounded-full border-2 border-transparent border-b-purple-500/80 border-l-fuchsia-500/70" />
              <Film
                size={23}
                className="text-[#00A6FF] dark:text-[#00F0FF]"
                aria-hidden="true"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-base font-bold text-slate-900 dark:text-white">
                Đang tải thông tin phim...
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Vui lòng chờ trong giây lát
              </p>
            </div>
          </div>
        ) : (
          <div
            role="alert"
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl dark:border-[#24304a] dark:bg-[#0d1224]"
          >
            <span className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle size={23} aria-hidden="true" />
            </span>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              {movieError
                ? "Không tải được thông tin phim"
                : "Không tìm thấy phim"}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {movieError
                ? "Đã xảy ra lỗi khi tải nội dung. Vui lòng thử lại."
                : "Phim có thể đã bị gỡ hoặc đường dẫn không chính xác."}
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => window.location.reload()}
            >
              Thử lại
            </Button>
          </div>
        )}
      </div>
    );
  }

  const isSeries = movie.movieType === "SERIES";
  const totalEpisodes = isSeries ? episodes.length : 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#0d1224]/95 text-slate-100 text-xs font-bold px-4 py-2.5 rounded-xl border border-[#00F0FF]/40 shadow-[0_0_20px_rgba(0,240,255,0.4)] backdrop-blur-xl animate-in fade-in slide-in-from-top-3 flex items-center gap-2">
          <Sparkles size={14} className="text-[#00F0FF]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Thanh Điều Hướng */}
      <div className="flex items-center justify-between">
        <Link
          to={routeTo.movie(movie.slug)}
          className="inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0d1224] text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-[#00F0FF] border border-slate-200 dark:border-[#162038] hover:border-[#00F0FF]/40 transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <ArrowLeft size={16} />
          <span>Quay lại thông tin phim</span>
        </Link>

        <button
          onClick={() => setIsCinemaMode(!isCinemaMode)}
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#0d1224] hover:bg-slate-100 dark:hover:bg-[#00F0FF]/15 text-slate-700 dark:text-slate-200 hover:text-black dark:hover:text-[#00F0FF] border border-slate-200 dark:border-[#162038] hover:border-[#00F0FF]/40 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
        >
          {isCinemaMode ? <Minimize2 size={15} /> : <Maximize size={15} />}
          <span className="hidden sm:inline">
            {isCinemaMode ? "Thu Nhỏ Player" : "Chế Độ Rạp Phim"}
          </span>
        </button>
      </div>

      {/* KHUNG PHÁT VIDEO */}
      <div
        ref={playerContainerRef}
        className="scroll-mt-24 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.38fr)] xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.38fr)]"
      >
        {isTrailerPlaying && movie.trailerUrl ? (
          isDirectVideoTrailer(movie.trailerUrl) ? (
            <VideoPlayer
              title={`${movie.title} - Trailer`}
              src={movie.trailerUrl}
              poster={movie.backdropUrl || movie.posterUrl}
              isCinemaMode={isCinemaMode}
            />
          ) : (
            <div
              className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-black dark:border-[#162038] ${isCinemaMode ? "aspect-21/9 max-h-[85vh]" : "aspect-16/9"}`}
            >
              <iframe
                src={getYoutubeEmbedUrl(movie.trailerUrl) ?? movie.trailerUrl}
                title={`Trailer ${movie.title}`}
                className="h-full w-full"
                allow="autoplay; encrypted-media; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          )
        ) : (
          <VideoPlayer
            title={`${movie.title} - ${isSeries ? `Tập ${currentEpisode}` : "Bản Đầy Đủ"}`}
            src={session.playbackUrl ?? undefined}
            tokenRef={session.tokenRef}
            tokenVersion={session.tokenVersion}
            poster={movie.backdropUrl || movie.posterUrl}
            isCinemaMode={isCinemaMode}
            initialPositionSeconds={session.resumePositionSeconds}
            error={session.error}
            onRetry={session.retry}
            onPlaybackError={recheckPlaybackAfterPlayerError}
            onProgress={(positionSeconds, durationSeconds, force = false) => {
              if (!isAuthenticated || !session.playbackSessionId || !session.contentId || !session.contentType || !movie.id)
                return;
              if (isSeries !== (session.contentType === "EPISODE")) return;
              const activeEpisodeId = episodes.find((episode) => episode.episodeNumber === currentEpisode)?.id;
              if (isSeries && activeEpisodeId && activeEpisodeId !== session.contentId) return;
              const identityKey = `${movie.id}:${currentEpisode}:${session.playbackSessionId}`;
              if (progressIdentityRef.current !== identityKey) {
                progressIdentityRef.current = identityKey;
                progressFailureRef.current = null;
                lastProgressSentAt.current = 0;
              }
              if (progressFailureRef.current === identityKey) return;
              if (!force && Date.now() - lastProgressSentAt.current < 15_000)
                return;
              lastProgressSentAt.current = Date.now();
              void historyService
                .saveProgress({
                  movieId: String(movie.id),
                  episodeId: session.contentType === "EPISODE" ? session.contentId : null,
                  positionSeconds,
                  durationSeconds,
                  playbackSessionId: session.playbackSessionId,
                })
                .catch((cause) => {
                  if (progressIdentityRef.current !== identityKey || progressFailureRef.current === identityKey) return;
                  progressFailureRef.current = identityKey;
                  alertToast.error(getErrorPresentation(cause, "Không thể lưu tiến độ xem.").message ?? "Không thể lưu tiến độ xem.");
                });
            }}
            onEnded={() => {
              if (isSeries && currentEpisode < totalEpisodes) {
                setCurrentEpisode(currentEpisode + 1);
                showToast(`Đã tự động chuyển sang tập ${currentEpisode + 1}`);
              }
            }}
          />
        )}
        <aside className="min-w-0 space-y-5">
          {isSeries && (
            <EpisodeSidebar
              movie={movie}
              episodes={episodes}
              currentEpisode={currentEpisode}
              onSelect={(episodeNumber) => {
                setIsTrailerPlaying(false);
                setCurrentEpisode(episodeNumber);
              }}
            />
          )}
          <TrendingMoviesSidebar type={movie.movieType} />
        </aside>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.38fr)] xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.38fr)]">
        <div className="min-w-0 space-y-6">
          <section
            aria-labelledby="watch-movie-title"
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#162038] dark:bg-[#0d1224] sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="quality">
                    {qualityLabels[movie.quality] ?? movie.quality}
                  </Badge>
                  <Badge variant="type">
                    {isSeries ? "Phim bộ" : "Phim lẻ"}
                  </Badge>
                  {movie.isVip && (
                    <span
                      aria-label="Phim dành cho thành viên"
                      className="inline-flex items-center rounded-full bg-amber-400 px-2 py-1 text-slate-950"
                    >
                      <Crown size={16} aria-hidden="true" />
                    </span>
                  )}
                </div>
                <h1
                  id="watch-movie-title"
                  className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl"
                >
                  {movie.title}
                  {isSeries && (
                    <span className="text-cyan-700 dark:text-cyan-300">
                      {" "}
                      · Tập {currentEpisode}
                    </span>
                  )}
                </h1>
                {movie.originalTitle && (
                  <p className="mt-2 text-md font-bold text-slate-600 dark:text-slate-400">
                    {movie.originalTitle}
                  </p>
                )}

                <MovieRatingControl
                  slug={movie.slug}
                  isAuthenticated={isAuthenticated}
                  openLogin={openLogin}
                />

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {movie.releaseYear > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={15} aria-hidden="true" />
                      {movie.releaseYear}
                    </span>
                  )}
                  {movie.country && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={15} aria-hidden="true" />
                      {movie.country}
                    </span>
                  )}
                  {movie.durationMinutes && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={15} aria-hidden="true" />
                      {movie.durationMinutes} phút
                    </span>
                  )}
                  <span>
                    Độ tuổi:{" "}
                    {ageRatingLabels[movie.ageRating] ?? movie.ageRating}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleFavorite()}
                  aria-pressed={isFavorite}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${isFavorite ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300" : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-[#24304a] dark:text-slate-200 dark:hover:bg-white/5"}`}
                >
                  <Heart
                    size={17}
                    className={isFavorite ? "fill-current" : ""}
                    aria-hidden="true"
                  />
                  Xem sau
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:border-[#24304a] dark:text-slate-200 dark:hover:bg-white/5"
                >
                  <Share2 size={17} aria-hidden="true" />
                  Chia sẻ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) openLogin();
                    else setReportOpen(true);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-[#24304a] dark:text-slate-200 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10 dark:hover:text-amber-300"
                >
                  <Flag size={17} aria-hidden="true" />
                  Báo lỗi
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Thể loại phim">
              {movie.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-900 dark:border-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-200"
                >
                  {genre}
                </span>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="movie-description-heading"
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#162038] dark:bg-[#0d1224] sm:p-5"
          >
            <h2
              id="movie-description-heading"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Nội dung
            </h2>
            <p
              className={`mt-2 whitespace-pre-line text-sm leading-7 text-slate-700 dark:text-slate-300 ${descriptionExpanded ? "" : "line-clamp-3"}`}
            >
              {movie.description || "Phim chưa có phần mô tả."}
            </p>
            {movie.description.length > 220 && (
              <button
                type="button"
                aria-expanded={descriptionExpanded}
                onClick={() => setDescriptionExpanded((value) => !value)}
                className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-sky-700 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-cyan-300 dark:hover:bg-cyan-950/40"
              >
                {descriptionExpanded ? (
                  <>
                    <ChevronUp size={16} aria-hidden="true" />
                    Thu gọn
                  </>
                ) : (
                  <>
                    <ChevronDown size={16} aria-hidden="true" />
                    Xem thêm
                  </>
                )}
              </button>
            )}
          </section>

          {movie.trailerUrl && (
            <MovieTrailer
              title={movie.title}
              poster={movie.backdropUrl || movie.posterUrl}
              onPlay={() => {
                setIsTrailerPlaying(true);
                window.requestAnimationFrame(() =>
                  playerContainerRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  }),
                );
              }}
            />
          )}
          <RelatedMoviesSection movie={movie} />

          <section aria-labelledby="movie-cast-heading" className="space-y-4">
            <h2
              id="movie-cast-heading"
              className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl"
            >
              Diễn viên
            </h2>

            {movie.cast?.length ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                {movie.cast.map((actor, index) => (
                  <article
                    key={`${actor.name}-${actor.character}-${index}`}
                    className="flex min-w-0 flex-col items-center rounded-2xl border border-slate-200 bg-white px-2 py-4 text-center dark:border-[#162038] dark:bg-[#0d1224]"
                  >
                    <Avatar
                      src={actor.avatarUrl}
                      name={actor.name}
                      alt={`Ảnh diễn viên ${actor.name}`}
                      size="2xl"
                      className="mb-3 border-2 border-cyan-400/70 shadow-[0_0_18px_rgba(0,240,255,0.12)]"
                    />
                    <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
                      {actor.name}
                    </h3>
                    {actor.character && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                        {actor.character}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border text-center border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-[#162038] dark:bg-[#0d1224] dark:text-slate-300">
                Chưa có thông tin diễn viên cho phim này.
              </div>
            )}
          </section>

          <WatchComments
            movieSlug={movie.slug}
            isAuthenticated={isAuthenticated}
            openLogin={openLogin}
          />
        </div>
        <div className="hidden lg:block" aria-hidden="true" />
      </div>

      {reportOpen && (
        <ReportMovieDialog
          movieId={String(movie.id)}
          onClose={() => setReportOpen(false)}
          onSuccess={() => showToast("Đã gửi báo lỗi phim.")}
        />
      )}
    </div>
  );
};
