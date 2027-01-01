import { routeTo } from '../../../config/routes.config';
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { movieService } from "../../movies/services/movieService";
import type { Movie } from "../../movies/types/movie.types";

const rankTints = [
  "from-red-600/75 via-red-600/15",
  "from-orange-500/75 via-orange-500/15",
  "from-yellow-400/75 via-yellow-400/15",
  "from-green-500/75 via-green-500/15",
  "from-purple-600/75 via-purple-600/15",
];

export function TrendingMoviesSidebar({ type }: { type: Movie['movieType'] }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    void movieService
      .getFeaturedMovies({ hero: 1, trending: 10, topRated: 1, type, signal: controller.signal })
      .then((featured) => {
        if (!controller.signal.aborted)
          setMovies(featured.trending.slice(0, 10));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry, type]);

  return (
    <aside
      aria-labelledby="watch-trending-heading"
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#302d2b] dark:bg-[#11100f] sm:p-5"
    >
      <h2
        id="watch-trending-heading"
        className="mb-4 text-xl font-bold text-slate-900 dark:text-white"
      >
        Top 10 phim {type === "SINGLE" ? "lẻ" : "bộ"} xu hướng
      </h2>
      {loading ? (
        <p
          role="status"
          className="py-5 text-sm text-slate-500 dark:text-slate-400"
        >
          Đang tải danh sách phim…
        </p>
      ) : failed ? (
        <div
          role="alert"
          className="space-y-3 py-2 text-sm text-center text-slate-600 dark:text-slate-300"
        >
          <p>Chưa tải được danh sách phim xu hướng.</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="font-semibold text-cyan-700 underline dark:text-cyan-300"
          >
            Thử tải lại
          </button>
        </div>
      ) : movies.length ? (
        <ol className="space-y-3">
          {movies.map((movie, index) => (
            <li key={movie.id}>
              <Link
                to={routeTo.watch(movie.slug)}
                className="group flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
              >
                <span className="relative h-[82px] w-[132px] shrink-0 overflow-hidden rounded-xl bg-slate-200 dark:bg-black/40">
                  {movie.backdropUrl || movie.posterUrl ? (
                    <img
                      src={movie.backdropUrl || movie.posterUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 bg-gradient-to-tr ${rankTints[index % rankTints.length]} to-transparent`}
                  />
                  <span
                    aria-label={`Xếp hạng ${index + 1}`}
                    className="absolute bottom-0.5 left-2 text-5xl font-black italic leading-none text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)]"
                  >
                    {index + 1}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block line-clamp-2 font-bold text-slate-900 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                    {movie.title}
                  </span>
                  <span className="mt-1 block line-clamp-2 text-sm leading-6 text-slate-600 dark:text-white/60">
                    {[movie.releaseYear, movie.ageRating, movie.country]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-5 text-sm text-slate-500 dark:text-slate-400">
          Chưa có phim xu hướng.
        </p>
      )}
    </aside>
  );
}
