import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { getErrorPresentation } from '../../../api/errorPresentation';
import { reportService } from '../services/reportService';

type Reason = 'SPAM' | 'INAPPROPRIATE' | 'COPYRIGHT' | 'OTHER';
const reasons: { value: Reason; label: string }[] = [
  { value: 'SPAM', label: 'Nội dung rác hoặc quảng cáo' },
  { value: 'INAPPROPRIATE', label: 'Nội dung không phù hợp' },
  { value: 'COPYRIGHT', label: 'Vi phạm bản quyền' },
  { value: 'OTHER', label: 'Lý do khác' },
];

export function ReportCommentDialog({
  commentId,
  targetType = 'COMMENT',
  targetLabel,
  onClose,
  onSuccess,
}: {
  commentId: string;
  targetType?: 'COMMENT' | 'USER';
  targetLabel?: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<Reason>('INAPPROPRIATE');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await reportService.create({
        targetType,
        targetId: commentId,
        reason,
        description: description.trim() || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(getErrorPresentation(err, 'Không gửi được báo cáo. Vui lòng thử lại.').message);
    } finally {
      setBusy(false);
    }
  };

  const heading = targetType === 'USER' ? 'Báo cáo người dùng' : 'Báo cáo bình luận';

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="report-comment-title" className="m-auto w-[min(92vw,32rem)] rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-black/70 dark:border-[#162038] dark:bg-[#0d1224] dark:text-white sm:p-6">
      <h2 id="report-comment-title" className="text-xl font-bold">{heading}</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        {targetLabel ? `Báo cáo “${targetLabel}” sẽ được gửi đến đội ngũ kiểm duyệt.` : 'Báo cáo sẽ được gửi đến đội ngũ kiểm duyệt.'}
      </p>
      <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
        <label className="block text-sm font-semibold">Lý do
          <select value={reason} onChange={(event) => setReason(event.target.value as Reason)} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-[#162038] dark:bg-[#070913]">
            {reasons.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">Thông tin bổ sung (không bắt buộc)
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-[#162038] dark:bg-[#070913]" />
        </label>
        {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Hủy</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi báo cáo'}</Button>
        </div>
      </form>
    </dialog>
  );
}
