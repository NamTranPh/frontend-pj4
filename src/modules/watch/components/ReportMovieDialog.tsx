import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../components/ui/Button';
import { getErrorPresentation } from '../../../api/errorPresentation';
import { reportService, type ReportReason } from '../services/reportService';

const reasons: { value: ReportReason; label: string }[] = [
  { value: 'BROKEN_CONTENT', label: 'Phim bị lỗi' },
  { value: 'COPYRIGHT', label: 'Vấn đề bản quyền' },
  { value: 'INAPPROPRIATE', label: 'Nội dung không phù hợp' },
  { value: 'SPAM', label: 'Nội dung rác' },
  { value: 'OTHER', label: 'Lý do khác' },
];

export function ReportMovieDialog({ movieId, onClose, onSuccess }: { movieId: string; onClose: () => void; onSuccess: () => void }) {
  const [reason, setReason] = useState<ReportReason>('BROKEN_CONTENT');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [busy, onClose]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await reportService.create({
        targetType: 'MOVIE',
        targetId: movieId,
        reason,
        description: description.trim() || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(getErrorPresentation(err, 'Không gửi được báo lỗi. Vui lòng thử lại.').message);
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/80 p-4 backdrop-blur-sm"
      onClick={() => { if (!busy) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-movie-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[32rem] rounded-2xl border border-[#00A6FF]/50 bg-white p-6 text-slate-900 shadow-2xl dark:border-[#00F0FF]/45 dark:bg-[#061126] dark:text-white dark:shadow-[0_0_40px_rgba(0,166,255,0.28)]"
      >
        <h2 id="report-movie-title" className="text-xl font-bold">Báo lỗi phim</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Chọn lý do và mô tả để chúng tôi kiểm tra.</p>
        <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold">Lý do
            <select value={reason} onChange={(event) => setReason(event.target.value as ReportReason)} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-[#122b52] dark:bg-[#091834]">
              {reasons.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Mô tả thêm
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={4} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-[#122b52] dark:bg-[#091834]" placeholder="Cho biết phim gặp lỗi gì…" />
          </label>
          {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Hủy</Button>
            <Button type="submit" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi báo lỗi'}</Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
