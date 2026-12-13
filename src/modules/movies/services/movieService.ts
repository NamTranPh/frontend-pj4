import { fetchClient, type PageResult } from '../../../api/fetchClient';
import {
  FeaturedMovies,
  FeaturedMoviesDto,
  GenreDto,
  Movie,
  MovieDetailDto,
  MovieDto,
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
  }): Promise<FeaturedMovies> {
    const data = await fetchClient.get<FeaturedMoviesDto>(
      '/movies/featured',
      {
        heroLimit: limits?.hero ?? 10,
        trendingLimit: limits?.trending ?? 10,
        topRatedLimit: limits?.topRated ?? 10,
      }
    );

    return {
      hero: (data?.hero ?? []).map(mapMovie),
      trending: (data?.trending ?? []).map(mapMovie),
      topRated: (data?.topRated ?? []).map(mapMovie),
    };
  },

  /** Danh sách phim có lọc và phân trang. Mặc định mới nhất trước. */
  async getMovies(params?: MovieQueryParams): Promise<{
    movies: Movie[];
    total: number;
    totalPages: number;
  }> {
    const response = await fetchClient.get<PageResult<MovieDto>>(
      '/movies',
      toQuery(params)
    );

    const data = response.items ?? [];
    return {
      movies: data.map(mapMovie),
      total: response.totalItems ?? data.length,
      totalPages: response.totalPages ?? 1,
    };
  },

  async getMovieBySlug(slug: string): Promise<Movie | null> {
    const response = await fetchClient.get<MovieDetailDto>(
      `/movies/${slug}`
    );
    return response ? mapMovie(response) : null;
  },

  /** Phim tương tự / liên quan theo slug hiện tại. */
  async getRelatedMovies(slug: string, limit = 6): Promise<Movie[]> {
    const response = await fetchClient.get<MovieDto[]>(
      `/movies/${slug}/related`,
      { limit }
    );
    return (response ?? []).map(mapMovie);
  },

  /** Danh sách thể loại để dựng bộ lọc. */
  async getGenres(): Promise<GenreDto[]> {
    const response = await fetchClient.get<GenreDto[]>('/genres', {
      limit: 50,
      sortBy: 'name',
      sortDir: 'asc',
    });
    return response ?? [];
  },
};
