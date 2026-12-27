import { AgeRating, MovieType, VideoQuality } from '../../../types/common.types';

export interface CastMember {
  name: string;
  character: string;
  avatarUrl?: string;
}

/** Thể loại trả về từ backend (`GenreResult`). */
export interface GenreDto {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  status?: string;
}

export interface MovieActorDto {
  actorId?: string;
  name: string;
  originalName?: string;
  avatarUrl?: string;
  nationality?: string;
  characterName?: string;
  orderIndex?: number;
}

export interface EpisodeDto {
  id: string;
  episodeNumber: number;
  title?: string;
  description?: string;
  duration?: number;
  thumbnailUrl?: string;
}

export interface PublicEpisodeDto extends Omit<EpisodeDto, 'id'> {
  id?: string;
  status?: string;
  airDate?: string;
}

/**
 * Khớp `MovieResult` của backend Spring Boot.
 *
 * <p>Lưu ý khác biệt với view model {@link Movie}:
 * `description` (không phải `synopsis`), `duration` (không phải `durationMinutes`),
 * `viewCount` (không phải `viewsCount`), `isPremium` (không phải `isVip`),
 * `genres` là mảng object, `videoQualities` là tập enum.
 */
export interface MovieDto {
  id: string;
  slug: string;
  title: string;
  originalTitle?: string;
  description?: string;
  releaseYear?: number;
  duration?: number;
  director?: string;
  movieActors?: MovieActorDto[];
  country?: string;
  language?: string;
  trailerUrl?: string;
  posterUrl?: string;
  backdropUrl?: string;
  movieType: MovieType;
  totalEpisodes?: number;
  status?: string;
  visibility?: string;
  isPremium?: boolean;
  isFeatured?: boolean;
  ageRating: AgeRating;
  videoQualities?: VideoQuality[] | string;
  audioTracks?: string[] | string;
  rating?: number | string;
  ratingCount?: number;
  commentCount?: number;
  viewCount?: number;
  genres?: GenreDto[];
  createdAt?: string;
  updatedAt?: string;
}

/** Khớp `MovieDetailResult` (MovieResult + các trường chi tiết). */
export interface MovieDetailDto extends MovieDto {
  rawFileKey?: string;
  masterPlaylistKey?: string;
  episodes?: EpisodeDto[];
  createdByName?: string;
  isFavorite?: boolean | null;
}

/** Khớp `FeaturedMoviesResult` của backend. */
export interface FeaturedMoviesDto {
  hero: MovieDto[];
  trending: MovieDto[];
  topRated: MovieDto[];
}

/** View model dùng trong toàn bộ UI. */
export interface Movie {
  id: number | string;
  title: string;
  originalTitle?: string;
  slug: string;
  synopsis: string;
  posterUrl: string;
  backdropUrl: string;
  videoUrl?: string;
  movieType: MovieType;
  ageRating: AgeRating;
  quality: VideoQuality;
  releaseYear: number;
  durationMinutes?: number;
  totalEpisodes?: number;
  currentEpisode?: number;
  rating: number;
  viewsCount?: number;
  genres: string[];
  genreIds: string[];
  country?: string;
  createdAt?: string;
  isVip?: boolean;
  director?: string;
  cast?: CastMember[];
}

export interface FeaturedMovies {
  hero: Movie[];
  trending: Movie[];
  topRated: Movie[];
}

const QUALITY_ORDER: VideoQuality[] = ['FOUR_K', 'FULL_HD', 'HD'];

function normalizeQualities(input: VideoQuality[] | string | undefined): VideoQuality[] {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  return input
    .split(',')
    .map((value) => value.trim())
    .filter((value): value is VideoQuality =>
      QUALITY_ORDER.includes(value as VideoQuality)
    );
}

function pickQuality(qualities: VideoQuality[]): VideoQuality {
  return QUALITY_ORDER.find((quality) => qualities.includes(quality)) ?? 'HD';
}

/** Chuyển DTO của backend sang view model dùng trong UI. */
export function mapMovie(dto: MovieDto): Movie {
  const qualities = normalizeQualities(dto.videoQualities);

  return {
    id: dto.id,
    title: dto.title,
    originalTitle: dto.originalTitle,
    slug: dto.slug,
    synopsis: dto.description ?? '',
    posterUrl: dto.posterUrl ?? '',
    backdropUrl: dto.backdropUrl ?? '',
    videoUrl: dto.trailerUrl,
    movieType: dto.movieType,
    ageRating: dto.ageRating,
    quality: pickQuality(qualities),
    releaseYear: dto.releaseYear ?? 0,
    durationMinutes: dto.duration,
    totalEpisodes: dto.totalEpisodes,
    rating: dto.rating != null ? Number(dto.rating) : 0,
    viewsCount: dto.viewCount,
    genres: dto.genres?.map((genre) => genre.name) ?? [],
    genreIds: dto.genres?.map((genre) => genre.id) ?? [],
    country: dto.country,
    createdAt: dto.createdAt,
    isVip: dto.isPremium ?? false,
    director: dto.director,
    cast: dto.movieActors?.map((actor) => ({
      name: actor.name,
      character: actor.characterName ?? '',
      avatarUrl: actor.avatarUrl,
    })),
  };
}
