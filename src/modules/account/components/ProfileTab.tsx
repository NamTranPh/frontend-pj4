import type React from "react";
import { User, Mail, Phone, MapPin } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import type { UserProfileResult } from "../types/account.types";

type Props = { profile: UserProfileResult | null; fullName: string; setFullName: (value: string) => void; phone: string; setPhone: (value: string) => void; address: string; setAddress: (value: string) => void; savingProfile: boolean; handleUpdateProfile: (event: React.FormEvent) => void };

export function ProfileTab({ profile, fullName, setFullName, phone, setPhone, address, setAddress, savingProfile, handleUpdateProfile }: Props) {
  return (
<div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                  Thông Tin Tài Khoản
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cập nhật họ tên và thông tin liên lạc để nhận thông báo phim
                  mới nhất
                </p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <User size={13} className="text-[#00F0FF]" /> Họ và tên:
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070913] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#00F0FF] transition-colors"
                      placeholder="Nhập họ và tên..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Mail size={13} className="text-[#00F0FF]" /> Địa chỉ
                      Email:
                    </label>
                    <input
                      type="email"
                      value={profile?.email ?? ""}
                      disabled
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Phone size={13} className="text-[#00F0FF]" /> Số điện
                      thoại:
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070913] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#00F0FF] transition-colors"
                      placeholder="09xx xxx xxx"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <MapPin size={13} className="text-[#00F0FF]" /> Địa chỉ:
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070913] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#00F0FF] transition-colors"
                      placeholder="Nhập địa chỉ..."
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={savingProfile}
                    className="min-h-[42px] px-6 text-xs font-bold shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer"
                  >
                    Lưu Thay Đổi
                  </Button>
                </div>
              </form>
            </div>
  );
}
