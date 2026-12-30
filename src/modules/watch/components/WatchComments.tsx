import { useEffect, useState } from 'react';
import { MessageCircle, MoreHorizontal, ThumbsUp } from 'lucide-react';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { accountService } from '../../account/services/accountService';
import { showConfirmDialog, showToast } from '../../../utils/alert';
import { commentService, type CommentDto } from '../services/commentService';
import { ReportViolationDialog } from './ReportViolationDialog';

interface WatchCommentsProps {
  movieSlug: string;
  isAuthenticated: boolean;
  openLogin: () => void;
}

function updateTree(items: CommentDto[], id: string, update: (item: CommentDto) => CommentDto): CommentDto[] {
  return items.map((item) => item.id === id
    ? update(item)
    : { ...item, replies: item.replies ? updateTree(item.replies, id, update) : [] });
}

export function WatchComments({ movieSlug, isAuthenticated, openLogin }: WatchCommentsProps) {
  const [comments, setComments] = useState<CommentDto[]>([]);
  const [totalComments, setTotalComments] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null);
  const [myUserId, setMyUserId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [violationCommentId, setViolationCommentId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    commentService.list(movieSlug, page, 20, undefined, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setComments(result.items ?? []);
        setTotalComments(result.totalItems ?? result.items?.length ?? 0);
        setTotalPages(result.totalPages ?? 1);
        if (page > 1 && !result.items?.length) setPage(page - 1);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [movieSlug, page, refresh]);

  useEffect(() => {
    if (!isAuthenticated) { setMyUserId(null); return; }
    let active = true;
    accountService.getMe().then((user) => { if (active) setMyUserId(user.id); }).catch(() => undefined);
    return () => { active = false; };
  }, [isAuthenticated]);

  const submitRoot = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isAuthenticated) { openLogin(); return; }
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const created = await commentService.create(movieSlug, content);
      setDraft('');
      setPage(1);
      setComments((items) => [created, ...items].slice(0, 20));
      setTotalComments((count) => count + 1);
      showToast.success('Đã gửi bình luận.');
      setRefresh((value) => value + 1);
    } catch {
      showToast.error('Không gửi được bình luận. Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  };

  const submitAction = async (id: string) => {
    const content = draft.trim();
    if (!content || busyCommentId) return;
    setBusyCommentId(id);
    try {
      if (editingId) await commentService.update(id, content);
      else await commentService.create(movieSlug, content, null, id);
      setEditingId(null);
      setReplyingTo(null);
      setDraft('');
      setRefresh((value) => value + 1);
      showToast.success(editingId ? 'Đã cập nhật bình luận.' : 'Đã gửi trả lời.');
    } catch {
      showToast.error('Không lưu được bình luận. Vui lòng thử lại.');
    } finally {
      setBusyCommentId(null);
    }
  };

  const remove = async (comment: CommentDto) => {
    const confirmation = await showConfirmDialog({ title: 'Xóa bình luận?', text: 'Bình luận và các trả lời bên dưới sẽ bị xóa.', confirmText: 'Xóa', cancelText: 'Giữ lại', icon: 'warning' });
    if (!confirmation.isConfirmed || busyCommentId) return;
    setBusyCommentId(comment.id);
    try {
      await commentService.remove(comment.id);
      if (!comment.parentId) setTotalComments((count) => Math.max(0, count - 1));
      setRefresh((value) => value + 1);
      showToast.success('Đã xóa bình luận.');
    } catch {
      showToast.error('Không xóa được bình luận. Vui lòng thử lại.');
    } finally {
      setBusyCommentId(null);
    }
  };

  const toggleLike = async (comment: CommentDto) => {
    if (!isAuthenticated) { openLogin(); return; }
    if (busyCommentId) return;
    setBusyCommentId(comment.id);
    setComments((items) => updateTree(items, comment.id, (item) => ({ ...item, isLiked: !comment.isLiked, likeCount: Math.max(0, item.likeCount + (comment.isLiked ? -1 : 1)) })));
    try {
      if (comment.isLiked) await commentService.unlike(comment.id);
      else await commentService.like(comment.id);
    } catch {
      setComments((items) => updateTree(items, comment.id, (item) => ({ ...item, isLiked: comment.isLiked, likeCount: Math.max(0, item.likeCount + (comment.isLiked ? 1 : -1)) })));
      showToast.error('Không cập nhật được lượt thích.');
    } finally {
      setBusyCommentId(null);
    }
  };

  const toggleReplies = (id: string) => setExpandedIds((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const closeMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.closest('details')?.removeAttribute('open');
  };

  const renderEditor = (id: string) => (editingId === id || replyingTo === id) ? (
    <form onSubmit={(event) => { event.preventDefault(); void submitAction(id); }} className="mt-3 space-y-2">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        {editingId === id ? 'Chỉnh sửa bình luận' : 'Trả lời bình luận'}
        <textarea autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:border-[#162038] dark:bg-[#070913] dark:text-white" />
      </label>
      <div className="flex justify-end gap-2"><Button type="button" variant="outline" className="min-h-11" onClick={() => { setEditingId(null); setReplyingTo(null); setDraft(''); }}>Hủy</Button><Button type="submit" className="min-h-11" disabled={!draft.trim() || busyCommentId !== null}>{busyCommentId ? 'Đang gửi…' : 'Gửi'}</Button></div>
    </form>
  ) : null;

  const renderComment = (comment: CommentDto, depth = 0): React.ReactNode => {
    const own = myUserId === comment.author?.id;
    const replies = comment.replies ?? [];
    const expanded = expandedIds.has(comment.id);
    return (
      <article key={comment.id} className={`py-4 ${depth ? 'ml-2 border-l border-slate-200 pl-3 dark:border-slate-700 sm:ml-5 sm:pl-4' : 'border-t border-slate-200 dark:border-[#162038]'}`}>
        <div className="flex items-start gap-3">
          <Avatar src={comment.author?.avatarUrl} name={comment.author?.name} alt={comment.author?.name ? `Ảnh đại diện ${comment.author.name}` : 'Ảnh đại diện thành viên'} size="md" className="h-10 w-10 border-slate-200 dark:border-slate-700" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{comment.author?.name || 'Thành viên'}</p>
                <time className="text-xs text-slate-500 dark:text-slate-400">{new Date(comment.createdAt).toLocaleString('vi-VN')}</time>
              </div>
              <details className="group relative shrink-0">
                <summary aria-label="Tùy chọn bình luận" className="grid min-h-11 min-w-11 cursor-pointer list-none place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:text-slate-300 dark:hover:bg-white/10 [&::-webkit-details-marker]:hidden"><MoreHorizontal size={20} aria-hidden="true" /></summary>
                <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-[#24304a] dark:bg-[#11182a]">
                  {own ? <>
                    <button type="button" className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10" onClick={(event) => { closeMenu(event); setEditingId(comment.id); setReplyingTo(null); setDraft(comment.content); }}>Chỉnh sửa</button>
                    <button type="button" disabled={busyCommentId === comment.id} className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-300 dark:hover:bg-rose-950/40" onClick={(event) => { closeMenu(event); void remove(comment); }}>Xóa bình luận</button>
                  </> : (
                    <button type="button" className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-[#0077CC] hover:bg-blue-50 dark:text-[#00F0FF] dark:hover:bg-[#00F0FF]/12" onClick={(event) => { closeMenu(event); if (!isAuthenticated) openLogin(); else setViolationCommentId(comment.id); }}>Báo vi phạm</button>
                  )}
                </div>
              </details>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 dark:text-slate-200">{comment.content}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <button type="button" aria-pressed={comment.isLiked} disabled={busyCommentId === comment.id} onClick={() => void toggleLike(comment)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm focus-visible:outline-2 focus-visible:outline-cyan-500 ${comment.isLiked ? 'font-semibold text-cyan-700 dark:text-cyan-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}`}><ThumbsUp size={15} className={comment.isLiked ? 'fill-current' : ''} aria-hidden="true" />{comment.likeCount || 'Thích'}</button>
              <button type="button" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:text-slate-300 dark:hover:text-white" onClick={() => { if (!isAuthenticated) openLogin(); else { setReplyingTo(comment.id); setEditingId(null); setDraft(''); } }}><MessageCircle size={15} aria-hidden="true" />Trả lời</button>
            </div>
            {renderEditor(comment.id)}
            {replies.length > 0 && <button type="button" aria-expanded={expanded} onClick={() => toggleReplies(comment.id)} className="mt-1 min-h-11 rounded-lg px-2 text-sm font-semibold text-sky-700 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-cyan-300 dark:hover:bg-cyan-950/40">{expanded ? 'Ẩn trả lời' : `Xem ${replies.length} trả lời`}</button>}
            {expanded && <div className="mt-1 space-y-1">{replies.map((reply) => renderComment(reply, depth + 1))}</div>}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section aria-labelledby="watch-comments-heading" className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#162038] dark:bg-[#0d1224] sm:p-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div><h2 id="watch-comments-heading" className="text-xl font-bold text-slate-900 dark:text-white">Bình luận</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{totalComments.toLocaleString('vi-VN')} bình luận về phim</p></div>
        <span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300 sm:inline">Tôn trọng cộng đồng</span>
      </div>
      <form onSubmit={(event) => void submitRoot(event)} className="space-y-2 border-b border-slate-200 pb-4 dark:border-[#162038]">
        <label htmlFor="new-movie-comment" className="sr-only">Viết bình luận</label>
        <textarea id="new-movie-comment" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={3} placeholder="Chia sẻ cảm nhận của bạn về bộ phim…" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:border-[#162038] dark:bg-[#070913] dark:text-white dark:placeholder:text-slate-400" />
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-slate-500 dark:text-slate-400">{draft.length}/2000 ký tự</span><Button type="submit" className="min-h-11" disabled={sending || !draft.trim()}>{sending ? 'Đang gửi…' : 'Gửi bình luận'}</Button></div>
      </form>
      <div className="mt-1">
        {loading ? <p role="status" className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">Đang tải bình luận…</p>
          : error ? <div role="alert" className="py-8 text-center text-sm text-rose-700 dark:text-rose-300">Không tải được bình luận. <button type="button" className="underline" onClick={() => { setLoading(true); setRefresh((value) => value + 1); }}>Thử lại</button></div>
            : comments.length ? comments.map((comment) => renderComment(comment))
              : <div className="py-10 text-center"><MessageCircle size={28} className="mx-auto mb-2 text-slate-400" aria-hidden="true" /><p className="text-sm text-slate-600 dark:text-slate-300">Chưa có bình luận. Hãy là người đầu tiên chia sẻ cảm nhận.</p></div>}
      </div>
      {!loading && !error && totalPages > 1 && <nav aria-label="Phân trang bình luận" className="flex items-center justify-center gap-3 border-t border-slate-200 pt-4 dark:border-[#162038]"><Button variant="outline" className="min-h-11" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Trước</Button><span aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">Trang {page}/{totalPages}</span><Button variant="outline" className="min-h-11" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Sau</Button></nav>}
      {violationCommentId && <ReportViolationDialog commentId={violationCommentId} onClose={() => setViolationCommentId(null)} onSuccess={() => showToast.success('Cảm ơn bạn. Báo vi phạm đã được gửi đến đội ngũ kiểm duyệt.')} />}
    </section>
  );
}
