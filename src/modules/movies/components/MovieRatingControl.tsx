import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import {
  ratingService,
  type RatingSummaryDto,
} from "../services/ratingService";
import { showToast } from "../../../utils/alert";

interface MovieRatingControlProps {
  slug: string;
  isAuthenticated: boolean;
  openLogin: () => void;
}

const scoreLabels = [
  "",
  "Cần cải thiện",
  "Chưa hay",
  "Ổn",
  "Hay",
  "Rất đáng xem",
];

export function MovieRatingControl({
  slug,
  isAuthenticated,
  openLogin,
}: MovieRatingControlProps) {
  const [summary, setSummary] = useState<RatingSummaryDto | null>(null);
  const [score, setScore] = useState(0);
  const [hasRating, setHasRating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [hoveredScore, setHoveredScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void ratingService
      .summary(slug, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSummary(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setSummary(null);
      });

    if (!isAuthenticated) {
      setScore(0);
      setHasRating(false);
      setEditing(false);
      return () => controller.abort();
    }
    void ratingService
      .mine(slug, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setScore(result.score);
          setHasRating(true);
          setEditing(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setScore(0);
          setHasRating(false);
          setEditing(false);
        }
      });
    return () => controller.abort();
  }, [slug, isAuthenticated, refresh]);

  const chooseScore = async (nextScore: number) => {
    if (!isAuthenticated) {
      openLogin();
      return;
    }
    if (busy) return;

    const previousScore = score;
    setScore(nextScore);
    setBusy(true);
    try {
      await ratingService.save(slug, nextScore);
      setHasRating(true);
      setEditing(false);
      setRefresh((value) => value + 1);
      showToast.success("Cảm ơn bạn đã gửi đánh giá!");
    } catch {
      setScore(previousScore);
      showToast.error("Không gửi được đánh giá. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };

  const displayedScore = hoveredScore || score;
  const summaryScore = summary?.averageScore;

  return (
    <div
      className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-2"
      aria-label="Đánh giá phim"
    >
      <span
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-900 dark:border-white/15 dark:bg-white/10 dark:text-white"
        aria-label={
          summaryScore == null
            ? "Chưa có điểm trung bình"
            : `Điểm trung bình ${summaryScore.toFixed(1)}`
        }
      >
        <Star
          size={17}
          className="fill-yellow-400 text-yellow-400"
          aria-hidden="true"
        />
        {summaryScore == null ? "—" : summaryScore.toFixed(1)}
        <span className="font-normal text-slate-500 dark:text-slate-400">
          ({summary?.totalRatings ?? 0})
        </span>
      </span>

      {hasRating && !editing ? (
        <>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            <Star
              size={17}
              className="fill-yellow-400 text-yellow-400"
              aria-hidden="true"
            />
            {score}
          </span>
          <span className="text-slate-400" aria-hidden="true">
            •
          </span>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-9 rounded px-1 text-sm font-semibold text-yellow-700 hover:text-yellow-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500 dark:text-yellow-400"
          >
            Chỉnh sửa
          </button>
        </>
      ) : (
        <>
          <div
            className="flex items-center gap-0.5"
            role="group"
            aria-label="Chọn điểm đánh giá từ 1 đến 5 sao"
            onMouseLeave={() => setHoveredScore(0)}
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`${scoreLabels[value]}`}
                aria-pressed={score === value}
                disabled={busy}
                onMouseEnter={() => setHoveredScore(value)}
                onFocus={() => setHoveredScore(value)}
                onBlur={() => setHoveredScore(0)}
                onClick={() => void chooseScore(value)}
                className="group relative grid size-9 place-items-center rounded-md text-slate-400 transition-colors hover:text-yellow-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-yellow-500 disabled:opacity-60 dark:text-slate-500"
              >
                <Star
                  size={22}
                  className={
                    value <= displayedScore
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-current"
                  }
                  aria-hidden="true"
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {scoreLabels[value]}
                </span>
              </button>
            ))}
          </div>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setHoveredScore(0);
              }}
              disabled={busy}
              className="min-h-9 rounded px-1 text-sm font-semibold text-yellow-700 hover:text-yellow-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500 dark:text-yellow-400"
            >
              Hủy
            </button>
          )}
          {busy && (
            <span role="status" className="sr-only">
              Đang gửi đánh giá
            </span>
          )}
        </>
      )}
    </div>
  );
}
