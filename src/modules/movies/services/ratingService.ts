import { fetchClient, type PageResult } from '../../../api/fetchClient';

export interface RatingDto { id: string; movieId: string; score: number; author?: { id: string; name: string; avatarUrl?: string | null }; createdAt: string; }
export interface RatingSummaryDto { averageScore: number; totalRatings: number; }
export const ratingService = {
  summary(slug: string, signal?: AbortSignal) { return fetchClient.get<RatingSummaryDto>(`/movies/${encodeURIComponent(slug)}/ratings/summary`, undefined, { signal }); },
  list(slug: string, page = 1, limit = 10) { return fetchClient.get<PageResult<RatingDto>>(`/movies/${encodeURIComponent(slug)}/ratings`, { page, limit, sortBy: 'createdAt', sortDir: 'desc' }); },
  mine(slug: string, signal?: AbortSignal) { return fetchClient.get<RatingDto>(`/me/ratings/${encodeURIComponent(slug)}`, undefined, { signal }); },
  save(slug: string, score: number) { return fetchClient.request<RatingDto>(`/me/ratings/${encodeURIComponent(slug)}`, { method: 'PUT', body: JSON.stringify({ score }) }); },
  remove(slug: string) { return fetchClient.delete<void>(`/me/ratings/${encodeURIComponent(slug)}`); },
};
