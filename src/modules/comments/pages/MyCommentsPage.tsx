import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquare, Trash2, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useAuthModal } from '../../auth/context/AuthModalContext';
import { commentService, type MyCommentDto } from '../../watch/services/commentService';
import { subscribeAuthChanged } from '../../../utils/authEvents';
import { getErrorPresentation } from '../../../api/errorPresentation';
import { usePageMeta } from '../../../utils/usePageMeta';
import { env } from '../../../config/env';
import { ROUTES, routeTo } from '../../../config/routes.config';

export default function MyCommentsPage() {
  usePageMeta(`Bình luận của tôi | ${env.appName}`, 'Theo dõi bình luận và lý do kiểm duyệt.', ROUTES.MY_COMMENTS);
  const { openLogin } = useAuthModal();
  const [params] = useSearchParams();
  const focusedId = params.get('commentId');
  const [authenticated, setAuthenticated] = useState(() => !!localStorage.getItem('accessToken'));
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MyCommentDto[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<MyCommentDto | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => subscribeAuthChanged(() => setAuthenticated(!!localStorage.getItem('accessToken'))), []);
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);
  useEffect(() => {
    if (!authenticated) { setLoading(false); return; }
    const controller = new AbortController();
    commentService.mine(page, 10, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setItems(result.items);
      setTotalPages(result.totalPages);
      setError('');
    }).catch(cause => {
      if (!controller.signal.aborted) setError(getErrorPresentation(cause, 'Không thể tải bình luận.').message ?? 'Không thể tải bình luận.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [authenticated, page, revision]);

  const remove = async (item: MyCommentDto) => {
    if (!window.confirm('Xóa bình luận này và toàn bộ câu trả lời bên dưới?')) return;
    setBusyId(item.id);
    try {
      await commentService.remove(item.id);
      setSelected(null);
      setLoading(true);
      setRevision(value => value + 1);
    } catch (cause) {
      setError(getErrorPresentation(cause, 'Không thể xóa bình luận.').message ?? 'Không thể xóa bình luận.');
    } finally { setBusyId(null); }
  };

  return <main className="mx-auto max-w-4xl space-y-5 px-4 py-8 text-slate-900 dark:text-white">
    <div><h1 className="text-3xl font-bold">Bình luận của tôi</h1><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Theo dõi bình luận và lý do kiểm duyệt.</p></div>
    {!authenticated ? <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#263754] dark:bg-[#0d1224]"><p className="mb-3">Đăng nhập để xem bình luận của bạn.</p><Button onClick={openLogin}>Đăng nhập</Button></div> : <>
      {error && <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error} <button type="button" className="ml-2 underline" onClick={() => { setLoading(true); setRevision(value => value + 1); }}>Thử lại</button></div>}
      {loading ? <p role="status" className="py-8 text-sm">Đang tải bình luận…</p> : items.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-[#263754] dark:bg-[#0d1224]"><MessageSquare className="mx-auto mb-3 text-cyan-500" /><p>Bạn chưa có bình luận nào.</p></div> : <ul className="space-y-3">{items.map(item => <li key={item.id} id={`comment-${item.id}`} className={`rounded-2xl border bg-white p-5 shadow-sm dark:bg-[#10192b] ${focusedId === item.id ? 'border-cyan-500 ring-2 ring-cyan-500/20' : 'border-slate-200 dark:border-[#263754]'}`}>
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold">{item.movieSlug ? <Link className="text-cyan-700 hover:underline dark:text-cyan-300" to={routeTo.movie(item.movieSlug)}>{item.movieTitle || 'Phim'}</Link> : item.movieTitle || 'Phim'}</p><p className="text-xs text-slate-500 dark:text-slate-400">{item.episodeTitle ? `${item.episodeTitle} · ` : ''}{item.parentId ? 'Phản hồi · ' : ''}{new Date(item.createdAt).toLocaleString('vi-VN')}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.hiddenByParent || !item.isApproved ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'}`}>{item.hiddenByParent || !item.isApproved ? 'Đang ẩn' : 'Đang hiển thị'}</span></div>
        <p className="mt-4 line-clamp-2 whitespace-pre-wrap break-words text-sm">{item.content}</p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-[#263754]"><span>{item.likeCount} lượt thích</span><button type="button" onClick={() => setSelected(item)} className="rounded-lg px-3 py-1.5 font-semibold text-cyan-700 hover:bg-cyan-50 dark:text-cyan-300 dark:hover:bg-cyan-500/10">Xem chi tiết</button></div>
      </li>)}</ul>}
      {totalPages > 1 && <nav aria-label="Phân trang bình luận" className="flex items-center justify-center gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => { setPage(value => value - 1); setLoading(true); }}>Trước</Button><span className="text-sm">Trang {page}/{totalPages}</span><Button variant="outline" disabled={page >= totalPages} onClick={() => { setPage(value => value + 1); setLoading(true); }}>Sau</Button></nav>}
    </>}
    {selected && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/65" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="comment-detail-title" className="h-full w-full max-w-lg overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-2xl dark:border-[#263754] dark:bg-[#10192b] sm:p-7">
        <div className="flex items-start justify-between gap-4"><div><h2 id="comment-detail-title" className="text-xl font-bold">Chi tiết bình luận</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{selected.movieTitle}{selected.episodeTitle ? ` · ${selected.episodeTitle}` : ''}</p></div><button type="button" aria-label="Đóng chi tiết" onClick={() => setSelected(null)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/10"><X size={20} /></button></div>
        <p className="mt-6 whitespace-pre-wrap break-words text-sm leading-7">{selected.content}</p>
        <dl className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-[#263754]"><div><dt className="text-slate-500 dark:text-slate-400">Trạng thái</dt><dd>{selected.hiddenByParent || !selected.isApproved ? 'Đang ẩn' : 'Đang hiển thị'}</dd></div>{selected.episodeNumber != null && <div><dt className="text-slate-500 dark:text-slate-400">Tập phim</dt><dd>Tập {selected.episodeNumber}</dd></div>}{selected.parentId && <div><dt className="text-slate-500 dark:text-slate-400">Loại bình luận</dt><dd>Phản hồi</dd></div>}<div><dt className="text-slate-500 dark:text-slate-400">Lượt thích</dt><dd>{selected.likeCount}</dd></div><div><dt className="text-slate-500 dark:text-slate-400">Đăng lúc</dt><dd>{new Date(selected.createdAt).toLocaleString('vi-VN')}</dd></div>{selected.updatedAt && <div><dt className="text-slate-500 dark:text-slate-400">Cập nhật lúc</dt><dd>{new Date(selected.updatedAt).toLocaleString('vi-VN')}</dd></div>}</dl>
        {!selected.isApproved && selected.moderationReason && <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"><strong>Lý do ẩn:</strong> <span className="whitespace-pre-wrap">{selected.moderationReason}</span></div>}
        {selected.hiddenByParent && <p className="mt-5 rounded-xl bg-slate-100 p-4 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-300">Bình luận này không hiển thị vì bình luận cha đã bị ẩn.</p>}
        <div className="mt-6 flex flex-wrap gap-3">{selected.movieSlug && <Link to={routeTo.movie(selected.movieSlug)} className="rounded-lg border border-cyan-300 px-3 py-2 text-sm font-semibold text-cyan-700 dark:border-cyan-700 dark:text-cyan-300">Xem phim</Link>}<button type="button" disabled={busyId === selected.id} onClick={() => void remove(selected)} className="inline-flex items-center gap-2 rounded-lg border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-700 disabled:opacity-50 dark:border-rose-800 dark:text-rose-300"><Trash2 size={15} /> Xóa bình luận</button></div>
      </section>
    </div>}
  </main>;
}
