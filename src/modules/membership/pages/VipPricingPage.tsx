import React, { useEffect, useRef, useState } from "react";
import { Crown, Check, QrCode, X, ExternalLink, Clock } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { showToast } from "../../../utils/alert";
import { formatVnd } from "../../../utils/format";
import { useAuthModal } from "../../auth/context/AuthModalContext";
import { getFriendlyErrorMessage } from "../../auth/services/authService";
import { notifyProfileChanged } from "../../../utils/profileEvents";
import { CyberMascotCompanion } from "../components/CyberMascotCompanion";
import { membershipService } from "../services/membershipService";
import { paymentService } from "../../payment/services/paymentService";
import { MembershipPlanResult } from "../types/membership.types";
import {
  PaymentOrderResult,
  PaymentOrderStatus,
} from "../../payment/types/payment.types";

const ORDER_TTL_SECONDS = 15 * 60;

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function buildFeatures(plan: MembershipPlanResult): string[] {
  const features: string[] = [];
  if (plan.videoQuality) {
    features.push(`Chất lượng ${plan.videoQuality}`);
  }
  if (plan.maxDevices != null) {
    features.push(`${plan.maxDevices} thiết bị xem cùng lúc`);
  }
  return features;
}

export const VipPricingPage: React.FC = () => {
  const { openLogin } = useAuthModal();

  const [plans, setPlans] = useState<MembershipPlanResult[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [plansLoadFailed, setPlansLoadFailed] = useState(false);
  const [payingSlug, setPayingSlug] = useState<string | null>(null);

  const [order, setOrder] = useState<PaymentOrderResult | null>(null);
  const [orderStatus, setOrderStatus] = useState<PaymentOrderStatus | null>(
    null,
  );
  const [showQrModal, setShowQrModal] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(ORDER_TTL_SECONDS);
  const [cancelling, setCancelling] = useState(false);

  const pollRef = useRef<number | null>(null);

  const closeModal = () => {
    setShowQrModal(false);
    setOrder(null);
    setOrderStatus(null);
    setSecondsLeft(ORDER_TTL_SECONDS);
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => {
    let cancelled = false;
    setLoadingPlans(true);
    membershipService
      .getPlans()
      .then((data) => {
        if (!cancelled) {
          setPlansLoadFailed(false);
          setPlans(data);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setPlansLoadFailed(true);
          showToast.error(
            getFriendlyErrorMessage(error, "Không tải được bảng giá VIP."),
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingPlans(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Đồng hồ đếm ngược thời gian thanh toán
  useEffect(() => {
    if (!showQrModal) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showQrModal]);

  // Polling trạng thái đơn hàng mỗi 3 giây
  useEffect(() => {
    if (!showQrModal || !order) {
      return;
    }
    let active = true;
    let completedHandled = false;

    const poll = async () => {
      try {
        const latest = await paymentService.syncStatus(order.transactionCode);
        if (!active) {
          return;
        }
        setOrderStatus(latest.status);
        if (latest.status === "COMPLETED" && !completedHandled) {
          completedHandled = true;
          setOrder(latest);
          notifyProfileChanged();
          showToast.success(
            "Thanh toán thành công! Bạn đã được kích hoạt VIP.",
          );
          closeModal();
        } else if (
          latest.status === "FAILED" ||
          latest.status === "CANCELLED" ||
          latest.status === "REFUNDED"
        ) {
          setOrder(latest);
          if (pollRef.current) {
            window.clearInterval(pollRef.current);
            pollRef.current = null;
          }
        }
      } catch {
        // Bỏ qua lỗi tạm thời, tiếp tục polling
      }
    };

    void poll();
    pollRef.current = window.setInterval(poll, 3000);
    return () => {
      active = false;
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showQrModal, order?.transactionCode]);

  const handleOpenPay = async (plan: MembershipPlanResult) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      openLogin();
      return;
    }
    setPayingSlug(plan.slug);
    try {
      const created = await paymentService.createOrder(plan.slug);
      setOrder(created);
      setOrderStatus(created.status);
      setSecondsLeft(ORDER_TTL_SECONDS);
      setShowQrModal(true);
      if (created.checkoutUrl) {
        window.open(created.checkoutUrl, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      showToast.error(
        getFriendlyErrorMessage(error, "Không tạo được đơn thanh toán."),
      );
    } finally {
      setPayingSlug(null);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) {
      return;
    }
    setCancelling(true);
    try {
      const latest = await paymentService.cancel(order.transactionCode);
      setOrderStatus(latest.status);
      showToast.info("Đã hủy đơn thanh toán.");
      closeModal();
    } catch (error) {
      showToast.error(
        getFriendlyErrorMessage(error, "Hủy đơn thanh toán thất bại."),
      );
    } finally {
      setCancelling(false);
    }
  };

  const isExpired = secondsLeft <= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
          Nâng cấp trải nghiệm điện ảnh
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Đăng ký nhanh chóng, thanh toán VietQR tự động kích hoạt chỉ trong vài
          giây.
        </p>
      </div>

      {loadingPlans ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-96 rounded-3xl bg-slate-100 dark:bg-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-50 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 text-center space-y-2">
          <Crown size={32} className="mx-auto text-slate-400" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {plansLoadFailed
              ? "Không tải được các gói VIP"
              : "Hiện chưa có gói VIP nào được mở bán"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {plansLoadFailed
              ? "Kiểm tra kết nối đến máy chủ rồi tải lại trang để thử lại."
              : "Vui lòng quay lại sau để cập nhật các gói thành viên mới nhất."}
          </p>
          {plansLoadFailed && (
            <Button variant="outline" onClick={() => window.location.reload()}>
              Thử lại
            </Button>
          )}
        </div>
      ) : (
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {/* Nền sáng neon cyberpunk dịu nhẹ phía sau cụm thẻ */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -inset-y-6 -z-10 rounded-[2.5rem] bg-linear-to-r from-[#00A6FF]/10 via-[#9D00FF]/10 to-[#E100FF]/10 dark:from-[#00F0FF]/10 dark:via-[#9D00FF]/12 dark:to-[#E100FF]/10 blur-3xl"
          />

          {plans.map((plan) => {
            const features = buildFeatures(plan);
            const isPaying = payingSlug === plan.slug;
            const isDisabled = payingSlug !== null && payingSlug !== plan.slug;
            return (
              <div
                key={plan.id}
                className="group relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ease-out border-2 bg-linear-to-br from-cyan-100/90 via-fuchsia-50/95 to-indigo-100/90 border-cyan-300/80 shadow-[0_10px_30px_rgba(0,166,255,0.14)] hover:from-amber-50 hover:via-yellow-50/95 hover:to-fuchsia-50/90 hover:border-amber-400 hover:shadow-[0_12px_36px_rgba(245,158,11,0.3)] dark:from-[#0b1f3a] dark:via-[#1a0f33] dark:to-[#240a33] dark:border-[#00F0FF]/45 dark:shadow-[0_0_26px_rgba(0,240,255,0.16),inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:from-[#261e0c] dark:hover:via-[#1a0f33] dark:hover:to-[#13182e] dark:hover:border-[#FFEE00] dark:hover:shadow-[0_0_38px_rgba(255,238,0,0.32)] hover:-translate-y-1 md:hover:scale-[1.03] hover:z-10"
              >
                {/* Quầng sáng cyberpunk góc thẻ */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#00A6FF]/22 dark:bg-[#00F0FF]/20 blur-3xl transition-colors duration-300 group-hover:bg-amber-400/28 dark:group-hover:bg-[#FFEE00]/24"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-[#E100FF]/18 dark:bg-[#E100FF]/20 blur-3xl transition-colors duration-300 group-hover:bg-yellow-300/26 dark:group-hover:bg-amber-400/18"
                />

                <div className="space-y-4 relative z-10">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {plan.description ||
                        "Trải nghiệm xem phim chất lượng cao trên mọi thiết bị"}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-cyan-300/60 dark:border-[#00F0FF]/25 group-hover:border-amber-300/80 dark:group-hover:border-[#FFEE00]/40 transition-colors duration-300">
                    <div className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-linear-to-r from-[#0077CC] via-[#7B00CC] to-[#C800DF] dark:from-[#00F0FF] dark:via-white dark:to-[#E100FF] group-hover:from-amber-600 group-hover:via-amber-500 group-hover:to-orange-500 dark:group-hover:from-[#FFEE00] dark:group-hover:via-[#FFEE00] dark:group-hover:to-amber-300 transition-all duration-300">
                      {formatVnd(plan.price)}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Thời hạn: {plan.durationDays} ngày
                    </div>
                  </div>

                  {/* Danh Sách Quyền Lợi */}
                  <ul className="space-y-2.5 pt-4">
                    {features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          size={16}
                          className="text-[#00A6FF] dark:text-[#00F0FF] group-hover:text-amber-500 dark:group-hover:text-[#FFEE00] shrink-0 transition-colors duration-300"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 relative z-20">
                  <button
                    type="button"
                    disabled={isDisabled || isPaying}
                    onClick={() => handleOpenPay(plan)}
                    className="w-full inline-flex items-center justify-center gap-2 text-sm px-4 py-2.5 rounded-xl font-black uppercase tracking-wider cursor-pointer select-none transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white bg-linear-to-r from-[#00A6FF] via-[#7C3AED] to-[#E100FF] shadow-[0_6px_18px_rgba(124,58,237,0.28)] dark:text-[#070913] dark:from-[#00F0FF] dark:via-[#00A6FF] dark:to-[#9D00FF] dark:shadow-[0_0_18px_rgba(0,240,255,0.32)] group-hover:text-[#070913] group-hover:from-[#FFEE00] group-hover:via-[#FFEE00] group-hover:to-amber-300 group-hover:shadow-[0_0_24px_rgba(255,238,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A6FF] dark:focus-visible:outline-[#00F0FF]"
                  >
                    {isPaying && (
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    )}
                    Chọn Gói Này
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Trợ lý linh vật Cyber Mascot với Bong bóng thoại Holographic */}
      <CyberMascotCompanion />

      {/* Modal Thanh Toán VietQR PayOS */}
      {showQrModal && order && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#00F0FF]/40 rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl dark:shadow-[0_0_40px_rgba(0,240,255,0.3)] relative">
            <button
              type="button"
              onClick={closeModal}
              className="absolute top-4 right-4 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-all active:scale-95 cursor-pointer"
              aria-label="Đóng cửa sổ"
            >
              <X size={20} />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-[#00F0FF]/15 text-[#00A6FF] dark:text-[#00F0FF] mx-auto flex items-center justify-center mb-2">
                <QrCode size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Quét Mã VietQR PayOS
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mở trang thanh toán PayOS để quét mã QR bằng ứng dụng ngân hàng
              </p>
            </div>

            {/* Thông tin đơn hàng */}
            <div className="rounded-2xl border border-slate-200 dark:border-[#162038] bg-slate-50 dark:bg-white/5 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Gói:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {order.planName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Số tiền:
                </span>
                <span className="font-black text-[#00A6FF] dark:text-[#00F0FF]">
                  {formatVnd(order.price)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Mã đơn:
                </span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                  {order.transactionCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Trạng thái:
                </span>
                <span className="font-bold text-amber-500">
                  {orderStatus ?? order.status}
                </span>
              </div>
            </div>

            {/* Đồng hồ đếm ngược */}
            <div className="flex items-center justify-center gap-2 text-xs font-bold">
              <Clock
                size={14}
                className={
                  isExpired
                    ? "text-rose-500"
                    : "text-[#00A6FF] dark:text-[#00F0FF]"
                }
              />
              {isExpired ? (
                <span className="text-rose-500">
                  Đơn hàng đã hết thời gian thanh toán
                </span>
              ) : (
                <span className="text-slate-600 dark:text-slate-300">
                  Còn lại: {formatCountdown(secondsLeft)}
                </span>
              )}
            </div>

            {order.checkoutUrl ? (
              <a
                href={order.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button
                  variant="primary"
                  className="w-full"
                  leftIcon={<ExternalLink size={16} />}
                >
                  Mở Trang Thanh Toán PayOS
                </Button>
              </a>
            ) : (
              <p className="text-[11px] text-center text-rose-500 font-semibold">
                Không nhận được liên kết thanh toán. Vui lòng thử lại.
              </p>
            )}

            <div className="text-center space-y-1">
              <div className="text-xs text-[#00A6FF] dark:text-[#00F0FF] font-mono font-bold animate-pulse">
                {orderStatus === "PENDING"
                  ? "Đang chờ hệ thống PayOS ghi nhận..."
                  : `Trạng thái: ${orderStatus}`}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Đơn hàng tự động hết hạn sau 15 phút
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={closeModal}
              >
                Đóng
              </Button>
              <Button
                variant="danger"
                className="flex-1 text-xs"
                isLoading={cancelling}
                disabled={orderStatus !== "PENDING"}
                onClick={handleCancelOrder}
              >
                Hủy Đơn
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
