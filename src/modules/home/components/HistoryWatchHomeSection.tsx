import { Film } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES, routeTo } from "../../../config/routes.config";
import type { WatchHistoryDto } from "../../history/types/history.types";
import { clampProgress } from "../../../utils/moviePresentation";

export function HistoryWatchHomeSection({
  items,
  totalItems,
}: {
  items: WatchHistoryDto[];
  totalItems: number;
}) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="continue-watching-title" className="py-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="continue-watching-title" className="text-xl font-bold">
          Đang xem
        </h2>
        {totalItems > 10 && (
          <Link
            to={ROUTES.HISTORY}
            className="shrink-0 text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-300"
          >
            Xem danh sách
          </Link>
        )}
      </div>
      <div className="flex gap-[clamp(0.75rem,1.4vw,1.25rem)] overflow-x-auto pb-3 [scrollbar-width:none]">
        {items.slice(0, 10).map((item) => (
          <Link
            key={item.id}
            to={routeTo.watch(item.movieSlug)}
            className="home-rail-card group shrink-0 cursor-pointer focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-cyan-500"
          >
            <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-200 dark:bg-[#0d1224]">
              <Film
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400"
              />
              {item.posterUrl && (
                <img
                  src={item.posterUrl}
                  alt=""
                  loading="lazy"
                  className="relative h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}
              <span
                className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-900/80"
                role="progressbar"
                aria-label={`Tiến độ xem ${item.movieTitle}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={clampProgress(item.progress)}
              >
                <span
                  className="watch-progress-fill block h-full"
                  style={{ width: `${clampProgress(item.progress)}%` }}
                />
              </span>
            </div>
            <span className="mt-2 block line-clamp-2 text-sm font-semibold">
              {item.movieTitle}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
