import { ROUTES, routeTo } from "../../../config/routes.config";
import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  History,
  Play,
  Trash2,
  Clock,
  Film,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { showToast, showConfirmDialog } from "../../../utils/alert";
import { historyService } from "../services/historyService";
import type { WatchHistoryDto } from "../types/history.types";
import { ApiError } from "../../../api/fetchClient";
import { useAuthModal } from "../../auth/context/AuthModalContext";
import { subscribeAuthChanged } from "../../../utils/authEvents";
import { clampProgress } from "../../../utils/moviePresentation";

const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

export const HistoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [historyItems, setHistoryItems] = useState<WatchHistoryDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem("accessToken"),
  );
  const { openLogin } = useAuthModal();
  useEffect(
    () =>
      subscribeAuthChanged(() =>
        setIsAuthenticated(!!localStorage.getItem("accessToken")),
      ),
    [],
  );

  const loadHistory = async () => {
    if (!isAuthenticated) {
      setHistoryItems([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const response = await historyService.list(page);
      if (page > 1 && (response.items ?? []).length === 0) {
        setSearchParams({ page: String(page - 1) }, { replace: true });
        return;
      }
      setHistoryItems(response.items ?? []);
      setTotalPages(response.totalPages ?? 1);
      setLoadError(false);
    } catch (error) {
      setHistoryItems([]);
      setLoadError(error instanceof ApiError);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
  }, [isAuthenticated, page]);

  const handleClearAll = async () => {
    if (historyItems.length === 0) return;

    const res = await showConfirmDialog({
      title: "Xóa Sạch Lịch Sử Xem Phim?",
      text: "Toàn bộ tiến độ xem dở và danh sách phim bạn đã xem sẽ bị xóa hoàn toàn. Bạn có chắc chắn muốn xóa?",
      confirmText: "Xóa Sạch",
      cancelText: "Giữ Lại",
      icon: "warning",
    });

    if (res.isConfirmed) {
      try {
        await historyService.clear();
        setHistoryItems([]);
        setTotalPages(1);
        setSearchParams({}, { replace: true });
        showToast.success("Đã xóa lịch sử xem.");
      } catch {
        showToast.error("Không xóa được lịch sử xem. Vui lòng thử lại.");
      }
    }
  };

  const handleRemoveItem = async (
    e: React.MouseEvent,
    id: string | number,
    title: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const res = await showConfirmDialog({
      title: "Xóa Phim Này Khỏi Lịch Sử?",
      text: `Tiến độ xem của "${title}" sẽ bị gỡ khỏi lịch sử.`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      icon: "warning",
    });

    if (res.isConfirmed) {
      try {
        await historyService.remove(String(id));
        await loadHistory();
        showToast.info("Đã xóa phim khỏi lịch sử xem.");
      } catch {
        showToast.error(
          "Không xóa được phim khỏi lịch sử xem. Vui lòng thử lại.",
        );
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header & Tiêu Đề */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 dark:border-[#162038] pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex items-center justify-center text-[#00A6FF] dark:text-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.3)]">
              <History size={20} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                Lịch Sử & Tiếp Tục Xem
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Lưu trữ tiến độ phát tự động — Chọn để tiếp tục xem từ phút bạn
                tạm dừng
              </p>
            </div>
          </div>
        </div>

        {/* Nút Thao Tác Nhanh */}
        {historyItems.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleClearAll}
              className="min-h-[40px] px-4 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Trash2 size={14} />
              <span>Xóa Lịch Sử</span>
            </Button>
            <Link to={ROUTES.MOVIES}>
              <Button
                variant="primary"
                className="min-h-[40px] px-4 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer"
              >
                <span>Khám Phá Phim Mới</span>
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Danh Sách Lịch Sử Hoặc Empty State */}
      {!isAuthenticated ? (
        <div className="rounded-2xl border border-slate-200 dark:border-[#162038] p-8 text-center space-y-3">
          <p className="text-slate-600 dark:text-slate-300">
            Đăng nhập để xem lịch sử và tiếp tục xem phim.
          </p>
          <Button variant="primary" onClick={openLogin}>
            Đăng nhập
          </Button>
        </div>
      ) : (
        <>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800/60 animate-pulse border border-slate-300 dark:border-slate-700/40"
                />
              ))}
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-300 dark:border-rose-500/40 p-8 text-center space-y-3"
            >
              <p className="text-rose-700 dark:text-rose-300">
                Không tải được lịch sử xem.
              </p>
              <Button variant="outline" onClick={() => void loadHistory()}>
                Thử lại
              </Button>
            </div>
          ) : historyItems.length === 0 ? (
            <EmptyState
              icon={
                <History size={38} className="text-[#00F0FF] animate-pulse" />
              }
              title="Lịch Sử Xem Đang Trống"
              description="Bạn chưa xem bộ phim nào gần đây hoặc đã làm sạch lịch sử. Hãy bật ngay một siêu phẩm bom tấn để tự động lưu tiến độ xem tại đây!"
              actionLabel="Khám Phá Phim Đề Cử"
              linkTo={ROUTES.MOVIES}
              secondaryLabel="Về Trang Chủ"
              secondaryLinkTo={ROUTES.ROOT}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {historyItems.map((item) => {
                const progressPercent = clampProgress(item.progress);
                const isCompleted = item.isCompleted === true;

                return (
                  <div
                    key={item.id}
                    className="group relative flex flex-col rounded-2xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] hover:border-[#00F0FF]/40 shadow-sm hover:shadow-[0_0_25px_rgba(0,240,255,0.2)] overflow-hidden transition-all duration-300"
                  >
                    {/* Khung Poster / Thumbnail 16:9 */}
                    <div className="relative aspect-16/9 w-full overflow-hidden bg-black">
                      <img
                        src={item.posterUrl}
                        alt={item.movieTitle}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#070913] via-black/40 to-transparent" />

                      {/* Nút Play Nổi Bật Trên Ảnh */}
                      <Link
                        to={routeTo.watch(item.movieSlug)}
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40"
                      >
                        <div className="w-12 h-12 rounded-full bg-[#00F0FF] text-[#070913] flex items-center justify-center shadow-[0_0_20px_#00F0FF] transform scale-75 group-hover:scale-100 transition-transform duration-300">
                          <Play size={20} className="fill-[#070913] ml-0.5" />
                        </div>
                      </Link>

                      {/* Badges góc trên */}
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        {item.episodeNumber ? (
                          <Badge variant="cyan">Tập {item.episodeNumber}</Badge>
                        ) : (
                          <Badge variant="cyan">Bản Đầy Đủ</Badge>
                        )}
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/90 text-white text-[10px] font-bold">
                            <CheckCircle2 size={10} /> Đã xem xong
                          </span>
                        )}
                      </div>

                      {/* Nút Xóa Nhanh */}
                      <button
                        type="button"
                        onClick={(e) =>
                          handleRemoveItem(e, item.id, item.movieTitle)
                        }
                        className="absolute top-2.5 right-2.5 min-w-11 min-h-11 rounded-xl bg-black/60 hover:bg-rose-600 text-slate-300 hover:text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer opacity-80 hover:opacity-100"
                        title="Xóa khỏi lịch sử"
                        aria-label={`Xóa ${item.movieTitle} khỏi lịch sử`}
                      >
                        <Trash2 size={14} />
                      </button>

                      {/* THANH TIẾN TRÌNH XEM DỞ NEON CYAN #00F0FF */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-900/80"
                        role="progressbar"
                        aria-label={`Tiến độ xem ${item.movieTitle}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progressPercent}
                      >
                        <div
                          style={{ width: `${progressPercent}%` }}
                          className="watch-progress-fill h-full transition-all duration-300"
                        />
                      </div>
                    </div>

                    {/* Nội Dung Thông Tin */}
                    <div className="p-4 flex flex-col justify-between flex-1 space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-[#00A6FF] dark:group-hover:text-[#00F0FF] transition-colors">
                          {item.movieTitle}
                        </h3>
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                          <span className="flex items-center gap-1 font-mono text-[11px] text-[#00A6FF] dark:text-[#00F0FF]">
                            <Clock size={12} />
                            {formatDuration(item.lastPosition)} /{" "}
                            {formatDuration(item.totalDuration)} (
                            {progressPercent.toLocaleString("vi-VN", {
                              maximumFractionDigits: 2,
                            })}
                            %)
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(item.watchedAt).toLocaleString("vi-VN")}
                          </span>
                        </div>
                      </div>

                      {/* Nút Tiếp Tục Xem */}
                      <Link to={routeTo.watch(item.movieSlug)}>
                        <Button
                          variant="primary"
                          className="w-full min-h-[38px] text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,240,255,0.25)] hover:shadow-[0_0_20px_rgba(0,240,255,0.45)] cursor-pointer"
                        >
                          <Play size={13} className="fill-current" />
                          <span>
                            Tiếp Tục Xem Từ Phút{" "}
                            {Math.floor(item.lastPosition / 60)}
                          </span>
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {!isLoading && !loadError && totalPages > 1 && (
            <nav
              aria-label="Phân trang lịch sử xem"
              className="flex items-center justify-center gap-3 pt-5"
            >
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setSearchParams({ page: String(page - 1) })}
              >
                Trang trước
              </Button>
              <span className="text-sm text-slate-600 dark:text-slate-300">
                Trang {page}/{totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setSearchParams({ page: String(page + 1) })}
              >
                Trang sau
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
};
