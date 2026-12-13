import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Crown,
  Shield,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Check,
  ArrowLeft,
  Heart,
  History,
  Lock,
  Camera,
  Trash2,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { showToast, showConfirmDialog } from '../../../utils/alert';
import { formatDateVn, formatVnd } from '../../../utils/format';
import { subscribeAuthChanged } from '../../../utils/authEvents';
import { fetchClient } from '../../../api/fetchClient';
import { useAuthModal } from '../../auth/context/AuthModalContext';
import { authService, getFriendlyErrorMessage } from '../../auth/services/authService';
import { accountService } from '../services/accountService';
import { membershipService } from '../../membership/services/membershipService';
import { UserProfileResult } from '../types/account.types';
import { MyMembershipResult } from '../../membership/types/membership.types';

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&auto=format&fit=crop';

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { openLogin } = useAuthModal();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'membership' | 'security'>('profile');

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(localStorage.getItem('accessToken'))
  );
  const [profile, setProfile] = useState<UserProfileResult | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Form Profile State
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Membership State
  const [membership, setMembership] = useState<MyMembershipResult | null>(null);
  const [loadingMembership, setLoadingMembership] = useState(false);
  const [membershipLoaded, setMembershipLoaded] = useState(false);

  // Form Password State
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [changingPassword, setChangingPassword] = useState(false);

  // Tải hồ sơ khi mount và tự động tải lại ngay sau khi đăng nhập / đăng xuất
  // mà không cần người dùng phải nhấn F5.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const syncAuth = () => {
      const hasToken = Boolean(localStorage.getItem('accessToken'));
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
    if (activeTab !== 'membership' || membershipLoaded) {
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
      setFullName(data.name ?? '');
      setPhone(data.phone ?? '');
      setAddress(data.address ?? '');
    } catch (error) {
      if (!localStorage.getItem('accessToken')) {
        setIsAuthenticated(false);
        setProfile(null);
        return;
      }
      showToast.error(getFriendlyErrorMessage(error, 'Không tải được thông tin tài khoản.'));
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast.error('Họ và tên không được để trống!');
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
      setFullName(updated.name ?? '');
      setPhone(updated.phone ?? '');
      setAddress(updated.address ?? '');
      showToast.success('Đã cập nhật thông tin hồ sơ thành công!');
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, 'Cập nhật hồ sơ thất bại.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      showToast.error('Vui lòng chọn tệp hình ảnh hợp lệ!');
      return;
    }
    setUploadingAvatar(true);
    try {
      const updated = await accountService.uploadAvatar(file);
      setProfile(updated);
      showToast.success('Đã cập nhật ảnh đại diện!');
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, 'Upload ảnh đại diện thất bại.'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDeleteAvatar = async () => {
    const res = await showConfirmDialog({
      title: 'Xóa Ảnh Đại Diện?',
      text: 'Ảnh đại diện hiện tại sẽ được gỡ khỏi tài khoản của bạn.',
      confirmText: 'Xóa ảnh',
      cancelText: 'Hủy',
      icon: 'warning',
    });
    if (!res.isConfirmed) {
      return;
    }
    try {
      await accountService.deleteAvatar();
      setProfile((prev) => (prev ? { ...prev, profileUrl: null } : prev));
      showToast.success('Đã xóa ảnh đại diện.');
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, 'Xóa ảnh đại diện thất bại.'));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast.error('Vui lòng điền đầy đủ các trường mật khẩu!');
      return;
    }
    if (newPassword.length < 8) {
      showToast.error('Mật khẩu mới phải có tối thiểu 8 ký tự!');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast.error('Xác nhận mật khẩu mới không trùng khớp!');
      return;
    }

    setChangingPassword(true);
    try {
      await accountService.changePassword({ oldPassword: currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      const refreshed = await fetchClient.refreshToken();
      if (refreshed) {
        showToast.success('Đổi mật khẩu thành công!');
      } else {
        showToast.info('Đổi mật khẩu thành công, vui lòng đăng nhập lại.');
        authService.logout();
        navigate('/');
      }
    } catch (error) {
      showToast.error(getFriendlyErrorMessage(error, 'Đổi mật khẩu thất bại.'));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    const res = await showConfirmDialog({
      title: 'Đăng Xuất Tài Khoản?',
      text: 'Bạn sẽ cần đăng nhập lại để tiếp tục xem phim 4K và đồng bộ tiến độ cá nhân.',
      confirmText: 'Đăng Xuất',
      cancelText: 'Hủy',
      icon: 'warning',
    });

    if (res.isConfirmed) {
      authService.logout();
      showToast.info('Đã đăng xuất khỏi tài khoản.');
      navigate('/');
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
              Đăng nhập để xem và quản lý hồ sơ, gói VIP và bảo mật tài khoản của bạn.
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Thanh Điều Hướng & Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-[#162038] pb-4">
        <Link
          to="/"
          className="hover:text-slate-900 dark:hover:text-[#00F0FF] transition-colors flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Trang Chủ
        </Link>
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200 font-bold">Hồ Sơ & Cài Đặt Tài Khoản</span>
      </div>

      {/* Layout 2 Cột Chuẩn Điện Ảnh */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* CỘT TRÁI: THẺ HỒ SƠ & TRẠNG THÁI (4 COLS) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl text-center flex flex-col items-center gap-4 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#00F0FF]/10 rounded-full blur-2xl pointer-events-none" />

            {/* Avatar Viền Neon Cyan */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-linear-to-tr from-[#00A6FF] to-[#00F0FF] p-0.5 shadow-[0_0_25px_rgba(0,240,255,0.4)]">
                <img
                  src={profile?.profileUrl || FALLBACK_AVATAR}
                  alt="Avatar"
                  className="w-full h-full rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
              </div>
              <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#070913] border-2 border-[#00F0FF] flex items-center justify-center text-[#00F0FF]">
                <Crown size={14} />
              </div>
              <div className="absolute inset-0 rounded-full bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="w-8 h-8 rounded-full bg-[#00F0FF] text-[#070913] flex items-center justify-center cursor-pointer disabled:opacity-50"
                  aria-label="Đổi ảnh đại diện"
                >
                  {uploadingAvatar ? (
                    <span className="w-3.5 h-3.5 border-2 border-[#070913] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera size={15} />
                  )}
                </button>
                {profile?.profileUrl && (
                  <button
                    type="button"
                    onClick={handleDeleteAvatar}
                    className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center cursor-pointer"
                    aria-label="Xóa ảnh đại diện"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            {/* Tên & Gói VIP */}
            <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">
                {profile?.name || 'Người dùng'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{profile?.email}</p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5">
                {profile?.isVip ? (
                  <>
                    <Badge variant="vip">VIP</Badge>
                    {profile.currentPlanName && <Badge variant="cyan">{profile.currentPlanName}</Badge>}
                  </>
                ) : (
                  <Badge variant="quality">Thành viên thường</Badge>
                )}
              </div>
            </div>

            {/* Thống Kê Nhanh */}
            <div className="grid grid-cols-2 gap-3 w-full pt-4 border-t border-slate-100 dark:border-white/5">
              <Link
                to="/favorites"
                className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-rose-500/10 border border-slate-200 dark:border-white/10 transition-colors text-center cursor-pointer group"
              >
                <div className="text-base font-black text-slate-900 dark:text-slate-100 group-hover:text-rose-500 flex items-center justify-center gap-1">
                  <Heart size={14} className="text-rose-500 fill-rose-500" />
                  <span>Bộ Sưu Tập</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Phim Yêu Thích</div>
              </Link>

              <Link
                to="/history"
                className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-cyan-500/10 border border-slate-200 dark:border-white/10 transition-colors text-center cursor-pointer group"
              >
                <div className="text-base font-black text-slate-900 dark:text-slate-100 group-hover:text-[#00F0FF] flex items-center justify-center gap-1">
                  <History size={14} className="text-[#00F0FF]" />
                  <span>Tiếp Tục Xem</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Lịch Sử Phát</div>
              </Link>
            </div>

            {/* Nút Đăng Xuất */}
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

        {/* CỘT PHẢI: NỘI DUNG QUẢN LÝ THEO TAB (8 COLS) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs Menu */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038]">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white dark:bg-[#070913] text-[#00A6FF] dark:text-[#00F0FF] shadow-md border border-slate-200 dark:border-[#00F0FF]/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <User size={15} />
              <span>Hồ Sơ Cá Nhân</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('membership')}
              className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'membership'
                  ? 'bg-white dark:bg-[#070913] text-amber-500 dark:text-[#FFEE00] shadow-md border border-slate-200 dark:border-[#FFEE00]/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Crown size={15} />
              <span>Gói VIP & Dịch Vụ</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`flex-1 min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'security'
                  ? 'bg-white dark:bg-[#070913] text-rose-500 dark:text-rose-400 shadow-md border border-slate-200 dark:border-rose-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Shield size={15} />
              <span>Bảo Mật & Mật Khẩu</span>
            </button>
          </div>

          {/* TAB 1: HỒ SƠ CÁ NHÂN */}
          {activeTab === 'profile' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                  Thông Tin Tài Khoản
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cập nhật họ tên và thông tin liên lạc để nhận thông báo phim mới nhất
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
                      <Mail size={13} className="text-[#00F0FF]" /> Địa chỉ Email:
                    </label>
                    <input
                      type="email"
                      value={profile?.email ?? ''}
                      disabled
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Phone size={13} className="text-[#00F0FF]" /> Số điện thoại:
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
          )}

          {/* TAB 2: GÓI VIP & QUYỀN LỢI */}
          {activeTab === 'membership' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Crown size={18} className="text-[#FFEE00]" /> Gói Thành Viên Hiện Tại
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Thông tin gói VIP đang kích hoạt trên tài khoản của bạn
                  </p>
                </div>
                <Link to="/vip">
                  <Button
                    variant="primary"
                    className="min-h-[40px] px-5 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(255,238,0,0.3)] bg-linear-to-r from-amber-500 to-[#FFEE00] text-slate-950 cursor-pointer"
                  >
                    {membership && !membership.isExpired ? 'Gia Hạn Gói VIP' : 'Đăng Ký Gói VIP'}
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
                    Còn lại {membership.daysRemaining} ngày • Giá gói {formatVnd(membership.price)}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-700 dark:text-slate-300">
                    {membership.videoQuality && (
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-[#00F0FF]" /> Chất lượng {membership.videoQuality}
                      </div>
                    )}
                    {membership.maxDevices != null && (
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-[#00F0FF]" /> Đăng nhập cùng lúc{' '}
                        {membership.maxDevices} thiết bị
                      </div>
                    )}
                    {membership.canDownload && (
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-[#00F0FF]" /> Tải phim xem offline
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-[#00F0FF]" /> Không quảng cáo làm phiền
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-slate-50 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 text-center space-y-2">
                  <Crown size={28} className="mx-auto text-slate-400" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    Bạn chưa có gói VIP đang hoạt động
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nâng cấp VIP để xem phim 4K Ultra HD, không quảng cáo và tải phim offline.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: BẢO MẬT & ĐỔI MẬT KHẨU */}
          {activeTab === 'security' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0d1224] border border-slate-200 dark:border-[#162038] shadow-xl space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Lock size={18} className="text-rose-500" /> Đổi Mật Khẩu Đăng Nhập
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Để bảo mật tài khoản, vui lòng sử dụng mật khẩu có tối thiểu 8 ký tự
                </p>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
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

                <div className="pt-2">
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
          )}
        </div>
      </div>
    </div>
  );
};
