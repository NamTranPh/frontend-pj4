import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MovieFilterBar } from '../components/MovieFilterBar';
import { MovieCard } from '../components/MovieCard';
import { movieService } from '../services/movieService';
import { GenreDto, Movie } from '../types/movie.types';
import { Film } from 'lucide-react';
import { ApiError } from '../../../api/fetchClient';
import { Button } from '../../../components/ui/Button';
import { usePageMeta } from '../../../utils/usePageMeta';

export const MovieListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialGenreId = searchParams.get('genreId') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  usePageMeta('Danh sách phim | FUSEFLIX', 'Tìm phim lẻ, phim bộ và lọc theo thể loại trên FUSEFLIX.', '/movies');

  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedGenreId, setSelectedGenreId] = useState<string>(initialGenreId);
  const [genres, setGenres] = useState<GenreDto[]>([]);
  const [genresError, setGenresError] = useState(false);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [loadError, setLoadError] = useState(false);
  const [searchDraft, setSearchDraft] = useState(initialSearch);

  useEffect(() => {
    setSelectedType(searchParams.get('type') || '');
    setSelectedGenreId(searchParams.get('genreId') || '');
    setSearchDraft(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchDraft.trim() === (searchParams.get('search') || '')) return;
      const next = new URLSearchParams(searchParams);
      if (searchDraft.trim()) next.set('search', searchDraft.trim()); else next.delete('search');
      next.delete('page');
      setSearchParams(next, { replace: true });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchDraft]);

  const loadGenres = () => { void movieService.getGenres().then((result) => { setGenres(result); setGenresError(false); }).catch(() => setGenresError(true)); };
  useEffect(() => { loadGenres(); }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchList = async () => {
      setLoading(true);
      try {
        const res = await movieService.getMovies({
          type: selectedType || undefined,
          genreId: selectedGenreId || undefined,
          search: initialSearch || undefined,
          year: Number(searchParams.get('year')) || undefined,
          country: searchParams.get('country') || undefined,
          ageRating: searchParams.get('ageRating') || undefined,
          quality: searchParams.get('quality') || undefined,
          audioTrack: searchParams.get('audioTrack') || undefined,
          sortBy: searchParams.get('sortBy') || undefined,
          sortDir: searchParams.get('sortDir') === 'asc' ? 'asc' : 'desc',
          page,
          limit: 24,
        }, controller.signal);
        if (controller.signal.aborted) return;
        setMovies(res.movies);
        setTotalPages(res.totalPages);
        setLoadError(false);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error('Error fetching movie list:', err);
        setMovies([]);
        setLoadError(err instanceof ApiError);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchList();
    return () => controller.abort();
  }, [searchParams]);

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.delete('page');
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    setSearchParams(next);
  };

  const handleSelectType = (type: string) => {
    setSelectedType(type);
    updateParams({ type });
  };

  const handleSelectGenreId = (genreId: string) => {
    setSelectedGenreId(genreId);
    updateParams({ genreId });
  };

  const filterLabels: Record<string, string> = {
    type: "Định dạng",
    genreId: "Thể loại",
    year: "Năm",
    country: "Quốc gia",
    ageRating: "Độ tuổi",
    quality: "Chất lượng",
    audioTrack: "Âm thanh",
    sortBy: "Sắp xếp",
    sortDir: "Thứ tự",
  };
  const filterValues: Record<string, string> = {
    SINGLE: "Phim lẻ",
    SERIES: "Phim bộ",
    createdAt: "Mới cập nhật",
    title: "Tên phim",
    viewCount: "Lượt xem",
    rating: "Đánh giá",
    releaseYear: "Năm phát hành",
    asc: "Tăng dần",
    desc: "Giảm dần",
    FULL_HD: "Full HD",
    FOUR_K: "4K",
    VIETSUB: "Phụ đề tiếng Việt",
    DUBBED: "Lồng tiếng",
    VOICEOVER: "Thuyết minh",
    MULTI_AUDIO: "Đa ngôn ngữ",
    P: "Mọi lứa tuổi",
    K: "Dưới 13 tuổi, có phụ huynh",
    T13: "Từ 13 tuổi",
    T16: "Từ 16 tuổi",
    T18: "Từ 18 tuổi",
    C: "Cấm phổ biến",
  };
  const activeFilters = Array.from(searchParams.entries()).filter(
    ([key, value]) => key !== "page" && key !== "search" && Boolean(value) && filterLabels[key],
  );

  const normalizedType = selectedType.toUpperCase();
  const isTypedMoviePage = normalizedType === 'SINGLE' || normalizedType === 'SERIES';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Tiêu đề trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#162038] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Danh Sách Phim</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#00A6FF] dark:bg-[#00F0FF] shadow-sm dark:shadow-[0_0_10px_#00F0FF]" />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Khám phá kho tàng phim chiếu rạp và series đình đám chuẩn 4K HDR
          </p>
        </div>

        {initialSearch && (
          <div className="text-xs text-[#00A6FF] dark:text-[#00F0FF] bg-blue-50 dark:bg-[#00F0FF]/10 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-[#00F0FF]/30">
            Kết quả tìm kiếm cho: &ldquo;<span className="font-bold">{initialSearch}</span>&rdquo;
          </div>
        )}
        <label className="block w-full sm:w-80">
          <span className="sr-only">Tìm phim</span>
          <input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Tìm tên phim..." className="w-full min-h-11 px-4 rounded-xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A6FF] dark:focus-visible:ring-[#00F0FF]" />
        </label>
      </div>

      {/* Bộ lọc HUD */}
      {!isTypedMoviePage && (
        <MovieFilterBar
          genres={genres}
          selectedGenreId={selectedGenreId}
          onSelectGenreId={handleSelectGenreId}
          selectedType={selectedType}
          onSelectType={handleSelectType}
        />
      )}
      {genresError && <div role="alert" className="text-sm text-rose-600 dark:text-rose-300">Không tải được thể loại. <button type="button" onClick={loadGenres} className="font-semibold underline">Thử lại</button></div>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Bộ lọc phim">
        {([
          ['year', 'Năm phát hành', [['', 'Mọi năm'], ...Array.from({ length: 25 }, (_, index) => { const year = new Date().getFullYear() - index; return [String(year), String(year)]; })]],
          ['ageRating', 'Độ tuổi', [['', 'Mọi độ tuổi'], ['P', 'Mọi lứa tuổi'], ['K', 'Dưới 13 tuổi, có phụ huynh'], ['T13', 'Từ 13 tuổi'], ['T16', 'Từ 16 tuổi'], ['T18', 'Từ 18 tuổi'], ['C', 'Cấm phổ biến']]],
          ['quality', 'Chất lượng', [['', 'Mọi chất lượng'], ['HD', 'HD'], ['FULL_HD', 'Full HD'], ['FOUR_K', '4K']]],
          ['audioTrack', 'Âm thanh và phụ đề', [['', 'Tất cả'], ['VIETSUB', 'Phụ đề tiếng Việt'], ['DUBBED', 'Lồng tiếng'], ['VOICEOVER', 'Thuyết minh'], ['MULTI_AUDIO', 'Đa ngôn ngữ']]],
          ['sortBy', 'Sắp xếp', [['createdAt', 'Mới cập nhật'], ['title', 'Tên phim'], ['viewCount', 'Lượt xem'], ['rating', 'Đánh giá'], ['releaseYear', 'Năm phát hành']]],
          ['sortDir', 'Thứ tự', [['desc', 'Giảm dần'], ['asc', 'Tăng dần']]],
        ] as [string, string, string[][]][]).map(([key, label, options]) => (
          <label key={key} className="grid gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">{label}
            <select value={searchParams.get(key) || (key === 'sortBy' ? 'createdAt' : key === 'sortDir' ? 'desc' : '')} onChange={(event) => updateParams({ [key]: event.target.value })} className="min-h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-[#162038] dark:bg-[#0d1224] dark:text-white">
              {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
        ))}
        <label className="grid gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">Quốc gia
          <input key={searchParams.get('country') || ''} defaultValue={searchParams.get('country') || ''} onBlur={(event) => { if (event.target.value.trim() !== (searchParams.get('country') || '')) updateParams({ country: event.target.value.trim() }); }} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} placeholder="Nhập quốc gia" className="min-h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-[#162038] dark:bg-[#0d1224] dark:text-white" />
        </label>
        <Button variant="outline" className="self-end min-h-11" onClick={() => setSearchParams(new URLSearchParams())}>Xóa bộ lọc</Button>
      </div>
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Bộ lọc đang áp dụng">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Đang lọc:</span>
          {activeFilters.map(([key, rawValue]) => {
            const value = key === "genreId"
              ? genres.find((genre) => genre.id === rawValue)?.name ?? rawValue
              : filterValues[rawValue] ?? rawValue;
            return (
              <button
                key={key}
                type="button"
                aria-label={`Bỏ lọc ${filterLabels[key]}: ${value}`}
                onClick={() => updateParams({ [key]: "" })}
                className="min-h-10 rounded-full border border-sky-200 bg-sky-50 px-3 text-xs font-semibold text-sky-800 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-cyan-900 dark:bg-cyan-950/50 dark:text-cyan-200 dark:hover:bg-cyan-900/60"
              >
                {filterLabels[key]}: {value} <span aria-hidden="true">×</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Lưới Phim (Movie Grid) */}
      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-[#00A6FF] dark:border-[#00F0FF] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Đang đồng bộ danh mục...</span>
        </div>
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 p-8 text-center space-y-3">
          <p className="font-semibold text-rose-700 dark:text-rose-300">Không tải được danh sách phim.</p>
          <Button variant="outline" onClick={() => setSearchParams(new URLSearchParams(searchParams))}>Thử lại</Button>
        </div>
      ) : movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="h-64 flex flex-col items-center justify-center gap-3 text-center bg-white dark:bg-[#0d1224] rounded-2xl border border-slate-200 dark:border-[#162038] shadow-sm">
          <Film size={36} className="text-slate-400 dark:text-slate-500" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Không tìm thấy bộ phim phù hợp</p>
          <span className="text-xs text-slate-500 dark:text-slate-400">Hãy thử đổi thể loại hoặc từ khóa tìm kiếm</span>
        </div>
      )}
      {!loading && !loadError && totalPages > 1 && (
        <nav aria-label="Phân trang danh sách phim" className="flex items-center justify-center gap-3 pt-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => updateParams({ page: String(page - 1) })}>Trang trước</Button>
          <span aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">Trang {page} / {totalPages}</span>
          <Button variant="outline" disabled={page >= totalPages} onClick={() => updateParams({ page: String(page + 1) })}>Trang sau</Button>
        </nav>
      )}
    </div>
  );
};
