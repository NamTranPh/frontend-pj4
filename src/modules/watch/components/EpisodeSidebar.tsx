import { useState } from 'react';
import { ChevronDown, ChevronUp, Play } from 'lucide-react';
import type { Movie, PublicEpisodeDto } from '../../movies/types/movie.types';
import { durationSecondsToMinutes } from '../../../utils/duration';

interface EpisodeSidebarProps {
  movie: Movie;
  episodes: PublicEpisodeDto[];
  currentEpisode: number;
  onSelect: (episodeNumber: number) => void;
}

export function EpisodeSidebar({ movie, episodes, currentEpisode, onSelect }: EpisodeSidebarProps) {
  const [expanded, setExpanded] = useState(true);
  const selectedEpisode = episodes.find((episode) => episode.episodeNumber === currentEpisode);

  return (
    <aside className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-[#302d2b] dark:bg-[#11100f] lg:flex lg:max-h-[min(70vw,calc(100vh-7rem))] lg:flex-col">
      <div className="shrink-0 border-b border-slate-200 px-4 py-3 dark:border-white/10">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="flex min-h-10 w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
        >
          <span className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">{movie.title}</span>
          {expanded ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
        </button>
        {!expanded && selectedEpisode && (
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-white/60">
            Đang phát: Tập {currentEpisode}{selectedEpisode.title ? ` - ${selectedEpisode.title}` : ''}
          </p>
        )}
      </div>

      {expanded && (
        <div className="min-h-0 space-y-2 overflow-y-auto p-2.5">
          {episodes.length ? episodes.map((episode) => {
            const active = episode.episodeNumber === currentEpisode;
            return (
              <button
                key={episode.episodeNumber}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => onSelect(episode.episodeNumber)}
                className={`flex w-full gap-3 rounded-xl p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-500 ${active ? 'bg-slate-100 dark:bg-white/15' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                <span className="relative block h-[76px] w-[128px] shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-black/40">
                  {episode.thumbnailUrl && <img src={episode.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {durationSecondsToMinutes(episode.duration)
                      ? `${durationSecondsToMinutes(episode.duration)} phút`
                      : `Tập ${episode.episodeNumber}`}
                  </span>
                  {active && <span className="absolute inset-0 grid place-items-center bg-black/35 text-orange-500"><Play size={24} fill="currentColor" aria-hidden="true" /></span>}
                  {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-orange-500" />}
                </span>
                <span className="min-w-0 flex-1 py-0.5">
                  <span className="block font-bold text-slate-900 dark:text-white">Tập {episode.episodeNumber}</span>
                  <span className="mt-1 block line-clamp-3 text-sm leading-5 text-slate-600 dark:text-white/60">
                    {episode.title || episode.description || `Tập ${episode.episodeNumber}`}
                  </span>
                </span>
              </button>
            );
          }) : (
            <p className="px-3 py-6 text-sm text-slate-600 dark:text-slate-400">Chưa có tập phim sẵn sàng.</p>
          )}
        </div>
      )}
    </aside>
  );
}
