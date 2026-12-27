import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { useAuthModal } from '../../auth/context/AuthModalContext';
import { reportService, type ReportDto } from '../services/reportService';
import { usePageMeta } from '../../../utils/usePageMeta';
import { subscribeAuthChanged } from '../../../utils/authEvents';

const statusText: Record<string, string> = { PENDING: 'Đang chờ xử lý', REVIEWING: 'Đang xem xét', RESOLVED: 'Đã xử lý', REJECTED: 'Đã từ chối' };
const reasonText: Record<string, string> = { SPAM: 'Nội dung rác', INAPPROPRIATE: 'Nội dung không phù hợp', COPYRIGHT: 'Bản quyền', BROKEN_CONTENT: 'Phim bị lỗi', OTHER: 'Lý do khác' };

export function MyReportsPage() {
  usePageMeta('Báo lỗi đã gửi | FUSEFLIX', 'Theo dõi trạng thái các báo lỗi đã gửi.', '/reports');
  const { openLogin } = useAuthModal();
  const [authenticated, setAuthenticated] = useState(() => !!localStorage.getItem('accessToken'));
  useEffect(() => subscribeAuthChanged(() => setAuthenticated(!!localStorage.getItem('accessToken'))), []);
  const [items, setItems] = useState<ReportDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => { if (!authenticated) { setLoading(false); return; } let active = true; reportService.mine(page).then((result) => { if (active) { setItems(result.items); setTotalPages(result.totalPages); setError(false); } }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [authenticated, page, refresh]);
  return <main className="mx-auto max-w-4xl space-y-5 px-4 py-8"><h1 className="text-3xl font-bold text-slate-900 dark:text-white">Báo lỗi đã gửi</h1>{!authenticated ? <div className="rounded-2xl border border-slate-200 p-6 dark:border-[#162038]"><p className="mb-3 text-sm text-slate-700 dark:text-slate-300">Đăng nhập để xem các báo lỗi của bạn.</p><Button onClick={openLogin}>Đăng nhập</Button></div> : loading ? <p role="status" className="py-8 text-slate-600 dark:text-slate-300">Đang tải báo lỗi…</p> : error ? <p role="alert" className="py-8 text-rose-600 dark:text-rose-300">Không tải được báo lỗi. <button type="button" className="underline" onClick={() => { setLoading(true); setRefresh((value) => value + 1); }}>Thử lại</button></p> : items.length === 0 ? <p className="rounded-2xl border border-slate-200 p-6 text-slate-600 dark:border-[#162038] dark:text-slate-300">Bạn chưa gửi báo lỗi nào.</p> : <><ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-[#162038] dark:border-[#162038] dark:bg-[#0d1224]">{items.map((item) => <li key={item.id} className="p-5"><div className="flex flex-wrap justify-between gap-2"><p className="font-semibold text-slate-900 dark:text-white">{reasonText[item.reason] || item.reason}</p><span className="text-sm text-sky-700 dark:text-cyan-300">{statusText[item.status] || item.status}</span></div>{item.description && <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{item.description}</p>}<time className="text-xs text-slate-500 dark:text-slate-400">{new Date(item.createdAt).toLocaleString('vi-VN')}</time></li>)}</ul>{totalPages > 1 && <nav aria-label="Phân trang báo lỗi" className="flex items-center justify-center gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => { setLoading(true); setPage(page - 1); }}>Trước</Button><span className="text-sm">Trang {page}/{totalPages}</span><Button variant="outline" disabled={page >= totalPages} onClick={() => { setLoading(true); setPage(page + 1); }}>Sau</Button></nav>}</>}</main>;
}
