import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ShieldAlert, X } from 'lucide-react';
import { getErrorPresentation } from '../../../api/errorPresentation';
import { reportService, type ReportReason } from '../services/reportService';

const VIOLATION_OPTIONS = [
  'Nội dung khiêu dâm',
  'Nội dung bạo lực hoặc phản cảm',
  'Nội dung lăng mạ hoặc kích động thù hận',
  'Nội dung quấy rối hoặc bắt nạt',
  'Hành động gây hại hoặc nguy hiểm',
  'Hành vi tự tử, tự huỷ hoại bản thân hoặc chứng rối loạn ăn uống',
  'Thông tin sai lệch',
  'Nội dung liên quan đến việc ngược đãi trẻ em',
  'Nội dung quảng bá chủ nghĩa khủng bố',
  'Nội dung gian lận/vi phạm hoặc gây hiểu lầm',
] as const;

const SPAM_OPTION = 'Nội dung gian lận/vi phạm hoặc gây hiểu lầm';

interface ReportViolationDialogProps {
  commentId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReportViolationDialog({
  commentId,
  onClose,
  onSuccess,
}: ReportViolationDialogProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [busy, onClose]);

  const toggleOption = (option: string) => {
    setError(null);
    setSelected((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const buildPayloadDescription = (): string => {
    const header = `Vi phạm Nguyên tắc cộng đồng:\n${selected.map((item) => `- ${item}`).join('\n')}`;
    const trimmedNote = note.trim();
    const full = trimmedNote ? `${header}\n\nThông tin bổ sung: ${trimmedNote}` : header;
    return full.slice(0, 2000);
  };

  const headerPrefixLength =
    `Vi phạm Nguyên tắc cộng đồng:\n${selected.map((item) => `- ${item}`).join('\n')}\n\nThông tin bổ sung: `.length;
  const maxNoteLength = Math.max(0, 2000 - headerPrefixLength);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (selected.length === 0) {
      setError('Vui lòng chọn ít nhất 1 nội dung vi phạm.');
      return;
    }

    setBusy(true);
    setError(null);
    const reason: ReportReason =
      selected.length === 1 && selected[0] === SPAM_OPTION ? 'SPAM' : 'INAPPROPRIATE';

    try {
      await reportService.create({
        targetType: 'COMMENT',
        targetId: commentId,
        reason,
        description: buildPayloadDescription(),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(getErrorPresentation(err, 'Không gửi được báo vi phạm. Vui lòng thử lại.').message);
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-violation-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-[34rem] flex-col overflow-hidden rounded-3xl border-2 border-[#00A6FF]/75 bg-white/95 text-slate-900 shadow-[0_20px_60px_rgba(0,166,255,0.28)] dark:border-[#00F0FF]/55 dark:bg-[#061126]/95 dark:text-white dark:shadow-[0_0_50px_rgba(0,166,255,0.32),0_0_90px_rgba(0,240,255,0.18)]"
      >
        {/* Quầng sáng nền cyberpunk xanh dương */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#00A6FF]/20 blur-3xl dark:bg-[#00F0FF]/22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl dark:bg-[#0066FF]/28"
        />

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between gap-3 border-b border-blue-200/80 px-5 py-4 dark:border-[#00A6FF]/25 sm:px-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00A6FF]/50 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0077CC] dark:border-[#00F0FF]/45 dark:bg-[#00A6FF]/15 dark:text-[#00F0FF] dark:shadow-[0_0_12px_rgba(0,240,255,0.2)]">
              <ShieldAlert size={13} aria-hidden="true" />
              <span>Báo vi phạm</span>
            </div>
            <h2
              id="report-violation-title"
              className="text-xl font-black tracking-tight text-slate-900 dark:bg-linear-to-r dark:from-white dark:via-sky-200 dark:to-[#00F0FF] dark:bg-clip-text dark:text-transparent"
            >
              Nội dung có vấn đề gì?
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Chúng tôi sẽ kiểm tra theo tất cả Nguyên tắc cộng đồng nên bạn đừng lo lắng về việc phải lựa chọn sao cho chính xác nhất.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng hộp thoại báo vi phạm"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-500 transition-all hover:border-[#00A6FF]/50 hover:text-[#00A6FF] disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#00F0FF]/50 dark:hover:text-[#00F0FF]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={(event) => void submit(event)} className="relative z-10 flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#0077CC] dark:text-sky-300/90">
                Chọn một hoặc nhiều lý do
              </span>
              <span className="rounded-full border border-[#00A6FF]/40 bg-blue-50 px-2.5 py-0.5 font-bold text-[#0077CC] dark:border-[#00F0FF]/40 dark:bg-[#00A6FF]/15 dark:text-[#00F0FF]">
                Đã chọn: {selected.length}
              </span>
            </div>

            <div className="space-y-2" role="group" aria-label="Danh sách nội dung vi phạm">
              {VIOLATION_OPTIONS.map((option) => {
                const checked = selected.includes(option);
                return (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-all duration-200 select-none ${
                      checked
                        ? 'border-[#00A6FF] bg-blue-50 text-slate-900 shadow-[0_0_14px_rgba(0,166,255,0.22)] dark:border-[#00F0FF] dark:bg-[#00A6FF]/18 dark:text-white dark:shadow-[0_0_18px_rgba(0,240,255,0.25)]'
                        : 'border-blue-100 bg-blue-50/40 text-slate-700 hover:border-[#00A6FF]/60 hover:bg-blue-50/80 dark:border-[#122b52] dark:bg-[#091834]/85 dark:text-slate-200 dark:hover:border-[#00A6FF]/65 dark:hover:bg-[#0d2247]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOption(option)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-all ${
                        checked
                          ? 'border-[#00A6FF] bg-[#00A6FF] text-white shadow-[0_0_8px_rgba(0,166,255,0.5)] dark:border-[#00F0FF] dark:bg-[#00F0FF] dark:text-[#070913] dark:shadow-[0_0_10px_#00F0FF]'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-[#070913]'
                      }`}
                    >
                      {checked && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span className="leading-snug">{option}</span>
                  </label>
                );
              })}
            </div>

            <label className="block space-y-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Thông tin bổ sung (không bắt buộc)</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={maxNoteLength}
                rows={2}
                placeholder="Mô tả thêm để đội ngũ kiểm duyệt xử lý nhanh hơn..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-normal text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#00A6FF] focus:shadow-[0_0_12px_rgba(0,166,255,0.2)] dark:border-[#1e2d4d] dark:bg-[#070913] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#00F0FF] dark:focus:shadow-[0_0_12px_rgba(0,240,255,0.25)]"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
              >
                {error}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-blue-200/80 bg-blue-50/50 px-5 py-3.5 dark:border-[#00A6FF]/25 dark:bg-[#040c1c]/85 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="min-h-10 cursor-pointer rounded-xl border border-blue-200 bg-white px-4 text-xs font-bold text-slate-700 transition-all hover:border-[#00A6FF]/60 hover:text-[#0077CC] disabled:opacity-50 dark:border-[#1d3a66] dark:bg-[#0a1b38] dark:text-slate-200 dark:hover:border-[#00F0FF]/55 dark:hover:text-[#00F0FF]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={busy || selected.length === 0}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#0066FF] via-[#00A6FF] to-[#00F0FF] px-5 text-xs font-black uppercase tracking-wider text-white shadow-[0_6px_20px_rgba(0,166,255,0.4)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 dark:from-[#0077FF] dark:via-[#00B8FF] dark:to-[#00F0FF] dark:text-[#040c1c] dark:shadow-[0_0_24px_rgba(0,240,255,0.42)]"
            >
              {busy && (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              {busy ? 'Đang gửi…' : 'Gửi báo vi phạm'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
