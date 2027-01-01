import { Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { routeTo } from "../../../config/routes.config";
import type { Movie } from "../../movies/types/movie.types";
import { isNewMovie } from "../../../utils/moviePresentation";

const rankTints = [
  "from-red-600/80",
  "from-orange-500/80",
  "from-yellow-500/80",
  "from-green-600/80",
  "from-purple-600/80",
];

export function RankedMovieCard({
  movie,
  rank,
}: {
  movie: Movie;
  rank: number;
}) {
  return (
    <Link
      to={routeTo.movie(movie.slug)}
      aria-label={`Hạng ${rank}: ${movie.title}`}
      className="group block cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-500"
    >
      <div data-movie-poster className="relative aspect-2/3 overflow-hidden rounded-xl bg-slate-800">
        <img
          src={movie.posterUrl || movie.backdropUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t ${rankTints[(rank - 1) % rankTints.length]} to-transparent`}
        />
        {isNewMovie(movie.createdAt) && (
          <span className="movie-new-ribbon">MỚI</span>
        )}
        {movie.isVip && (
          <span
            aria-label="Phim dành cho thành viên"
            className="absolute right-2 top-2 inline-flex items-center rounded-full bg-amber-400 px-2 py-1 text-slate-950"
          >
            <Crown size={16} aria-hidden="true" />
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-2 text-5xl font-black italic text-white drop-shadow-[0_2px_5px_rgba(0,0,0,.85)]"
        >
          {rank}
        </span>
      </div>
      <span className="mt-2 block line-clamp-2 font-semibold">
        {movie.title}
      </span>
    </Link>
  );
}
