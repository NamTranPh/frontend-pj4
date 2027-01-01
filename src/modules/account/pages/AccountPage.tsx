import {
  ArrowLeft,
  Camera,
  Crown,
  Heart,
  History,
  Flag,
  MessageSquare,
  LogOut,
  Shield,
  User,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { ROUTES } from "../../../config/routes.config";
import { env } from "../../../config/env";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { fetchClient } from "../../../api/fetchClient";
import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { showConfirmDialog, showToast } from "../../../utils/alert";
import { subscribeAuthChanged } from "../../../utils/authEvents";
import { notifyProfileChanged } from "../../../utils/profileEvents";
import { useAuthModal } from "../../auth/context/AuthModalContext";
import { authService } from "../../auth/services/authService";
import { getFriendlyErrorMessage } from "../../../api/errorPresentation";
import { membershipService } from "../../membership/services/membershipService";
import { MyMembershipResult } from "../../membership/types/membership.types";
import { AvatarEditModal } from "../components/AvatarEditModal";
import { MembershipTab } from "../components/MembershipTab";
import { ProfileTab } from "../components/ProfileTab";
import { SecurityTab } from "../components/SecurityTab";
import { accountService } from "../services/accountService";
import { UserProfileResult } from "../types/account.types";

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { openLogin } = useAuthModal();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<
    "profile" | "membership" | "security"
  >(() =>
    searchParams.get("tab") === "membership" ? "membership" : "profile",
  );
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const selectTab = (tab: "profile" | "membership" | "security") => {
    setActiveTab(tab);
    setSearchParams(tab === "profile" ? {} : { tab }, { replace: true });
  };

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(localStorage.getItem("accessToken")),
  );
  const [profile, setProfile] = useState<UserProfileResult | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  useEffect(() => {
    const tab = searchParams.get("tab");
    setActiveTab(tab === "membership" || tab === "security" ? tab : "profile");
  }, [searchParams]);
  const [membership, setMembership] = useState<MyMembershipResult | null>(null);
  const [loadingMembership, setLoadingMembership] = useState(false);
  const [membershipLoaded, setMembershipLoaded] = useState(false);
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [changingPassword, setChangingPassword] = useState(false);
  useEffect(() => {
    const syncAuth = () => {
      const hasToken = Boolean(localStorage.getItem("accessToken"));
      setIsAuthenticated(hasToken);
      if (hasToken) {
        void loadProfile();
      } else {
        setProfile(null);
        setLoadingProfile(false);
        setMembership(null);
        setMembershipLoaded(false);
      }
    };

    syncAuth();
    return subscribeAuthChanged(syncAuth);
  }, []);

  useEffect(() => {
    if (activeTab !== "membership" || membershipLoaded) {
      return;
    }
    let cancelled = false;
    setLoadingMembership(true);
    membershipService
      .getMyMembership()
      .then((data) => {
        if (!cancelled) {
          setMembership(data);
          setMembershipLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMembership(null);
          setMembershipLoaded(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingMembership(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, membershipLoaded]);

  const loadProfile = async () => {
    setLoadingProfile(true);
    try {
      const data = await accountService.getMe();
      setProfile(data);
      notifyProfileChanged();
      setFullName(data.name ?? "");
      setPhone(data.phone ?? "");
      setAddress(data.address ?? "");
    } catch (error) {
      if (!localStorage.getItem("accessToken")) {
        setIsAuthenticated(false);
        setProfile(null);
        return;
      }
      showToast.error(
        getFriendlyErrorMessage(error, "Không tải được thông tin tài khoản."),
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast.error("Họ và tên không được để trống!");
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await accountService.updateProfile({
        name: fullName.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
      });
      setProfile(updated);
      notifyProfileChanged();
      setFullName(updated.name ?? "");
      setPhone(updated.phone ?? "");
      setAddress(updated.address ?? "");
      showToast.success("Đã cập nhật thông tin hồ sơ thành công!");
    } catch (error) {
      showToast.error(
        getFriendlyErrorMessage(error, "Cập nhật hồ sơ thất bại."),
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCropComplete = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const updated = await accountService.uploadAvatar(file);
      setProfile(updated);
      notifyProfileChanged();
      showToast.success("Đã cập nhật ảnh đại diện!");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDeleteAvatar = async (): Promise<boolean> => {
    const res = await showConfirmDialog({
      title: "Xóa Ảnh Đại Diện?",
      text: "Ảnh đại diện hiện tại sẽ được gỡ khỏi tài khoản của bạn.",
      confirmText: "Xóa ảnh",
      cancelText: "Hủy",
      icon: "warning",
    });
    if (!res.isConfirmed) {
      return false;
    }
    try {
      await accountService.deleteAvatar();
      setProfile((prev) => (prev ? { ...prev, profileUrl: null } : prev));
      notifyProfileChanged();
      showToast.success("Đã xóa ảnh đại diện.");
      return true;
    } catch (error) {
      showToast.error(
        getFriendlyErrorMessage(error, "Xóa ảnh đại diện thất bại."),
      );
      return false;
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast.error("Vui lòng điền đầy đủ các trường mật khẩu!");
      return;
    }
    if (newPassword.length < 8) {
      showToast.error("Mật khẩu mới phải có tối thiểu 8 ký tự!");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast.error("Xác nhận mật khẩu mới không trùng khớp!");
      return;
    }

    setChangingPassword(true);
    try {
      await accountService.changePassword({
        oldPassword: currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      const refreshed = await fetchClient.refreshToken();
      if (refreshed) {
        showToast.success("Đổi mật khẩu thành công!");
      } else {
        showToast.info("Đổi mật khẩu thành công, vui lòng đăng nhập lại.");
        authService.logout();
        navigate(ROUTES.ROOT);
      }
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, "Đổi mật khẩu thất bại."));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    const res = await showConfirmDialog({
      title: "Đăng Xuất Tài Khoản?",
      text: "Bạn sẽ cần đăng nhập lại để tiếp tục xem phim 4K và đồng bộ tiến độ cá nhân.",
      confirmText: "Đăng Xuất",
      cancelText: "Hủy",
      icon: "warning",
    });

    if (res.isConfirmed) {
      authService.logout();
      showToast.info("Đã đăng xuất khỏi tài khoản.");
      navigate(ROUTES.ROOT);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00A6FF] dark:text-[#00F0FF] flex items-center justify-center">
            <User size={26} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">
              Vui Lòng Đăng Nhập
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đăng nhập để xem và quản lý hồ sơ, gói VIP và bảo mật tài khoản
              của bạn.
            </p>
          </div>
          <Button variant="primary" className="w-full" onClick={openLogin}>
            Đăng Nhập Ngay
          </Button>
        </div>
      </div>
    );
  }

  if (loadingProfile) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center justify-center gap-4 text-slate-400">
        <span className="w-10 h-10 border-2 border-[#00F0FF] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold">Đang tải hồ sơ tài khoản...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      <div className="hidden lg:inline">
        <Link
          to={ROUTES.ROOT}
          aria-label={`Quay lại ${env.appName}`}
          className="inline-flex items-center justify-center gap-2 hover:text-[#00F0FF] "
        >
          <ArrowLeft size={22} aria-hidden="true" />
          <span>Quay lại {env.appName}</span>
        </Link>
      </div>
      <div className="lg:mt-2 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl text-center flex flex-col items-center gap-4 relative overflow-hidden">
              <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#00F0FF]/10 rounded-full blur-2xl pointer-events-none" />
              <div className="relative">
                <div className="w-28 h-28 rounded-full bg-linear-to-tr from-[#00A6FF] to-[#00F0FF] p-0.5 shadow-[0_0_25px_rgba(0,240,255,0.4)]">
                  <Avatar
                    src={profile?.profileUrl}
                    name={profile?.name}
                    alt="Ảnh đại diện tài khoản"
                    size="2xl"
                    shape="circle"
                    loading="eager"
                    className="w-full h-full border-0 bg-sky-50 dark:bg-[#070913]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  disabled={uploadingAvatar}
                  aria-label="Xem và chỉnh sửa ảnh đại diện"
                  className="absolute bottom-0 right-0 grid h-9 w-9 place-items-center rounded-full border-2 border-[#00A6FF] bg-white text-[#1765c1] shadow-lg hover:bg-sky-100 dark:border-[#00F0FF] dark:bg-[#070913] dark:text-[#00F0FF] dark:hover:bg-[#00F0FF] dark:hover:text-[#070913] disabled:opacity-50"
                >
                  {uploadingAvatar ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <Camera size={17} />
                  )}
                </button>
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">
                  {profile?.name || "Người dùng"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile?.email}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5">
                  {profile?.isVip ? (
                    <>
                      <Badge variant="vip">VIP</Badge>
                      {profile.currentPlanName && (
                        <Badge variant="cyan">{profile.currentPlanName}</Badge>
                      )}
                    </>
                  ) : (
                    <Badge variant="quality">Thành viên thường</Badge>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-3 w-full">
                <Link
                  to={ROUTES.FAVORITES}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-rose-500/10 border border-slate-200 dark:border-white/10 transition-colors text-center cursor-pointer group"
                >
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-rose-500 flex items-center justify-center gap-1">
                    <Heart size={15} className="text-rose-500 fill-rose-500" />
                    Danh sách phim yêu thích
                  </span>
                </Link>

                <Link
                  to={ROUTES.HISTORY}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-cyan-500/10 border border-slate-200 dark:border-white/10 transition-colors text-center cursor-pointer group"
                >
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-[#00F0FF] flex items-center justify-center gap-1">
                    <History size={15} className="text-[#00F0FF]" />
                    Lịch Sử Xem Của Tôi
                  </span>
                </Link>

                <Link
                  to={ROUTES.REPORTS}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-amber-500/10 border border-slate-200 dark:border-white/10 transition-colors text-center cursor-pointer group"
                >
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-amber-500 flex items-center justify-center gap-1">
                    <Flag size={15} className="text-amber-500" />
                    Báo Lỗi Đã Gửi
                  </span>
                </Link>

                <Link
                  to={ROUTES.MY_COMMENTS}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-cyan-500/10 border border-slate-200 dark:border-white/10 transition-colors text-center cursor-pointer group"
                >
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-cyan-500 flex items-center justify-center gap-1">
                    <MessageSquare size={15} className="text-cyan-500" />
                    Bình Luận Của Tôi
                  </span>
                </Link>
              </div>

              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full min-h-[42px] rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/10 flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <LogOut size={15} />
                <span>Đăng Xuất Tài Khoản</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038]">
              <button
                type="button"
                onClick={() => selectTab("profile")}
                className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "profile"
                    ? "bg-white dark:bg-[#070913] text-[#00A6FF] dark:text-[#00F0FF] shadow-md border border-slate-200 dark:border-[#00F0FF]/30"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <User size={15} />
                <span>Hồ Sơ Cá Nhân</span>
              </button>

              <button
                type="button"
                onClick={() => selectTab("membership")}
                className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "membership"
                    ? "bg-white dark:bg-[#070913] text-amber-500 dark:text-[#FFEE00] shadow-md border border-slate-200 dark:border-[#FFEE00]/30"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Crown size={15} />
                <span>Gói đăng ký & Dịch vụ</span>
              </button>

              <button
                type="button"
                onClick={() => selectTab("security")}
                className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "security"
                    ? "bg-white dark:bg-[#070913] text-rose-500 dark:text-rose-400 shadow-md border border-slate-200 dark:border-rose-500/30"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Shield size={15} />
                <span>Bảo Mật & Mật Khẩu</span>
              </button>
            </div>
            {activeTab === "profile" && (
              <ProfileTab
                profile={profile}
                fullName={fullName}
                setFullName={setFullName}
                phone={phone}
                setPhone={setPhone}
                address={address}
                setAddress={setAddress}
                savingProfile={savingProfile}
                handleUpdateProfile={handleUpdateProfile}
              />
            )}
            {activeTab === "membership" && (
              <MembershipTab
                membership={membership}
                loadingMembership={loadingMembership}
              />
            )}
            {activeTab === "security" && (
              <SecurityTab
                currentPassword={currentPassword}
                setCurrentPassword={setCurrentPassword}
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                changingPassword={changingPassword}
                handleChangePassword={handleChangePassword}
              />
            )}
          </div>
        </div>
        <AvatarEditModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
          currentAvatarUrl={profile?.profileUrl}
          name={profile?.name}
          onSaveAvatar={handleCropComplete}
          onDeleteAvatar={handleDeleteAvatar}
        />
      </div>
    </div>
  );
};
