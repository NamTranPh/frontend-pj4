import { fetchClient, type PageResult } from '../../../api/fetchClient';
import type { UpdateWatchProgressRequest, WatchHistoryDto } from '../types/history.types';

export const historyService = {
  async list(page = 1, limit = 20): Promise<PageResult<WatchHistoryDto>> {
    return fetchClient.get<PageResult<WatchHistoryDto>>('/me/watch-history', { page, limit, sortBy: 'watchedAt', sortDir: 'desc' });
  },
  async continueWatching(page = 1, limit = 10): Promise<PageResult<WatchHistoryDto>> {
    return fetchClient.get<PageResult<WatchHistoryDto>>('/me/watch-history/continue-watching', { page, limit, sortBy: 'watchedAt', sortDir: 'desc' });
  },
  async saveProgress(payload: UpdateWatchProgressRequest): Promise<void> {
    await fetchClient.post<void>('/me/watch-history/progress', payload);
  },
  async remove(id: string): Promise<void> {
    await fetchClient.delete<void>(`/me/watch-history/${encodeURIComponent(id)}`);
  },
  async clear(): Promise<void> {
    await fetchClient.delete<void>('/me/watch-history');
  },
};
