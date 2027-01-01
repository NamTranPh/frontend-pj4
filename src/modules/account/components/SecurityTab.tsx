import type React from "react";
import { Lock } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { AccountSessions } from "./AccountSessions";

type Props = { currentPassword: string; setCurrentPassword: (value: string) => void; newPassword: string; setNewPassword: (value: string) => void; confirmPassword: string; setConfirmPassword: (value: string) => void; changingPassword: boolean; handleChangePassword: (event: React.FormEvent) => void };

export function SecurityTab({ currentPassword, setCurrentPassword, newPassword, setNewPassword, confirmPassword, setConfirmPassword, changingPassword, handleChangePassword }: Props) {
  return (
<div className="space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Lock size={18} className="text-rose-500" /> Đổi Mật Khẩu
                    Đăng Nhập
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Để bảo mật tài khoản, vui lòng sử dụng mật khẩu có tối thiểu
                    8 ký tự
                  </p>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Mật khẩu hiện tại:
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070913] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500 transition-colors"
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Mật khẩu mới:
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070913] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#00F0FF] transition-colors"
                      placeholder="Ít nhất 8 ký tự..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Xác nhận mật khẩu mới:
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070913] border border-slate-200 dark:border-[#162038] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#00F0FF] transition-colors"
                      placeholder="Nhập lại mật khẩu mới..."
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button
                      type="submit"
                      variant="danger"
                      isLoading={changingPassword}
                      className="min-h-[42px] px-6 text-xs font-bold shadow-md cursor-pointer"
                    >
                      Xác Nhận Đổi Mật Khẩu
                    </Button>
                  </div>
                </form>
              </div>
              <AccountSessions />
            </div>
  );
}
