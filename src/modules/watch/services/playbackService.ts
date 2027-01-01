import { fetchClient } from '../../../api/fetchClient';
import { PlayContentResult, PlayRequestOptions } from '../types/playback.types';
import { env } from '../../../config/env';

/** Backend trả đường dẫn stream theo origin, còn player chạy ở origin của Vite. */
function resolvePlaybackUrl(result: PlayContentResult): PlayContentResult {
  return {
    ...result,
    playbackUrl: new URL(result.playbackUrl, new URL(env.apiUrl, window.location.origin).origin).toString(),
  };
}

/**
 * Cấp Playback Token (TTL 300s) và luồng phát.
 * Cùng endpoint này được dùng làm "refresh" — backend kiểm tra lại quyền VIP mỗi lần gọi.
 */
export const playbackService = {
  async playMovie(movieSlug: string, options?: PlayRequestOptions): Promise<PlayContentResult> {
    const result = await fetchClient.post<PlayContentResult>(
      `/movies/${encodeURIComponent(movieSlug)}/play`,
      undefined,
      undefined,
      { signal: options?.signal }
    );
    return resolvePlaybackUrl(result);
  },

  async playEpisode(
    movieSlug: string,
    episodeNumber: number,
    options?: PlayRequestOptions
  ): Promise<PlayContentResult> {
    const result = await fetchClient.post<PlayContentResult>(
      `/movies/${encodeURIComponent(movieSlug)}/episodes/${episodeNumber}/play`,
      undefined,
      undefined,
      { signal: options?.signal }
    );
    return resolvePlaybackUrl(result);
  },
};
