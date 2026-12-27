export type PlaybackContentType = 'MOVIE' | 'EPISODE';

/** Dữ liệu trả về từ POST /movies/{slug}/play và POST /movies/{slug}/episodes/{n}/play. */
export interface PlayContentResult {
  contentId: string;
  contentType: PlaybackContentType;
  playbackUrl: string;
  playbackToken: string;
  resumePositionSeconds: number;
  playbackSessionId: string;
}

export interface PlayRequestOptions {
  signal?: AbortSignal;
}
