import { ROUTES } from "../../../config/routes.config";
import { Link } from "react-router-dom";
import { Crown, Check, AlertCircle, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { PaymentHistory } from "./PaymentHistory";
import { formatDateVn, formatVnd } from "../../../utils/format";
import type { MyMembershipResult } from "../../membership/types/membership.types";

type Props = {
  membership: MyMembershipResult | null;
  loadingMembership: boolean;
};

export function MembershipTab({ membership, loadingMembership }: Props) {
  const isActive = Boolean(membership && !membership.isExpired);
  const isExpired = Boolean(membership && membership.isExpired);

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
          Gói Thành Viên Hiện Tại
        </h3>

        {isActive && (
          <Link to={ROUTES.VIP}>
            <Button
              variant="primary"
              className="min-h-[40px] px-5 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(255,238,0,0.3)] bg-linear-to-r from-amber-500 to-[#FFEE00] text-slate-950 cursor-pointer"
            >
              Gia Hạn Gói VIP
            </Button>
          </Link>
        )}
      </div>

      {loadingMembership ? (
        <div className="h-44 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
      ) : isExpired && membership ? (
        /* 1. TRẠNG THÁI: ĐANG HOẠT ĐỘNG */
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
                <Check size={14} className="text-[#00F0FF]" /> Chất lượng{" "}
                {membership.videoQuality}
              </div>
            )}
            {membership.maxDevices != null && (
              <div className="flex items-center gap-2">
                <Check size={14} className="text-[#00F0FF]" /> Đăng nhập cùng
                lúc {membership.maxDevices} thiết bị
              </div>
            )}
          </div>
        </div>
      ) : isActive && membership ? (
        /* 2. TRẠNG THÁI: ĐÃ HẾT HẠN */
        <div className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/25 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                {membership.planName}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-lg">
              Đã Hết Hạn
            </span>
          </div>

          <div className="space-y-1">
            <h4 className="text-lg font-black text-slate-900 dark:text-slate-100">
              Gói VIP của bạn đã hết hạn vào {formatDateVn(membership.endDate)}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Hãy gia hạn hoặc chọn gói mới để tiếp tục tận hưởng chất lượng cao
              và không giới hạn thiết bị.
            </p>
          </div>

          <div className="pt-1">
            <Link to={ROUTES.VIP} className="inline-block">
              <Button
                variant="primary"
                className="min-h-[40px] px-5 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white cursor-pointer flex items-center gap-2"
              >
                Gia Hạn Ngay <ArrowRight size={14} />
              </Button>
            </Link>
            <Link to={ROUTES.VIP} className="inline-block">
              <Button
                variant="primary"
                className="min-h-[40px] px-5 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(255,238,0,0.3)] bg-linear-to-r from-amber-500 to-[#FFEE00] text-slate-950 cursor-pointer"
              >
                Gia Hạn Gói VIP
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        /* 3. TRẠNG THÁI: CHƯA CÓ GÓI NÀO */
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/15 flex flex-col items-center text-center space-y-4">
          <div className="space-y-1 max-w-md">
            <p className="text-base font-black text-slate-800 dark:text-slate-100">
              Bạn chưa có gói đăng ký nào
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Nâng cấp lên thành viên VIP để mở khóa toàn bộ tính năng, xem chất
              lượng cao và đăng nhập trên nhiều thiết bị cùng lúc.
            </p>
          </div>

          <Link to={ROUTES.VIP}>
            <Button
              variant="primary"
              className="min-h-[42px] px-6 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(255,238,0,0.25)] bg-linear-to-r from-amber-500 to-[#FFEE00] text-slate-950 cursor-pointer flex items-center gap-2"
            >
              Đăng Ký Dịch Vụ <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      )}

      <PaymentHistory />
    </div>
  );
}
