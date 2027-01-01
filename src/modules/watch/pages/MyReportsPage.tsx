import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { useAuthModal } from '../../auth/context/AuthModalContext';
import { reportService, type ReportDto, type ReportSortField } from '../services/reportService';
import { usePageMeta } from '../../../utils/usePageMeta';
import { subscribeAuthChanged } from '../../../utils/authEvents';
import { getErrorPresentation } from '../../../api/errorPresentation';
import { env } from '../../../config/env';
import { ROUTES } from '../../../config/routes.config';

const statusText: Record<string, string> = {
  PENDING: 'Đang chờ xử lý',
  REVIEWING: 'Đang xem xét',
  RESOLVED: 'Đã xử lý',
  REJECTED: 'Đã từ chối',
};

const statusClass: Record<string, string> = {
  PENDING: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300',
  REVIEWING: 'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-500/40 dark:bg-violet-500/10 dark:text-violet-300',
  RESOLVED: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300',
  REJECTED: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300',
};

const targetText: Record<string, string> = {
  MOVIE: 'Phim',
  COMMENT: 'Bình luận',
  USER: 'Người dùng',
};

const reasonText: Record<string, string> = {
  SPAM: 'Nội dung rác',
  INAPPROPRIATE: 'Nội dung không phù hợp',
  COPYRIGHT: 'Bản quyền',
  BROKEN_CONTENT: 'Phim bị lỗi',
  OTHER: 'Lý do khác',
};

export function MyReportsPage() {
  usePageMeta(`Báo lỗi đã gửi | ${env.appName}`, 'Theo dõi trạng thái các báo lỗi đã gửi.', ROUTES.REPORTS);
  const { openLogin } = useAuthModal();
  const [authenticated, setAuthenticated] = useState(() => !!localStorage.getItem('accessToken'));
  useEffect(() => subscribeAuthChanged(() => setAuthenticated(!!localStorage.getItem('accessToken'))), []);

  const [items, setItems] = useState<ReportDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState<ReportSortField>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!authenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    reportService
      .mine(page, 10, sortBy, sortDir)
      .then((result) => {
        if (active) {
          setItems(result.items ?? []);
          setTotalPages(Math.max(1, result.totalPages ?? 1));
        }
      })
      .catch((err) => {
        if (active) {
          setError(getErrorPresentation(err, 'Không tải được danh sách báo lỗi.').message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authenticated, page, sortBy, sortDir, refresh]);

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Báo lỗi đã gửi</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Theo dõi trạng thái xử lý và phản hồi từ đội ngũ kiểm duyệt.
          </p>
        </div>
        {authenticated && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span>Sắp xếp:</span>
              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value as ReportSortField);
                  setPage(1);
                }}
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-slate-900 dark:border-[#162038] dark:bg-[#0d1224] dark:text-white"
              >
                <option value="createdAt">Ngày gửi</option>
                <option value="status">Trạng thái</option>
              </select>
            </label>
            <select
              aria-label="Thứ tự sắp xếp"
              value={sortDir}
              onChange={(event) => {
                setSortDir(event.target.value as 'asc' | 'desc');
                setPage(1);
              }}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-slate-900 dark:border-[#162038] dark:bg-[#0d1224] dark:text-white"
            >
              <option value="desc">Giảm dần</option>
              <option value="asc">Tăng dần</option>
            </select>
          </div>
        )}
      </div>

      {!authenticated ? (
        <div className="rounded-2xl border border-slate-200 p-6 dark:border-[#162038]">
          <p className="mb-3 text-sm text-slate-700 dark:text-slate-300">Đăng nhập để xem các báo lỗi của bạn.</p>
          <Button onClick={openLogin}>Đăng nhập</Button>
        </div>
      ) : loading ? (
        <p role="status" className="py-8 text-slate-600 dark:text-slate-300">Đang tải báo lỗi…</p>
      ) : error ? (
        <p role="alert" className="py-8 text-rose-600 dark:text-rose-300">
          {error}{' '}
          <button type="button" className="underline" onClick={() => setRefresh((value) => value + 1)}>
            Thử lại
          </button>
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 p-6 text-slate-600 dark:border-[#162038] dark:text-slate-300">
          Bạn chưa gửi báo lỗi nào.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-[#162038] dark:border-[#162038] dark:bg-[#0d1224]">
            {items.map((item) => (
              <li key={item.id} className="space-y-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800 dark:border-cyan-500/35 dark:bg-cyan-500/10 dark:text-cyan-300">
                      {targetText[item.targetType] || item.targetType}
                    </span>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {reasonText[item.reason] || item.reason}
                    </p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass[item.status] || 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'}`}>
                    {statusText[item.status] || item.status}
                  </span>
                </div>

                {item.description && (
                  <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{item.description}</p>
                )}

                {item.adminNote && (
                  <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3 text-sm dark:border-violet-500/30 dark:bg-violet-500/10">
                    <p className="text-xs font-semibold text-violet-700 dark:text-violet-300">Phản hồi từ quản trị viên</p>
                    <p className="mt-1 whitespace-pre-wrap text-slate-800 dark:text-slate-200">{item.adminNote}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <time>Gửi lúc: {new Date(item.createdAt).toLocaleString('vi-VN')}</time>
                  {item.resolvedAt && (
                    <time>Xử lý lúc: {new Date(item.resolvedAt).toLocaleString('vi-VN')}</time>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <nav aria-label="Phân trang báo lỗi" className="flex items-center justify-center gap-3">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Trước
              </Button>
              <span className="text-sm text-slate-700 dark:text-slate-300">
                Trang {page}/{totalPages}
              </span>
              <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                Sau
              </Button>
            </nav>
          )}
        </>
      )}
    </main>
  );
}
