import { ROUTES, routeTo } from "../../config/routes.config";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Film,
  Crown,
  User,
  Menu,
  X,
  ChevronDown,
  Heart,
  Bell,
  Check,
  Ellipsis,
  RefreshCw,
  Trash2,
  History,
  LogOut,
  Flame,
  Tv,
} from "lucide-react";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";
import { Avatar } from "../ui/Avatar";
import { GenreIcon } from "../ui/GenreIcon";
import { useAuthModal } from "../../modules/auth/context/AuthModalContext";
import { authService } from "../../modules/auth/services/authService";
import { subscribeAuthChanged } from "../../utils/authEvents";
import { MobileDrawer } from "./MobileDrawer";
import { favoriteService } from "../../modules/favorites/services/favoriteService";
import { movieService } from "../../modules/movies/services/movieService";
import type { GenreDto } from "../../modules/movies/types/movie.types";
import {
  notificationService,
  type NotificationDto,
} from "../../modules/notifications/notificationService";
import { accountService } from "../../modules/account/services/accountService";
import type { UserProfileResult } from "../../modules/account/types/account.types";
import { subscribeProfileChanged } from "../../utils/profileEvents";

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGenresOpen, setIsGenresOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem("accessToken"));
  });
  const [favoritesCount, setFavoritesCount] = useState<number>(0);
  const [profile, setProfile] = useState<UserProfileResult | null>(null);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [notificationsError, setNotificationsError] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationFilter, setNotificationFilter] = useState<
    "all" | "unread"
  >("all");
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [notificationItemMenuId, setNotificationItemMenuId] = useState<
    string | null
  >(null);
  const [notificationItemMenuPosition, setNotificationItemMenuPosition] =
    useState({ top: 0, left: 0 });
  const [genres, setGenres] = useState<GenreDto[]>([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const genresDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { openLogin } = useAuthModal();

  const currentMovieType =
    location.pathname === ROUTES.MOVIES
      ? (new URLSearchParams(location.search).get("type")?.toUpperCase() ??
        null)
      : null;

  const primaryNavItems = [
    {
      label: "Trang Chủ",
      to: ROUTES.ROOT,
      isActive: location.pathname === ROUTES.ROOT,
    },
    {
      label: "Phim Lẻ",
      to: routeTo.movies({ type: "SINGLE" }),
      isActive: currentMovieType === "SINGLE",
    },
    {
      label: "Phim Bộ",
      to: routeTo.movies({ type: "SERIES" }),
      isActive: currentMovieType === "SERIES",
    },
  ];

  const getPrimaryNavClass = (isActive: boolean) =>
    `group relative px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 ease-out active:translate-y-0 ${
      isActive
        ? "text-[#00A6FF] dark:text-[#00F0FF] bg-blue-50/80 dark:bg-[#00F0FF]/10 border-blue-200 dark:border-[#00F0FF]/35 shadow-xs dark:shadow-[0_0_12px_rgba(0,240,255,0.25)] hover:bg-blue-100/80 dark:hover:bg-[#00F0FF]/15 hover:border-blue-300 dark:hover:border-[#00F0FF]/55 hover:shadow-[0_0_16px_rgba(0,166,255,0.22)] dark:hover:shadow-[0_0_18px_rgba(0,240,255,0.4)] hover:-translate-y-0.5"
        : "text-slate-600 dark:text-slate-300 border-transparent hover:text-[#00A6FF] dark:hover:text-[#00F0FF] hover:bg-blue-50/70 dark:hover:bg-[#00F0FF]/10 hover:border-blue-200/80 dark:hover:border-[#00F0FF]/35 hover:shadow-[0_0_12px_rgba(0,166,255,0.16)] dark:hover:shadow-[0_0_14px_rgba(0,240,255,0.25)] hover:-translate-y-0.5"
    }`;

  const loadGenres = () => {
    setGenresLoading(true);
    setGenresError(false);
    void movieService
      .getGenres()
      .then(setGenres)
      .catch(() => setGenresError(true))
      .finally(() => setGenresLoading(false));
  };

  useEffect(() => {
    loadGenres();
  }, []);

  const loadNotifications = (filter = notificationFilter) => {
    if (!localStorage.getItem("accessToken")) return;
    void Promise.all([
      notificationService.list(1, 10, filter === "unread" ? false : undefined),
      notificationService.unreadCount(),
    ])
      .then(([page, count]) => {
        setNotifications(page.items);
        setUnreadCount(count);
        setNotificationsError(false);
      })
      .catch(() => setNotificationsError(true));
  };

  const openNotificationPage = async (item: NotificationDto) => {
    if (!item.isRead) {
      try {
        await notificationService.markRead(item.id);
        window.dispatchEvent(new Event("notifications-changed"));
      } catch {
        setNotificationsError(true);
      }
    }
    setIsNotificationsOpen(false);
    navigate(item.type === 'SYSTEM' && item.referenceType === 'COMMENT' && item.referenceId
      ? `${ROUTES.MY_COMMENTS}?commentId=${encodeURIComponent(item.referenceId)}`
      : ROUTES.NOTIFICATIONS);
  };

  const markAllNotificationsRead = async () => {
    setNotificationMenuOpen(false);
    try {
      await notificationService.markAllRead();
      window.dispatchEvent(new Event("notifications-changed"));
      loadNotifications();
    } catch {
      setNotificationsError(true);
    }
  };

  const toggleNotificationReadState = async (item: NotificationDto) => {
    setNotificationItemMenuId(null);
    try {
      if (item.isRead) await notificationService.markUnread(item.id);
      else await notificationService.markRead(item.id);
      window.dispatchEvent(new Event("notifications-changed"));
      loadNotifications();
    } catch {
      setNotificationsError(true);
    }
  };

  const deleteNotification = async (item: NotificationDto) => {
    setNotificationItemMenuId(null);
    try {
      await notificationService.delete(item.id);
      window.dispatchEvent(new Event("notifications-changed"));
      loadNotifications();
    } catch {
      setNotificationsError(true);
    }
  };

  useEffect(() => {
    let active = true;
    const refreshProfile = () => {
      if (!localStorage.getItem("accessToken")) {
        setProfile(null);
        return;
      }
      void accountService
        .getMe()
        .then((result) => {
          if (active) setProfile(result);
        })
        .catch(() => {
          if (active) setProfile(null);
        });
    };
    refreshProfile();
    const unsubscribeAuth = subscribeAuthChanged(refreshProfile);
    const unsubscribeProfile = subscribeProfileChanged(refreshProfile);
    return () => {
      active = false;
      unsubscribeAuth();
      unsubscribeProfile();
    };
  }, []);

  // Read favorites count from the user-scoped API.
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const authenticated = Boolean(localStorage.getItem("accessToken"));
      setIsAuthenticated(authenticated);
      if (!authenticated) {
        setFavoritesCount(0);
        setUnreadCount(0);
        setNotifications([]);
        setIsNotificationsOpen(false);
        return;
      }
      try {
        const [page, unread] = await Promise.all([
          favoriteService.list(1, 1),
          notificationService.unreadCount(),
        ]);
        if (active) {
          setFavoritesCount(page.totalItems ?? page.items.length);
          setUnreadCount(unread);
        }
      } catch {
        if (active) {
          setFavoritesCount(0);
          setUnreadCount(0);
        }
      }
    };
    void refresh();
    const unsubscribe = subscribeAuthChanged(() => {
      void refresh();
    });
    window.addEventListener("favorites-changed", refresh);
    window.addEventListener("notifications-changed", refresh);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("favorites-changed", refresh);
      window.removeEventListener("notifications-changed", refresh);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!isNotificationsOpen) return;
    loadNotifications();
    const close = (event: MouseEvent) => {
      if ((event.target as Element).closest?.("[data-notification-menu]"))
        return;
      if (!notificationsRef.current?.contains(event.target as Node)) {
        setNotificationMenuOpen(false);
        setNotificationItemMenuId(null);
        setIsNotificationsOpen(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsNotificationsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [isNotificationsOpen]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void notificationService
        .unreadCount()
        .then(setUnreadCount)
        .catch(() => undefined);
      if (isNotificationsOpen) loadNotifications();
    }, 30000);
    return () => window.clearInterval(timer);
  }, [isAuthenticated, isNotificationsOpen, notificationFilter]);

  // 2. Đóng dropdowns khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        genresDropdownRef.current &&
        !genresDropdownRef.current.contains(e.target as Node)
      ) {
        setIsGenresOpen(false);
      }
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(e.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 3. Phím tắt toàn cục Ctrl+K hoặc Cmd+K để focus vào ô tìm kiếm
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // 4. Xử lý submit tìm kiếm
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(routeTo.movies({ search: searchQuery.trim() }));
    }
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setIsUserMenuOpen(false);
    navigate(ROUTES.ROOT);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-[#070913]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-[#162038]/80 transition-colors duration-300">
        {/* Đường viền Neon phát sáng gradient siêu mảnh ở mép đáy header */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[1px] bg-linear-to-r from-transparent via-[#00F0FF]/35 to-transparent pointer-events-none"
        />

        <div className="site-container h-18 sm:h-20 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Cụm 1: Brand Logo */}
          <Link
            to={ROUTES.ROOT}
            className="flex items-center gap-2 sm:gap-2.5 group shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10">
              <img
                src="/logo.png"
                alt="Logo"
                className="object-contain group-hover:scale-105 transition-all"
              />
            </div>
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-wider">
              FUSE
              <span className="text-[#00A6FF] dark:text-[#00F0FF]">FLIX</span>
            </span>
          </Link>

          {/* Cụm 2: Desktop Navigation Links (Kèm Floating Active Neon Pill) */}
          <nav className="hidden xl:flex items-center gap-1.5 xl:gap-2">
            {primaryNavItems.map(({ label, to, isActive }) => (
              <Link
                key={to}
                to={to}
                aria-current={isActive ? "page" : undefined}
                className={getPrimaryNavClass(isActive)}
              >
                <span className="transition-[text-shadow] duration-200 dark:group-hover:[text-shadow:0_0_10px_rgba(0,240,255,0.45)]">
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 h-[2px] rounded-full bg-[#00A6FF] dark:bg-[#00F0FF] shadow-[0_0_6px_rgba(0,166,255,0.7)] dark:shadow-[0_0_8px_#00F0FF] transition-all duration-200 ease-out ${
                    isActive
                      ? "w-5 opacity-100"
                      : "w-0 opacity-0 group-hover:w-5 group-hover:opacity-100"
                  }`}
                />
              </Link>
            ))}

            {/* Thể Loại Dropdown */}
            <div className="relative" ref={genresDropdownRef}>
              <button
                type="button"
                onClick={() => setIsGenresOpen(!isGenresOpen)}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isGenresOpen
                    ? "text-[#00F0FF] bg-blue-50/50 dark:bg-[#00F0FF]/10"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/5"
                }`}
              >
                <span>Thể Loại</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${
                    isGenresOpen ? "rotate-180 text-[#00F0FF]" : "opacity-70"
                  }`}
                />
              </button>

              {/* Menu Thả Kính Mờ */}
              {isGenresOpen && (
                <div className="absolute top-full left-0 mt-2 w-80 rounded-2xl bg-white/95 dark:bg-[#0d1224]/95 backdrop-blur-2xl border border-slate-200 dark:border-[#162038] shadow-2xl p-2.5 grid grid-cols-2 gap-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {genresLoading && (
                    <p
                      role="status"
                      className="col-span-2 p-3 text-sm text-slate-600 dark:text-slate-300"
                    >
                      Đang tải thể loại…
                    </p>
                  )}
                  {genresError && (
                    <button
                      type="button"
                      onClick={loadGenres}
                      className="col-span-2 p-3 text-left text-sm text-rose-600 dark:text-rose-300"
                    >
                      Không tải được thể loại. Thử lại
                    </button>
                  )}
                  {!genresLoading && !genresError && genres.length === 0 && (
                    <p className="col-span-2 p-3 text-sm text-slate-600 dark:text-slate-300">
                      Chưa có thể loại phim.
                    </p>
                  )}
                  {genres.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setIsGenresOpen(false);
                        navigate(routeTo.movies({ genreId: g.id }));
                      }}
                      className="flex items-center gap-2.5 text-left min-h-11 px-2.5 py-2 rounded-xl border border-transparent hover:bg-blue-50/80 dark:hover:bg-[#00F0FF]/10 hover:border-blue-200/70 dark:hover:border-[#00F0FF]/30 transition-all group cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/5 group-hover:bg-blue-100 dark:group-hover:bg-[#00F0FF]/15 text-[#00A6FF] dark:text-[#00F0FF] flex items-center justify-center shrink-0 transition-colors">
                        <GenreIcon icon={g.icon} size={15} />
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#00A6FF] dark:group-hover:text-[#00F0FF] leading-tight line-clamp-2 transition-colors">
                        {g.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Gói VIP PayOS Link */}
            <NavLink
              to={ROUTES.VIP}
              className={({ isActive }) =>
                `relative px-3.5 py-2 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-1.5 ${
                  isActive
                    ? "text-amber-600 dark:text-[#FFEE00] bg-amber-50/80 dark:bg-[#FFEE00]/15 border border-amber-300 dark:border-[#FFEE00]/40 shadow-xs dark:shadow-[0_0_12px_rgba(255,238,0,0.25)]"
                    : "text-amber-600 dark:text-[#FFEE00] hover:bg-amber-50 dark:hover:bg-[#FFEE00]/10"
                }`
              }
            >
              <Crown size={15} className="text-amber-500 dark:text-[#FFEE00]" />
              <span>Gói VIP</span>
            </NavLink>
          </nav>

          {/* Cụm 3: Search Bar HUD + Theme Switcher + Auth Session */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-3">
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden min-w-0 w-[clamp(9rem,17vw,19rem)] sm:block"
            >
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Tìm phim, thể loại..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/90 dark:bg-[#0d1224]/90 border border-slate-200 dark:border-[#162038] focus:border-[#00A6FF] dark:focus:border-[#00F0FF] text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-xl pl-9 pr-14 py-2 outline-none transition-all focus:shadow-[0_0_12px_rgba(0,240,255,0.25)]"
              />
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Mobile Search Button (Kính lúp mở Drawer / Tìm kiếm nhanh) */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Tìm kiếm phim"
              className="sm:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
            >
              <Search size={20} />
            </button>

            {/* Nút Chuyển Đổi Theme Sáng / Tối */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {isAuthenticated && (
              <div ref={notificationsRef} className="relative">
                <button
                  type="button"
                  aria-label={`Thông báo, ${unreadCount} chưa đọc`}
                  aria-expanded={isNotificationsOpen}
                  onClick={() => {
                    setIsNotificationsOpen((value) => !value);
                    setNotificationMenuOpen(false);
                  }}
                  className="relative grid min-h-11 min-w-11 place-items-center rounded-xl text-slate-700 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-200"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute right-0 top-0 rounded-full bg-rose-600 px-1 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {isNotificationsOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[min(90vw,22rem)] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-[#162038] dark:bg-[#0d1224]">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-bold text-slate-900 dark:text-white">
                        Thông báo
                      </h2>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Làm mới thông báo"
                          aria-label="Làm mới thông báo"
                          onClick={() => loadNotifications()}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                        >
                          <RefreshCw size={16} />
                        </button>
                        <div className="relative">
                          <button
                            type="button"
                            title="Tùy chọn thông báo"
                            aria-label="Tùy chọn thông báo"
                            aria-expanded={notificationMenuOpen}
                            onClick={() =>
                              setNotificationMenuOpen((value) => !value)
                            }
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                          >
                            <Ellipsis size={17} />
                          </button>
                          {notificationMenuOpen && (
                            <div className="absolute right-0 top-full z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-[#263754] dark:bg-[#131c2e]">
                              <button
                                type="button"
                                onClick={() => void markAllNotificationsRead()}
                                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10"
                              >
                                Đánh dấu tất cả đã đọc
                              </button>
                              <Link
                                to={ROUTES.NOTIFICATIONS}
                                onClick={() => {
                                  setNotificationMenuOpen(false);
                                  setIsNotificationsOpen(false);
                                }}
                                className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/10"
                              >
                                Xem tất cả thông báo
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2 border-b border-slate-200 pb-2 text-sm dark:border-[#162038]">
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationFilter("all");
                          loadNotifications("all");
                        }}
                        className={`rounded-lg px-3 py-1 ${notificationFilter === "all" ? "bg-sky-100 font-semibold text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-300" : "text-slate-500 dark:text-slate-400"}`}
                      >
                        Tất cả
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationFilter("unread");
                          loadNotifications("unread");
                        }}
                        className={`rounded-lg px-3 py-1 ${notificationFilter === "unread" ? "bg-sky-100 font-semibold text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-300" : "text-slate-500 dark:text-slate-400"}`}
                      >
                        Chưa đọc ({unreadCount})
                      </button>
                    </div>
                    {notificationsError ? (
                      <p
                        role="alert"
                        className="py-3 text-sm text-rose-600 dark:text-rose-300"
                      >
                        Không tải được thông báo.{" "}
                        <button
                          type="button"
                          className="underline"
                          onClick={() => loadNotifications()}
                        >
                          Thử lại
                        </button>
                      </p>
                    ) : notifications.length === 0 ? (
                      <div className="py-4 text-center">
                        <img
                          src="/notification-empty.png"
                          alt=""
                          width="112"
                          height="112"
                          className="mx-auto mb-2 h-28 w-28 object-contain"
                        />
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          Chưa có thông báo.
                        </p>
                      </div>
                    ) : (
                      <ul className="mt-2 max-h-80 overflow-y-auto">
                        {notifications.map((item) => (
                          <li
                            key={item.id}
                            className={`group relative border-t border-slate-200 py-2 pr-8 dark:border-[#162038] ${item.isRead ? "opacity-75" : "bg-sky-50/60 dark:bg-cyan-500/5"}`}
                          >
                            <button
                              type="button"
                              className="w-full min-h-11 px-2 text-left"
                              onClick={() => void openNotificationPage(item)}
                            >
                              <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                                <span className="truncate">{item.title}</span>
                                {!item.isRead && (
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full bg-cyan-500"
                                    aria-label="Chưa đọc"
                                  />
                                )}
                              </span>
                              <span className="block text-xs text-slate-600 dark:text-slate-300">
                                {item.content}
                              </span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Tùy chọn thông báo: ${item.title}`}
                              aria-expanded={notificationItemMenuId === item.id}
                              onClick={(event) => {
                                event.stopPropagation();
                                if (notificationItemMenuId === item.id) {
                                  setNotificationItemMenuId(null);
                                  return;
                                }
                                const rect =
                                  event.currentTarget.getBoundingClientRect();
                                setNotificationItemMenuPosition({
                                  top: Math.max(
                                    8,
                                    Math.min(
                                      rect.top,
                                      window.innerHeight - 112,
                                    ),
                                  ),
                                  left: Math.max(8, rect.left - 232),
                                });
                                setNotificationMenuOpen(false);
                                setNotificationItemMenuId(item.id);
                              }}
                              className="absolute right-1 top-2 rounded-full p-1 text-slate-500 opacity-0 transition-opacity hover:bg-slate-200 focus-visible:opacity-100 group-hover:opacity-100 dark:text-slate-300 dark:hover:bg-white/10"
                            >
                              <Ellipsis size={17} />
                            </button>
                            {notificationItemMenuId === item.id &&
                              createPortal(
                                <div
                                  data-notification-menu
                                  style={{
                                    top: notificationItemMenuPosition.top,
                                    left: notificationItemMenuPosition.left,
                                  }}
                                  className="fixed z-[100] w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.22)] dark:border-[#263754] dark:bg-[#131c2e]"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void toggleNotificationReadState(item)
                                    }
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
                                  >
                                    <Check size={15} />
                                    {item.isRead
                                      ? "Đánh dấu chưa đọc"
                                      : "Đánh dấu đã đọc"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void deleteNotification(item)
                                    }
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                  >
                                    <Trash2 size={15} />
                                    Xóa thông báo
                                  </button>
                                </div>,
                                document.body,
                              )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Cụm User Authentication / Profile Menu */}
            {isAuthenticated ? (
              <div className="relative hidden sm:block" ref={userDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="w-10 h-10 rounded-full bg-linear-to-tr from-[#00F0FF] to-[#9D00FF] p-0.5 shadow-sm hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer active:scale-95 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  aria-label={`Tài khoản ${profile?.name || ""}`}
                >
                  <Avatar
                    src={profile?.profileUrl}
                    name={profile?.name}
                    alt="Ảnh đại diện tài khoản"
                    size="md"
                    shape="circle"
                    loading="eager"
                    className="w-full h-full border-0 bg-sky-50 dark:bg-[#070913]"
                  />
                </button>

                {/* Dropdown Menu User */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/95 dark:bg-[#0d1224]/95 backdrop-blur-2xl border border-slate-200 dark:border-[#162038] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 border-b border-slate-200/60 dark:border-white/10 mb-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {profile?.name || "Tài khoản của bạn"}
                      </div>
                      <div className="text-[11px] text-[#00A6FF] dark:text-[#00F0FF] font-semibold mt-0.5 truncate">
                        {profile?.email || "Đang tải thông tin..."}
                      </div>
                    </div>

                    <Link
                      to={ROUTES.ACCOUNT}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#00F0FF] transition-colors"
                    >
                      <User size={14} className="text-[#00F0FF]" /> Quản lý hồ
                      sơ
                    </Link>

                    <Link
                      to={ROUTES.FAVORITES}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-rose-500 transition-colors"
                    >
                      <Heart size={14} className="text-rose-500" /> Danh sách
                      xem sau
                    </Link>

                    <Link
                      to={ROUTES.HISTORY}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-cyan-400 transition-colors"
                    >
                      <History size={14} className="text-cyan-400" /> Lịch Sử
                      Xem
                    </Link>

                    <Link
                      to={routeTo.accountTab("membership")}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-amber-600 dark:text-[#FFEE00] hover:bg-amber-50 dark:hover:bg-[#FFEE00]/10 transition-colors"
                    >
                      <Crown size={14} /> Gói đăng ký
                    </Link>

                    <div className="border-t border-slate-200/60 dark:border-white/10 my-1" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut size={14} /> Đăng Xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="hidden sm:inline-flex"
                leftIcon={<User size={15} />}
                onClick={openLogin}
              >
                Đăng Nhập
              </Button>
            )}

            {/* Mobile Menu Toggle Button (Touch target >= 40x40px) */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Đóng menu" : "Mở menu điều hướng"}
              className="xl:hidden w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Off-canvas Navigation Drawer trên Mobile & Tablet (< lg) */}
      <MobileDrawer
        genres={genres}
        genresLoading={genresLoading}
        genresError={genresError}
        onRetryGenres={loadGenres}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        isAuthenticated={isAuthenticated}
        onOpenLogin={openLogin}
        onLogout={handleLogout}
      />
    </>
  );
};
