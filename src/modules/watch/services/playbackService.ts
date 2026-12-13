import { fetchClient } from '../../../api/fetchClient';
import { PlayContentResult, PlayRequestOptions } from '../types/playback.types';

/**
 * Cấp Playback Token (TTL 300s) và luồng phát.
 * Cùng endpoint này được dùng làm "refresh" — backend kiểm tra lại quyền VIP mỗi lần gọi.
 */
export const playbackService = {
  async playMovie(movieSlug: string, options?: PlayRequestOptions): Promise<PlayContentResult> {
    return fetchClient.post<PlayContentResult>(
      `/movies/${encodeURIComponent(movieSlug)}/play`,
      undefined,
      undefined,
      { signal: options?.signal }
    );
  },

  async playEpisode(
    movieSlug: string,
    episodeNumber: number,
    options?: PlayRequestOptions
  ): Promise<PlayContentResult> {
    return fetchClient.post<PlayContentResult>(
      `/movies/${encodeURIComponent(movieSlug)}/episodes/${episodeNumber}/play`,
      undefined,
      undefined,
      { signal: options?.signal }
    );
  },
};
