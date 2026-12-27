import { useEffect, useState } from 'react';
import { accountService, type AccountSession } from '../services/accountService';
import { Button } from '../../../components/ui/Button';
import { showConfirmDialog, showToast } from '../../../utils/alert';

export function AccountSessions() {
  const [items, setItems] = useState<AccountSession[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    accountService.listSessions(page).then((result) => {
      if (!active) return;
      if (page > 1 && !result.items.length) { setPage(page - 1); return; }
      setItems(result.items); setTotalPages(result.totalPages); setError(false);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, refresh]);

  const revoke = async (id?: string) => {
    const result = await showConfirmDialog({ title: id ? 'Đăng xuất thiết bị này?' : 'Đăng xuất các thiết bị khác?', text: 'Thiết bị bị thu hồi sẽ cần đăng nhập lại.', confirmText: 'Đăng xuất', cancelText: 'Giữ lại', icon: 'warning' });
    if (!result.isConfirmed) return;
    setBusy(id || 'other');
    try {
      if (id) await accountService.revokeSession(id);
      else await accountService.revokeOtherSessions();
      showToast.success('Đã đăng xuất thiết bị.');
      setRefresh((value) => value + 1);
    } catch { showToast.error('Không thể đăng xuất thiết bị. Vui lòng thử lại.'); }
    finally { setBusy(''); }
  };

  return <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-[#162038] dark:bg-[#0d1224]" aria-labelledby="sessions-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 id="sessions-title" className="text-lg font-bold text-slate-900 dark:text-white">Thiết bị đã đăng nhập</h3><p className="text-sm text-slate-600 dark:text-slate-300">Quản lý các phiên đăng nhập của tài khoản.</p></div><Button variant="outline" disabled={loading || busy !== '' || items.every((item) => item.current)} onClick={() => void revoke()}>Đăng xuất thiết bị khác</Button></div>
    {loading ? <p role="status" className="py-8 text-sm text-slate-600 dark:text-slate-300">Đang tải danh sách thiết bị…</p> : error ? <div role="alert" className="py-8 text-sm text-rose-600 dark:text-rose-300">Không tải được danh sách thiết bị. <button type="button" className="underline" onClick={() => { setLoading(true); setRefresh((value) => value + 1); }}>Thử lại</button></div> : items.length === 0 ? <p className="py-8 text-sm text-slate-600 dark:text-slate-300">Chưa có thiết bị nào.</p> : <ul className="mt-5 divide-y divide-slate-200 dark:divide-[#162038]">{items.map((item) => <li key={item.sessionId} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="break-words font-semibold text-slate-900 dark:text-white">{item.userAgent || 'Thiết bị không xác định'} {item.current && <span className="ml-2 rounded bg-sky-100 px-2 py-1 text-xs text-sky-800 dark:bg-cyan-950 dark:text-cyan-200">Thiết bị này</span>}</p><p className="text-sm text-slate-600 dark:text-slate-300">IP: {item.ipAddress || 'Không rõ'} · Hoạt động: {item.lastUsedAt ? new Date(item.lastUsedAt).toLocaleString('vi-VN') : 'Không rõ'}</p></div>{!item.current && <Button variant="outline" disabled={busy !== ''} onClick={() => void revoke(item.sessionId)}>Đăng xuất</Button>}</li>)}</ul>}
    {!loading && !error && totalPages > 1 && <nav aria-label="Phân trang thiết bị" className="flex items-center justify-center gap-3 pt-4"><Button variant="outline" disabled={page <= 1} onClick={() => { setLoading(true); setPage(page - 1); }}>Trước</Button><span className="text-sm text-slate-600 dark:text-slate-300">Trang {page}/{totalPages}</span><Button variant="outline" disabled={page >= totalPages} onClick={() => { setLoading(true); setPage(page + 1); }}>Sau</Button></nav>}
  </section>;
}
