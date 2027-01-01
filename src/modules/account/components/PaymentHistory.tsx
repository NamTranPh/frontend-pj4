import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../../components/ui/Button";
import {
  paymentService,
  type RefundResult,
} from "../../payment/services/paymentService";
import type { PaymentOrderResult } from "../../payment/types/payment.types";
import { formatVnd } from "../../../utils/format";
import { getErrorPresentation } from "../../../api/errorPresentation";
import { isRefundRequestStateConflict } from "../../payment/utils/refundError";

const orderStatus: Record<string, string> = {
  PENDING: "Chờ thanh toán",
  COMPLETED: "Đã thanh toán",
  FAILED: "Thất bại",
  CANCELLED: "Đã hủy",
  REFUNDED: "Đã hoàn tiền",
};
const refundStatus: Record<string, string> = {
  REQUESTED: "Đang chờ Admin xử lý",
  COMPLETED: "Đã hoàn tiền",
  REJECTED: "Yêu cầu bị từ chối",
};
const windowMs = 24 * 60 * 60 * 1000;
function canRequest(order: PaymentOrderResult, now = Date.now()) {
  return (
    order.status === "COMPLETED" &&
    Boolean(order.completedAt) &&
    now <= new Date(order.completedAt!).getTime() + windowMs
  );
}
export function PaymentHistory() {
  const [orders, setOrders] = useState<PaymentOrderResult[]>([]);
  const [refunds, setRefunds] = useState<RefundResult[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refundLoading, setRefundLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refundErrorState, setRefundErrorState] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<PaymentOrderResult | null>(
    null,
  );
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const controller = new AbortController();
    paymentService
      .getMyOrders(page, 10, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setOrders(result.orders);
          setTotalPages(result.totalPages);
          setError(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page, refresh]);
  useEffect(() => {
    const controller = new AbortController();
    paymentService
      .getMyRefunds(1, 50, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setRefunds(result.refunds);
          setRefundErrorState(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRefundErrorState(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setRefundLoading(false);
      });
    return () => controller.abort();
  }, [refresh]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!orders.some((order) => order.status === "PENDING")) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setRefresh((value) => value + 1);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [orders]);

  const submitRefund = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedOrder || submitting || !canRequest(selectedOrder, now)) return;
    if (
      !bankName.trim() ||
      !accountName.trim() ||
      !accountNumber.trim() ||
      !reason.trim()
    ) {
      setFormError(
        "Vui lòng điền đầy đủ thông tin ngân hàng và lý do yêu cầu.",
      );
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      await paymentService.requestRefund({
        paymentOrderId: selectedOrder.id,
        bankName: bankName.trim(),
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
        reason: reason.trim(),
      });
      setSelectedOrder(null);
      setBankName("");
      setAccountName("");
      setAccountNumber("");
      setReason("");
      setRefresh((value) => value + 1);
    } catch (error) {
      const presentation = getErrorPresentation(
        error,
        "Chưa thể gửi yêu cầu hoàn tiền. Vui lòng kiểm tra thông tin và thử lại.",
      );
      setFormError(
        presentation.message ??
          Object.values(presentation.fields)[0] ??
          "Vui lòng kiểm tra thông tin đã nhập.",
      );
      if (isRefundRequestStateConflict(error)) setRefresh((value) => value + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const closeForm = () => {
    if (submitting) return;
    setSelectedOrder(null);
    setBankName("");
    setAccountName("");
    setAccountNumber("");
    setReason("");
    setFormError("");
  };
  const requestedOrderIds = new Set(
    refunds.map((refund) => refund.paymentOrderId),
  );

  return (
    <section
      aria-labelledby="payment-history-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-[#162038] dark:bg-[#0d1224]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
            Tài khoản & giao dịch
          </p>
          <h3
            id="payment-history-title"
            className="mt-1 text-lg font-bold text-slate-900 dark:text-white"
          >
            Lịch sử thanh toán
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Bạn có thể yêu cầu hoàn toàn phần trong vòng 24 giờ sau khi thanh
            toán thành công.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setLoading(true);
            setRefundLoading(true);
            setRefresh((value) => value + 1);
          }}
        >
          Tải lại
        </Button>
      </div>
      {loading ? (
        <p
          role="status"
          className="py-8 text-sm text-slate-600 dark:text-slate-300"
        >
          Đang tải lịch sử thanh toán…
        </p>
      ) : error ? (
        <div
          role="alert"
          className="py-8 text-sm text-rose-600 dark:text-rose-300"
        >
          Không tải được lịch sử thanh toán.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setLoading(true);
              setRefresh((value) => value + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      ) : orders.length === 0 ? (
        <p className="py-8 text-sm text-slate-600 dark:text-slate-300">
          Bạn chưa có giao dịch nào.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-200 dark:divide-[#162038]">
          {orders.map((order) => {
            const eligible = canRequest(order, now);
            const existing = refunds.find(
              (refund) => refund.paymentOrderId === order.id,
            );
            return (
              <li key={order.id} className="py-4">
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-xl p-2 focus-visible:outline-2 focus-visible:outline-sky-500">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {order.planName}
                      </p>
                      <p className="break-all text-sm text-slate-600 dark:text-slate-300">
                        {new Date(
                          order.completedAt || order.createdAt,
                        ).toLocaleString("vi-VN")}{" "}
                        · Mã: {order.transactionCode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {formatVnd(order.price)}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {orderStatus[order.status] || order.status}
                      </p>
                    </div>
                  </summary>
                  <div className="space-y-3 px-2 pt-3 text-sm text-slate-700 dark:text-slate-300">
                    <p>
                      Thời hạn gói: {order.durationDays} ngày · Phương thức:{" "}
                      {order.gateway}
                    </p>
                    {order.failureReason && (
                      <p
                        role="alert"
                        className="text-rose-700 dark:text-rose-300"
                      >
                        Giao dịch chưa hoàn tất. Vui lòng kiểm tra lại.
                      </p>
                    )}
                    {order.status === "PENDING" && (
                      <Button
                        variant="outline"
                        onClick={() =>
                          void paymentService
                            .getStatus(order.transactionCode)
                            .then(() => setRefresh((value) => value + 1))
                            .catch(() => setError(true))
                        }
                      >
                        Cập nhật trạng thái
                      </Button>
                    )}
                    {existing ? (
                      <RefundStatusCard refund={existing} />
                    ) : (
                      order.status === "COMPLETED" &&
                      (eligible ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/40 bg-amber-50/70 p-3 dark:border-amber-700/40 dark:bg-amber-950/20">
                          <p className="text-xs text-amber-900 dark:text-amber-200">
                            Còn trong thời hạn 24 giờ tính từ khi thanh toán
                            thành công.
                          </p>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSelectedOrder(order);
                              setFormError("");
                            }}
                          >
                            Yêu cầu hoàn tiền
                          </Button>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Đã quá thời hạn 24 giờ để gửi yêu cầu hoàn tiền.
                        </p>
                      ))
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      {!refundLoading && refundErrorState && (
        <p
          role="alert"
          className="mt-4 text-sm text-rose-600 dark:text-rose-300"
        >
          Không tải được lịch sử yêu cầu hoàn tiền.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setRefundLoading(true);
              setRefresh((value) => value + 1);
            }}
          >
            Thử lại
          </button>
        </p>
      )}
      {!refundLoading && !refundErrorState && refunds.length > 0 && (
        <section
          aria-labelledby="refund-history-title"
          className="mt-6 border-t border-slate-200 pt-5 dark:border-[#162038]"
        >
          <h4
            id="refund-history-title"
            className="font-semibold text-slate-900 dark:text-white"
          >
            Yêu cầu hoàn tiền của bạn
          </h4>
          <ul className="mt-3 space-y-2">
            {refunds.map((refund) => (
              <li key={refund.id}>
                <RefundStatusCard refund={refund} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {!loading && !error && totalPages > 1 && (
        <nav
          aria-label="Phân trang lịch sử thanh toán"
          className="flex items-center justify-center gap-3 pt-4"
        >
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => {
              setLoading(true);
              setPage(page - 1);
            }}
          >
            Trước
          </Button>
          <span className="text-sm text-slate-600 dark:text-slate-300">
            Trang {page}/{totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => {
              setLoading(true);
              setPage(page + 1);
            }}
          >
            Sau
          </Button>
        </nav>
      )}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="refund-form-title"
            className="my-auto w-full max-w-lg rounded-2xl border border-cyan-400/20 bg-white p-5 shadow-2xl shadow-cyan-950/20 dark:bg-[#0d1224] sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3
                  id="refund-form-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Yêu cầu hoàn tiền toàn phần
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Backend kiểm tra lại thời hạn và điều kiện giao dịch khi bạn
                  gửi.
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng biểu mẫu"
                disabled={submitting}
                onClick={closeForm}
                className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-500 dark:hover:bg-white/10"
              >
                ×
              </button>
            </div>
            <div className="mb-4 rounded-xl border border-cyan-400/30 bg-cyan-50/70 p-4 dark:bg-cyan-950/20">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-600 dark:text-slate-300">Gói</span>
                <strong className="text-right text-slate-900 dark:text-white">
                  {selectedOrder.planName}
                </strong>
              </div>
              <div className="mt-2 flex justify-between gap-3 text-sm">
                <span className="text-slate-600 dark:text-slate-300">
                  Số tiền hoàn toàn phần
                </span>
                <strong className="text-right text-cyan-800 dark:text-cyan-200">
                  {formatVnd(selectedOrder.price)}
                </strong>
              </div>
            </div>
            <form
              onSubmit={(event) => void submitRefund(event)}
              className="space-y-3"
            >
              <Field
                label="Ngân hàng sử dụng"
                value={bankName}
                onChange={setBankName}
                maxLength={100}
                autoComplete="organization"
                placeholder="Tên ngân hàng"
              />
              <Field
                label="Tên chủ tài khoản"
                value={accountName}
                onChange={setAccountName}
                maxLength={150}
                autoComplete="name"
                placeholder="Tên như trên tài khoản ngân hàng"
              />
              <Field
                label="Số tài khoản"
                value={accountNumber}
                onChange={setAccountNumber}
                maxLength={50}
                autoComplete="off"
                inputMode="numeric"
                placeholder="Số tài khoản nhận tiền"
              />
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                Lý do yêu cầu{" "}
                <span aria-hidden="true" className="text-rose-500">
                  *
                </span>
                <textarea
                  required
                  rows={3}
                  maxLength={2000}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Cho chúng tôi biết lý do bạn yêu cầu hoàn tiền"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-300/50 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200"
                >
                  {formError}
                </p>
              )}
              <p className="text-xs text-slate-500">
                Gửi yêu cầu không đồng nghĩa tiền được chuyển ngay. Admin sẽ
                kiểm tra và cập nhật trạng thái tại đây.
              </p>
              <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 dark:border-[#162038] sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={closeForm}
                >
                  Để sau
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || !canRequest(selectedOrder, now)}
                >
                  {submitting ? "Đang gửi…" : "Gửi yêu cầu hoàn tiền"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
function RefundStatusCard({ refund }: { refund: RefundResult }) {
  const tone =
    refund.status === "COMPLETED"
      ? "border-emerald-400/30 bg-emerald-50/60 dark:bg-emerald-950/20"
      : refund.status === "REJECTED"
        ? "border-rose-400/30 bg-rose-50/60 dark:bg-rose-950/20"
        : "border-cyan-400/25 bg-cyan-50/50 dark:bg-cyan-950/15";
  return (
    <article className={`rounded-xl border p-3 ${tone}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs text-slate-500">
            {refund.planName} · {formatVnd(refund.amount)} ·{" "}
            {refund.requestedAt
              ? new Date(refund.requestedAt).toLocaleString("vi-VN")
              : ""}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {refundStatus[refund.status] || refund.status}
          </p>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          #{refund.id.slice(0, 8)}
        </span>
      </div>
      {refund.adminNote && (
        <p className="mt-2 whitespace-pre-wrap break-words text-xs text-slate-700 dark:text-slate-300">
          <strong>Phản hồi Admin:</strong> {refund.adminNote}
        </p>
      )}
      {refund.refundTransactionCode && (
        <p className="mt-1 break-all font-mono text-[11px] text-slate-600 dark:text-slate-300">
          Mã giao dịch hoàn: {refund.refundTransactionCode}
        </p>
      )}
    </article>
  );
}

function Field({
  label,
  value,
  onChange,
  maxLength,
  autoComplete,
  placeholder,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  autoComplete: string;
  placeholder: string;
  inputMode?: "numeric";
}) {
  return (
    <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
      {label}{" "}
      <span aria-hidden="true" className="text-rose-500">
        *
      </span>
      <input
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
    </label>
  );
}
