import { routeTo } from '../../../config/routes.config';
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Crown } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { movieService } from "../services/movieService";
import type { Movie } from "../types/movie.types";

export function RelatedMoviesSection({ movie }: { movie: Movie }) {
  const [items, setItems] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    movieService
      .getNewestRelatedMovies(movie.genreIds, movie.id, 8, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setItems(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [movie.id, movie.genreIds, retry]);

  return (
    <section
      aria-labelledby="related-movies-heading"
      className="my-4 space-y-4"
    >
      <h2
        id="related-movies-heading"
        className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl"
      >
        Nội dung liên quan
      </h2>
      {loading ? (
        <p
          role="status"
          className="py-6 text-sm text-slate-600 dark:text-slate-300"
        >
          Đang tải nội dung liên quan …
        </p>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 p-4 text-sm text-rose-700 dark:border-rose-900 dark:text-rose-300"
        >
          Không tải được nội dung liên quan.{" "}
          <Button
            variant="outline"
            className="ml-2 min-h-11"
            onClick={() => setRetry((value) => value + 1)}
          >
            Thử lại
          </Button>
        </div>
      ) : items.length ? (
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:thin]">
          {items.map((item) => (
            <Link
              key={item.id}
              to={routeTo.movie(item.slug)}
              className="group block w-[min(72vw,260px)] shrink-0 snap-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 sm:w-[280px]"
            >
              <span className="relative block aspect-video overflow-hidden rounded-2xl bg-slate-200 shadow-[0_0_0_1px_rgba(255,255,255,0.75),0_0_16px_rgba(255,255,255,0.45)] transition-shadow duration-300 group-hover:shadow-[0_0_0_1px_rgba(255,255,255,1),0_0_24px_rgba(255,255,255,0.7)] dark:bg-slate-900 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_0_16px_rgba(255,255,255,0.2)] dark:group-hover:shadow-[0_0_0_1px_rgba(255,255,255,0.45),0_0_24px_rgba(255,255,255,0.4)]">
                {item.backdropUrl || item.posterUrl ? (
                  <img
                    src={item.backdropUrl || item.posterUrl}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(event) => { event.currentTarget.style.display = "none"; }}
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-slate-400">
                    <Clapperboard size={30} aria-hidden="true" />
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
                {item.isVip && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-1 text-[11px] font-black text-slate-950">
                    <Crown size={12} aria-hidden="true" /> ĐỘC QUYỀN
                  </span>
                )}
              </span>
              <span className="block truncate px-1 pt-2.5 text-sm font-bold text-slate-900 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                {item.title}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center dark:border-[#162038] dark:bg-[#0d1224]">
          <Clapperboard
            className="mx-auto mb-2 text-slate-400"
            size={28}
            aria-hidden="true"
          />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Chưa có nội dung liên quan.
          </p>
        </div>
      )}
    </section>
  );
}
