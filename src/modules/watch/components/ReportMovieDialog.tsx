import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { reportService } from '../services/reportService';

type Reason = 'BROKEN_CONTENT' | 'COPYRIGHT' | 'INAPPROPRIATE' | 'SPAM' | 'OTHER';
const reasons: { value: Reason; label: string }[] = [
  { value: 'BROKEN_CONTENT', label: 'Phim bị lỗi' },
  { value: 'COPYRIGHT', label: 'Vấn đề bản quyền' },
  { value: 'INAPPROPRIATE', label: 'Nội dung không phù hợp' },
  { value: 'SPAM', label: 'Nội dung rác' },
  { value: 'OTHER', label: 'Lý do khác' },
];

export function ReportMovieDialog({ movieId, onClose, onSuccess }: { movieId: string; onClose: () => void; onSuccess: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<Reason>('BROKEN_CONTENT');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { const dialog = dialogRef.current; dialog?.showModal(); return () => { if (dialog?.open) dialog.close(); }; }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError(false);
    try { await reportService.create({ targetType: 'MOVIE', targetId: movieId, reason, description: description.trim() }); onSuccess(); onClose(); }
    catch { setError(true); }
    finally { setBusy(false); }
  };
  return <dialog ref={dialogRef} onClose={onClose} className="m-auto w-[min(92vw,32rem)] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-black/70 dark:border-[#162038] dark:bg-[#0d1224] dark:text-white">
    <h2 className="text-xl font-bold">Báo lỗi phim</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Chọn lý do và mô tả để chúng tôi kiểm tra.</p>
    <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4"><label className="block text-sm font-semibold">Lý do<select value={reason} onChange={(event) => setReason(event.target.value as Reason)} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-[#162038] dark:bg-[#070913]">{reasons.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label className="block text-sm font-semibold">Mô tả thêm<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={4} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-[#162038] dark:bg-[#070913]" placeholder="Cho biết phim gặp lỗi gì…" /></label>{error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">Không gửi được báo lỗi. Vui lòng thử lại.</p>}<div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose} disabled={busy}>Hủy</Button><Button type="submit" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi báo lỗi'}</Button></div></form>
  </dialog>;
}
