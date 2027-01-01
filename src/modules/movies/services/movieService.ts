import { fetchClient, type PageResult } from '../../../api/fetchClient';
import {
  FeaturedMovies,
  FeaturedMoviesDto,
  GenreDto,
  Movie,
  MovieDetailDto,
  MovieDto,
  PublicEpisodeDto,
  mapMovie,
} from '../types/movie.types';

export interface MovieQueryParams {
  page?: number;
  limit?: number;
  type?: string;
  genreId?: string;
  year?: number;
  country?: string;
  ageRating?: string;
  quality?: string;
  audioTrack?: string;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

type QueryRecord = Record<string, string | number | boolean | undefined>;

function toQuery(params?: MovieQueryParams): QueryRecord {
  return {
    page: params?.page,
    limit: params?.limit,
    type: params?.type,
    genreId: params?.genreId,
    year: params?.year,
    country: params?.country,
    ageRating: params?.ageRating,
    quality: params?.quality,
    audioTrack: params?.audioTrack,
    search: params?.search,
    sortBy: params?.sortBy ?? 'createdAt',
    sortDir: params?.sortDir ?? 'desc',
  };
}

export const movieService = {
  /** Ba khối phim nổi bật cho trang chủ: mới nhất, thịnh hành, điểm cao. */
  async getFeaturedMovies(limits?: {
    hero?: number;
    trending?: number;
    topRated?: number;
    type?: string;
    signal?: AbortSignal;
  }): Promise<FeaturedMovies> {
    const data = await fetchClient.get<FeaturedMoviesDto>(
      '/movies/featured',
      {
        heroLimit: limits?.hero ?? 10,
        trendingLimit: limits?.trending ?? 10,
        topRatedLimit: limits?.topRated ?? 10,
        type: limits?.type,
      },
      { signal: limits?.signal }
    );

    return {
      hero: (data?.hero ?? []).map(mapMovie),
      trending: (data?.trending ?? []).map(mapMovie),
      topRated: (data?.topRated ?? []).map(mapMovie),
    };
  },

  /** Danh sách phim có lọc và phân trang. Mặc định mới nhất trước. */
  async getMovies(params?: MovieQueryParams, signal?: AbortSignal): Promise<{
    movies: Movie[];
    total: number;
    totalPages: number;
    page: number;
  }> {
    const response = await fetchClient.get<PageResult<MovieDto>>(
      '/movies',
      toQuery(params),
      { signal }
    );

    const data = response.items ?? [];
    return {
      movies: data.map(mapMovie),
      total: response.totalItems ?? data.length,
      totalPages: response.totalPages ?? 1,
      page: response.page ?? params?.page ?? 1,
    };
  },

  async getMovieBySlug(slug: string, signal?: AbortSignal): Promise<Movie | null> {
    const response = await fetchClient.get<MovieDetailDto>(
      `/movies/${encodeURIComponent(slug)}`,
      undefined,
      { signal },
    );
    return response ? mapMovie(response) : null;
  },

  /** Phim tương tự / liên quan theo slug hiện tại. */
  async getRelatedMovies(slug: string, limit = 6, signal?: AbortSignal): Promise<Movie[]> {
    const response = await fetchClient.get<MovieDto[]>(
      `/movies/${slug}/related`,
      { limit },
      { signal }
    );
    return (response ?? []).map(mapMovie);
  },

  /** Lấy phim mới nhất thuộc bất kỳ thể loại nào của phim hiện tại. */
  async getNewestRelatedMovies(genreIds: string[], currentMovieId: string | number, limit = 8, signal?: AbortSignal): Promise<Movie[]> {
    const ids = [...new Set(genreIds.filter(Boolean))];
    if (!ids.length) return [];
    const lists = await Promise.all(ids.map((genreId) =>
      this.getMovies({ genreId, page: 1, limit, sortBy: 'createdAt', sortDir: 'desc' }, signal),
    ));
    const unique = new Map<string, Movie>();
    lists.flatMap((result) => result.movies).forEach((item) => {
      if (String(item.id) !== String(currentMovieId)) unique.set(String(item.id), item);
    });
    return [...unique.values()]
      .sort((a, b) => (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0))
      .slice(0, limit);
  },

  /** Danh sách thể loại để dựng bộ lọc. */
  async getGenres(): Promise<GenreDto[]> {
    const genres: GenreDto[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const response = await fetchClient.get<PageResult<GenreDto>>('/genres', {
        page,
        limit: 50,
        sortBy: 'name',
        sortDir: 'asc',
      });
      genres.push(...(response.items ?? []));
      totalPages = response.totalPages ?? 1;
      page += 1;
    } while (page <= totalPages);
    return genres;
  },

  async getEpisodes(slug: string, signal?: AbortSignal): Promise<PublicEpisodeDto[]> {
    const episodes: PublicEpisodeDto[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const response = await fetchClient.get<PageResult<PublicEpisodeDto>>(
        `/movies/${encodeURIComponent(slug)}/episodes`, { page, limit: 50, sortBy: 'episodeNumber', sortDir: 'asc' }, { signal }
      );
      episodes.push(...(response.items ?? []));
      totalPages = response.totalPages ?? 1;
      page += 1;
    } while (page <= totalPages);
    return episodes;
  },
};
