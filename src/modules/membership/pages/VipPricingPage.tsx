import React, { useEffect, useRef, useState } from 'react';
import { Crown, Check, QrCode, X, ExternalLink, Clock } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { showToast } from '../../../utils/alert';
import { formatVnd } from '../../../utils/format';
import { useAuthModal } from '../../auth/context/AuthModalContext';
import { getFriendlyErrorMessage } from '../../auth/services/authService';
import { notifyProfileChanged } from '../../../utils/profileEvents';
import { CyberMascotCompanion } from '../components/CyberMascotCompanion';
import { membershipService } from '../services/membershipService';
import { paymentService } from '../../payment/services/paymentService';
import { MembershipPlanResult } from '../types/membership.types';
import { PaymentOrderResult, PaymentOrderStatus } from '../../payment/types/payment.types';

const ORDER_TTL_SECONDS = 15 * 60;

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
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
  const [orderStatus, setOrderStatus] = useState<PaymentOrderStatus | null>(null);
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
          showToast.error(getFriendlyErrorMessage(error, 'Không tải được bảng giá VIP.'));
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
        if (latest.status === 'COMPLETED' && !completedHandled) {
          completedHandled = true;
          setOrder(latest);
          notifyProfileChanged();
          showToast.success('Thanh toán thành công! Bạn đã được kích hoạt VIP.');
          closeModal();
        } else if (
          latest.status === 'FAILED' ||
          latest.status === 'CANCELLED' ||
          latest.status === 'REFUNDED'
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
    const token = localStorage.getItem('accessToken');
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
        window.open(created.checkoutUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, 'Không tạo được đơn thanh toán.'));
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
      showToast.info('Đã hủy đơn thanh toán.');
      closeModal();
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, 'Hủy đơn thanh toán thất bại.'));
    } finally {
      setCancelling(false);
    }
  };

  const bestValueSlug =
    plans.length > 0
      ? plans.reduce((best, plan) =>
          plan.price / plan.durationDays < best.price / best.durationDays ? plan : best
        ).slug
      : null;

  const isExpired = secondsLeft <= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Tiêu đề trang */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-[#FFEE00]/15 border border-amber-300 dark:border-[#FFEE00]/30 text-amber-600 dark:text-[#FFEE00] text-xs font-bold uppercase tracking-wider">
          <Crown size={15} /> Nâng Cấp Hội Viên VIP
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
          Thanh Toán VietQR Tự Động Với PayOS
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Kích hoạt ngay lập tức qua mã QR ngân hàng nội địa. Không cần thẻ tín dụng, quét mã là xong.
        </p>
      </div>

      {/* Bảng giá */}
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
            {plansLoadFailed ? 'Không tải được các gói VIP' : 'Hiện chưa có gói VIP nào được mở bán'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {plansLoadFailed
              ? 'Kiểm tra kết nối đến máy chủ rồi tải lại trang để thử lại.'
              : 'Vui lòng quay lại sau để cập nhật các gói thành viên mới nhất.'}
          </p>
          {plansLoadFailed && (
            <Button variant="outline" onClick={() => window.location.reload()}>
              Thử lại
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {plans.map((plan) => {
            const isPopular = plan.slug === bestValueSlug;
            const features = buildFeatures(plan);
            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative ${
                  isPopular
                    ? 'bg-linear-to-b from-purple-50/80 via-white to-amber-50/60 dark:from-[#1b1236] dark:to-[#0d1224] border-2 border-amber-400 dark:border-[#FFEE00] shadow-xl dark:shadow-[0_0_35px_rgba(255,238,0,0.25)] scale-100 md:scale-105 z-10'
                    : 'bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] hover:border-[#00A6FF] dark:hover:border-[#00F0FF]/40 shadow-sm'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FFEE00] text-black font-black text-[11px] px-3.5 py-1 rounded-full uppercase tracking-wider shadow-[0_0_12px_#FFEE00]">
                    Phổ Biến Nhất
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {plan.description || 'Trải nghiệm xem phim chất lượng cao trên mọi thiết bị'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-[#162038]">
                    <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                      {formatVnd(plan.price)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Thời hạn: {plan.durationDays} ngày
                    </div>
                  </div>

                  {/* Danh Sách Quyền Lợi */}
                  <ul className="space-y-2.5 pt-4">
                    {features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <Check
                          size={16}
                          className={
                            isPopular
                              ? 'text-amber-500 dark:text-[#FFEE00] shrink-0'
                              : 'text-[#00A6FF] dark:text-[#00F0FF] shrink-0'
                          }
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 relative z-20">
                  <Button
                    variant={isPopular ? 'glow' : 'secondary'}
                    className="w-full"
                    isLoading={payingSlug === plan.slug}
                    disabled={payingSlug !== null && payingSlug !== plan.slug}
                    onClick={() => handleOpenPay(plan)}
                  >
                    Chọn Gói Này
                  </Button>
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
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Quét Mã VietQR PayOS</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mở trang thanh toán PayOS để quét mã QR bằng ứng dụng ngân hàng
              </p>
            </div>

            {/* Thông tin đơn hàng */}
            <div className="rounded-2xl border border-slate-200 dark:border-[#162038] bg-slate-50 dark:bg-white/5 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Gói:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{order.planName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Số tiền:</span>
                <span className="font-black text-[#00A6FF] dark:text-[#00F0FF]">
                  {formatVnd(order.price)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Mã đơn:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                  {order.transactionCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Trạng thái:</span>
                <span className="font-bold text-amber-500">{orderStatus ?? order.status}</span>
              </div>
            </div>

            {/* Đồng hồ đếm ngược */}
            <div className="flex items-center justify-center gap-2 text-xs font-bold">
              <Clock size={14} className={isExpired ? 'text-rose-500' : 'text-[#00A6FF] dark:text-[#00F0FF]'} />
              {isExpired ? (
                <span className="text-rose-500">Đơn hàng đã hết thời gian thanh toán</span>
              ) : (
                <span className="text-slate-600 dark:text-slate-300">
                  Còn lại: {formatCountdown(secondsLeft)}
                </span>
              )}
            </div>

            {order.checkoutUrl ? (
              <a href={order.checkoutUrl} target="_blank" rel="noopener noreferrer" className="block">
                <Button variant="primary" className="w-full" leftIcon={<ExternalLink size={16} />}>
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
                {orderStatus === 'PENDING' ? 'Đang chờ hệ thống PayOS ghi nhận...' : `Trạng thái: ${orderStatus}`}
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
                disabled={orderStatus !== 'PENDING'}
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
