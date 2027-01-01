import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import {
  notificationService,
  type NotificationDto,
} from "./notificationService";
import { useAuthModal } from "../auth/context/AuthModalContext";
import { usePageMeta } from "../../utils/usePageMeta";
import { env } from '../../config/env';
import { ROUTES } from '../../config/routes.config';
import { subscribeAuthChanged } from "../../utils/authEvents";
import { Check, Ellipsis, Trash2 } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export function NotificationsPage() {
  const navigate = useNavigate();
  usePageMeta(
    `Thông báo | ${env.appName}`,
    "Danh sách thông báo của tài khoản.",
    ROUTES.NOTIFICATIONS,
  );
  const { openLogin } = useAuthModal();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(
    () => !!localStorage.getItem("accessToken"),
  );
  useEffect(
    () =>
      subscribeAuthChanged(() =>
        setAuthenticated(!!localStorage.getItem("accessToken")),
      ),
    [],
  );
  useEffect(() => {
    if (!authenticated) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    notificationService
      .list(page, 20, filter === "unread" ? false : undefined, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setItems(result.items);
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
    return () => {
      controller.abort();
    };
  }, [authenticated, page, filter, refresh]);

  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setRefresh((value) => value + 1);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [authenticated]);

  const setReadState = async (item: NotificationDto) => {
    if (busyId) return;
    const nextIsRead = !item.isRead;
    setBusyId(item.id);
    setMenuId(null);
    try {
      if (nextIsRead) await notificationService.markRead(item.id);
      else await notificationService.markUnread(item.id);
      setRefresh((value) => value + 1);
      window.dispatchEvent(new Event("notifications-changed"));
    } catch {
      setError(true);
    } finally {
      setBusyId(null);
    }
  };

  const deleteNotification = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    setMenuId(null);
    try {
      await notificationService.delete(id);
      setRefresh((value) => value + 1);
      window.dispatchEvent(new Event("notifications-changed"));
    } catch {
      setError(true);
    } finally {
      setBusyId(null);
    }
  };
  const openNotification = async (item: NotificationDto) => {
    if (!item.isRead) {
      try {
        await notificationService.markRead(item.id);
        window.dispatchEvent(new Event('notifications-changed'));
        setRefresh(value => value + 1);
      } catch { setError(true); }
    }
    if (item.type === 'SYSTEM' && item.referenceType === 'COMMENT' && item.referenceId) {
      navigate(`${ROUTES.MY_COMMENTS}?commentId=${encodeURIComponent(item.referenceId)}`);
    }
  };
  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
        Thông báo
      </h1>
      {!authenticated ? (
        <div className="rounded-2xl border border-slate-200 p-6 dark:border-[#162038]">
          <p className="mb-3 text-sm text-slate-700 dark:text-slate-300">
            Đăng nhập để xem thông báo.
          </p>
          <Button onClick={openLogin}>Đăng nhập</Button>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "primary" : "outline"}
              onClick={() => {
                setFilter("all");
                setPage(1);
                setLoading(true);
              }}
            >
              Tất cả
            </Button>
            <Button
              variant={filter === "unread" ? "primary" : "outline"}
              onClick={() => {
                setFilter("unread");
                setPage(1);
                setLoading(true);
              }}
            >
              Chưa đọc
            </Button>
          </div>
          {loading ? (
            <p
              role="status"
              className="py-8 text-slate-600 dark:text-slate-300"
            >
              Đang tải thông báo…
            </p>
          ) : error ? (
            <p role="alert" className="py-8 text-rose-600 dark:text-rose-300">
              Không tải được thông báo.{" "}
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
            </p>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-[#162038] dark:bg-[#0d1224]">
              <img src="/notification-empty.png" alt="" width="160" height="160" className="mx-auto mb-3 h-32 w-32 object-contain sm:h-40 sm:w-40" />
              <p className="text-sm text-slate-600 dark:text-slate-300">Chưa có thông báo trong mục này.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-[#162038] dark:border-[#162038] dark:bg-[#0d1224]">
              {items.map((item) => (
                <li key={item.id} className={`flex flex-wrap items-start justify-between gap-3 p-5 ${item.isRead ? "" : "bg-sky-50/60 dark:bg-cyan-500/5"}`}>
                  <button type="button" onClick={() => void openNotification(item)} className="min-w-0 flex-1 text-left">
                    <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      {item.title}{!item.isRead && <span className="h-2 w-2 rounded-full bg-cyan-500" aria-label="Chưa đọc" />}
                    </p>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                      {item.content}
                    </p>
                    <time className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.createdAt).toLocaleString("vi-VN")}
                    </time>
                  </button>
                  <div className="relative">
                    <button
                      type="button"
                      aria-label={`Tùy chọn thông báo: ${item.title}`}
                      aria-expanded={menuId === item.id}
                      disabled={busyId === item.id}
                      onClick={() => setMenuId((current) => current === item.id ? null : item.id)}
                      className="rounded-full p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      <Ellipsis size={18} />
                    </button>
                    {menuId === item.id && (
                      <div className="absolute right-0 top-full z-10 mt-1 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-[#263754] dark:bg-[#131c2e]">
                        <button
                          type="button"
                          onClick={() => void setReadState(item)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
                        >
                          <Check size={15} />
                          {item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteNotification(item.id)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                        >
                          <Trash2 size={15} />
                          Xóa thông báo
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {!loading && !error && totalPages > 1 && (
            <nav
              aria-label="Phân trang thông báo"
              className="flex items-center justify-center gap-3"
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
              <span className="text-sm">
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
        </>
      )}
    </main>
  );
}
