export interface WatchHistoryDto {
  id: string;
  movieId: string;
  movieSlug: string;
  movieTitle: string;
  posterUrl: string;
  backdropUrl?: string | null;
  episodeId: string | null;
  episodeNumber: number | null;
  episodeTitle: string | null;
  lastPosition: number;
  totalDuration: number;
  progress: number;
  isCompleted: boolean;
  watchedAt: string;
}

export interface UpdateWatchProgressRequest {
  movieId: string;
  episodeId?: string | null;
  positionSeconds: number;
  durationSeconds: number;
  playbackSessionId?: string;
}
