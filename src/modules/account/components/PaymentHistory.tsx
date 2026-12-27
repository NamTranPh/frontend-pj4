import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { paymentService } from '../../payment/services/paymentService';
import type { PaymentOrderResult } from '../../payment/types/payment.types';
import { formatVnd } from '../../../utils/format';

const statusText: Record<string, string> = { PENDING: 'Chờ thanh toán', COMPLETED: 'Đã thanh toán', FAILED: 'Thất bại', CANCELLED: 'Đã hủy', REFUNDED: 'Đã hoàn tiền' };

export function PaymentHistory() {
  const [orders, setOrders] = useState<PaymentOrderResult[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    paymentService.getMyOrders(page, 10, controller.signal).then((result) => { if (!controller.signal.aborted) { setOrders(result.orders); setTotalPages(result.totalPages); setError(false); } }).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, refresh]);
  useEffect(() => {
    if (!orders.some((order) => order.status === 'PENDING')) return;
    const timer = window.setInterval(() => { if (!document.hidden) setRefresh((value) => value + 1); }, 15000);
    return () => window.clearInterval(timer);
  }, [orders]);
  return <section aria-labelledby="payment-history-title" className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-[#162038] dark:bg-[#0d1224]">
    <h3 id="payment-history-title" className="text-lg font-bold text-slate-900 dark:text-white">Lịch sử thanh toán</h3>
    {loading ? <p role="status" className="py-8 text-sm text-slate-600 dark:text-slate-300">Đang tải lịch sử thanh toán…</p> : error ? <div role="alert" className="py-8 text-sm text-rose-600 dark:text-rose-300">Không tải được lịch sử thanh toán. <button type="button" className="underline" onClick={() => { setLoading(true); setRefresh((value) => value + 1); }}>Thử lại</button></div> : orders.length === 0 ? <p className="py-8 text-sm text-slate-600 dark:text-slate-300">Bạn chưa có giao dịch nào.</p> : <ul className="mt-4 divide-y divide-slate-200 dark:divide-[#162038]">{orders.map((order) => <li key={order.id} className="py-4"><details className="group"><summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-xl p-2 focus-visible:outline-2 focus-visible:outline-sky-500"><div><p className="font-semibold text-slate-900 dark:text-white">{order.planName}</p><p className="text-sm text-slate-600 dark:text-slate-300">{order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : ''} · Mã: {order.transactionCode}</p></div><div className="text-right"><p className="font-semibold text-slate-900 dark:text-white">{formatVnd(order.price)}</p><p className="text-sm text-slate-600 dark:text-slate-300">{statusText[order.status] || order.status}</p></div></summary><div className="space-y-2 px-2 pt-2 text-sm text-slate-700 dark:text-slate-300"><p>Thời hạn gói: {order.durationDays} ngày</p><p>Phương thức: {order.gateway}</p>{order.failureReason && <p role="alert" className="text-rose-700 dark:text-rose-300">Giao dịch chưa hoàn tất. Vui lòng kiểm tra lại.</p>}{order.status === 'PENDING' && <Button variant="outline" onClick={() => void paymentService.getStatus(order.transactionCode).then(() => setRefresh((value) => value + 1)).catch(() => setError(true))}>Cập nhật trạng thái</Button>}</div></details></li>)}</ul>}
    {!loading && !error && totalPages > 1 && <nav aria-label="Phân trang lịch sử thanh toán" className="flex items-center justify-center gap-3 pt-4"><Button variant="outline" disabled={page <= 1} onClick={() => { setLoading(true); setPage(page - 1); }}>Trước</Button><span className="text-sm text-slate-600 dark:text-slate-300">Trang {page}/{totalPages}</span><Button variant="outline" disabled={page >= totalPages} onClick={() => { setLoading(true); setPage(page + 1); }}>Sau</Button></nav>}
  </section>;
}
