import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Movie } from "../../movies/types/movie.types";
import { MovieCard } from "../../movies/components/MovieCard";
import { MovieHoverPreview } from "./MovieHoverPreview";
import { RankedMovieCard } from "./RankedMovieCard";

interface MovieSliderProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  badgeColor?: "cyan" | "magenta" | "yellow";
  variant?: "poster" | "ranked";
}

export function MovieSlider({
  title,
  subtitle,
  movies,
  badgeColor = "cyan",
  variant = "poster",
}: MovieSliderProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, start: 0, scroll: 0, moved: false });
  const [overflow, setOverflow] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);
  const [preview, setPreview] = useState<{
    movie: Movie;
    rect: DOMRect;
  } | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dot =
    badgeColor === "magenta"
      ? "bg-[#E100FF]"
      : badgeColor === "yellow"
        ? "bg-[#FFEE00]"
        : "bg-[#00F0FF]";

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const update = () => {
      setOverflow(row.scrollWidth > row.clientWidth + 2);
      setAtStart(row.scrollLeft <= 2);
      setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(row);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [movies]);

  useEffect(() => {
    if (!preview) return;
    const close = (event?: Event) => {
      if (
        event?.target instanceof Element &&
        event.target.closest("[data-movie-preview]")
      )
        return;
      setPreview(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [preview]);

  const scheduleClose = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setPreview(null), 140);
  };
  const cancelClose = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  };
  const openPreview = (movie: Movie, element: HTMLElement) => {
    if (
      !window.matchMedia(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
      ).matches
    )
      return;
    cancelClose();
    const poster = element.querySelector<HTMLElement>("[data-movie-poster]");
    setPreview({ movie, rect: (poster ?? element).getBoundingClientRect() });
  };
  const scroll = (direction: number) =>
    rowRef.current?.scrollBy({
      left: direction * (rowRef.current.clientWidth * 0.8),
      behavior: "smooth",
    });
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== "mouse" ||
      (event.target as HTMLElement).closest("button")
    )
      return;
    drag.current = {
      active: true,
      start: event.clientX,
      scroll: rowRef.current?.scrollLeft ?? 0,
      moved: false,
    };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active || !rowRef.current) return;
    const delta = event.clientX - drag.current.start;
    if (Math.abs(delta) > 5) drag.current.moved = true;
    if (drag.current.moved) {
      rowRef.current.scrollLeft = drag.current.scroll - delta;
      setPreview(null);
    }
  };

  return (
    <section className="relative space-y-4 py-4">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-xl font-black uppercase tracking-tight sm:text-2xl">
          {title}
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${dot}`}
          />
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      <div className="relative">
        {overflow && (
          <button
            type="button"
            onClick={() => scroll(-1)}
            disabled={atStart}
            aria-label={`Cuộn ${title} sang trái`}
            className="absolute -left-5 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-900 shadow-lg disabled:opacity-30 dark:bg-[#0d1224] dark:text-white lg:grid"
          >
            <ChevronLeft />
          </button>
        )}
        <div
          ref={rowRef}
          onScroll={() => {
            const row = rowRef.current;
            if (row) {
              setAtStart(row.scrollLeft <= 2);
              setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
            }
          }}
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => {
            drag.current.active = false;
          }}
          onPointerLeave={() => {
            drag.current.active = false;
          }}
          onClickCapture={(event) => {
            if (drag.current.moved) {
              event.preventDefault();
              event.stopPropagation();
              drag.current.moved = false;
            }
          }}
          tabIndex={0}
          aria-label={title}
          className="flex gap-[clamp(.75rem,1.25vw,1.5rem)] overflow-x-auto pb-4 [scrollbar-width:none]"
        >
          {movies.map((movie, index) => (
            <div
              key={movie.id}
              className="home-rail-card shrink-0"
              onMouseEnter={(event) => openPreview(movie, event.currentTarget)}
              onMouseLeave={scheduleClose}
              onFocus={(event) => openPreview(movie, event.currentTarget)}
            >
              {variant === "ranked" ? (
                <RankedMovieCard movie={movie} rank={index + 1} />
              ) : (
                <MovieCard movie={movie} variant="home" />
              )}
            </div>
          ))}
        </div>
        {overflow && (
          <button
            type="button"
            onClick={() => scroll(1)}
            disabled={atEnd}
            aria-label={`Cuộn ${title} sang phải`}
            className="absolute -right-5 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-900 shadow-lg disabled:opacity-30 dark:bg-[#0d1224] dark:text-white lg:grid"
          >
            <ChevronRight />
          </button>
        )}
      </div>
      {preview && (
        <MovieHoverPreview
          key={preview.movie.id}
          movie={preview.movie}
          anchorRect={preview.rect}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}
