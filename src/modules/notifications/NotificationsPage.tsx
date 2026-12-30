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

export function NotificationsPage() {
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

  const markRead = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await notificationService.markRead(id);
      setRefresh((value) => value + 1);
      window.dispatchEvent(new Event("notifications-changed"));
    } catch {
      setError(true);
    } finally {
      setBusyId(null);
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
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 p-5"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                      {item.content}
                    </p>
                    <time className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.createdAt).toLocaleString("vi-VN")}
                    </time>
                  </div>
                  {!item.isRead && (
                    <Button
                      variant="outline"
                      disabled={busyId === item.id}
                      onClick={() => void markRead(item.id)}
                    >
                      {busyId === item.id ? "Đang cập nhật…" : "Đánh dấu đã đọc"}
                    </Button>
                  )}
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
