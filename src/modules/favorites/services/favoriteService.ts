import { fetchClient, type PageResult } from '../../../api/fetchClient';
import type { FavoriteMovieDto } from '../types/favorite.types';

export const favoriteService = {
  async list(page = 1, limit = 50): Promise<PageResult<FavoriteMovieDto>> {
    return fetchClient.get<PageResult<FavoriteMovieDto>>('/me/favorites', { page, limit, sortBy: 'createdAt', sortDir: 'desc' });
  },
  async add(movieSlug: string): Promise<void> {
    await fetchClient.post<void>(`/me/favorites/${encodeURIComponent(movieSlug)}`);
  },
  async remove(movieSlug: string): Promise<void> {
    await fetchClient.delete<void>(`/me/favorites/${encodeURIComponent(movieSlug)}`);
  },
};
