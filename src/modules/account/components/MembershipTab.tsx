import { ROUTES } from '../../../config/routes.config';
import type React from "react";
import { Link } from "react-router-dom";
import { Crown, Check } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { PaymentHistory } from "./PaymentHistory";
import { formatDateVn, formatVnd } from "../../../utils/format";
import type { MyMembershipResult } from "../../membership/types/membership.types";

type Props = { membership: MyMembershipResult | null; loadingMembership: boolean };

export function MembershipTab({ membership, loadingMembership }: Props) {
  return (
<div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Crown size={18} className="text-[#FFEE00]" /> Gói Thành
                    Viên Hiện Tại
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Thông tin gói VIP đang kích hoạt trên tài khoản của bạn
                  </p>
                </div>
                <Link to={ROUTES.VIP}>
                  <Button
                    variant="primary"
                    className="min-h-[40px] px-5 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(255,238,0,0.3)] bg-linear-to-r from-amber-500 to-[#FFEE00] text-slate-950 cursor-pointer"
                  >
                    {membership && !membership.isExpired
                      ? "Gia Hạn Gói VIP"
                      : "Đăng Ký Gói VIP"}
                  </Button>
                </Link>
              </div>

              {loadingMembership ? (
                <div className="h-40 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
              ) : membership && !membership.isExpired ? (
                <div className="p-6 rounded-2xl bg-linear-to-br from-amber-500/10 via-transparent to-[#00F0FF]/10 border border-amber-500/30 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-500 dark:text-[#FFEE00]">
                      {membership.planName}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                      Đang Hoạt Động
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
                    Hạn sử dụng: {formatDateVn(membership.endDate)}
                  </div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Còn lại {membership.daysRemaining} ngày • Giá gói{" "}
                    {formatVnd(membership.price)}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-700 dark:text-slate-300">
                    {membership.videoQuality && (
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-[#00F0FF]" /> Chất
                        lượng {membership.videoQuality}
                      </div>
                    )}
                    {membership.maxDevices != null && (
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-[#00F0FF]" /> Đăng nhập
                        cùng lúc {membership.maxDevices} thiết bị
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-slate-50 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 text-center space-y-2">
                  <Crown size={28} className="mx-auto text-slate-400" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    Bạn chưa có gói VIP đang hoạt động
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Xem các gói đăng ký và quyền lợi cụ thể của từng gói.
                  </p>
                </div>
              )}
              <PaymentHistory />
            </div>
  );
}
