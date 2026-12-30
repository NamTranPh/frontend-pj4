import { useEffect, useState } from "react";
import {
  accountService,
  type AccountSession,
} from "../services/accountService";
import { Button } from "../../../components/ui/Button";
import { showConfirmDialog, showToast } from "../../../utils/alert";
import { Globe2, Laptop, LogOut, RefreshCw, Smartphone } from "lucide-react";

export function AccountSessions() {
  const [items, setItems] = useState<AccountSession[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState("");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    accountService
      .listSessions(page)
      .then((result) => {
        if (!active) return;
        if (page > 1 && !result.items.length) {
          setPage(page - 1);
          return;
        }
        setItems(result.items);
        setTotalPages(result.totalPages);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, refresh]);

  const revoke = async (id?: string) => {
    const result = await showConfirmDialog({
      title: id ? "Đăng xuất thiết bị này?" : "Đăng xuất các thiết bị khác?",
      text: "Thiết bị bị thu hồi sẽ cần đăng nhập lại.",
      confirmText: "Đăng xuất",
      cancelText: "Giữ lại",
      icon: "warning",
    });
    if (!result.isConfirmed) return;
    setBusy(id || "other");
    try {
      if (id) await accountService.revokeSession(id);
      else await accountService.revokeOtherSessions();
      showToast.success("Đã đăng xuất thiết bị.");
      setRefresh((value) => value + 1);
    } catch {
      showToast.error("Không thể đăng xuất thiết bị. Vui lòng thử lại.");
    } finally {
      setBusy("");
    }
  };

  return (
    <section
      className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-[#162038] dark:bg-[#0d1224]"
      aria-labelledby="sessions-title"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-[#162038] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="sessions-title"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            Thiết bị đang đăng nhập
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Các trình duyệt và thiết bị đang đăng nhập vào tài khoản của bạn.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            aria-label="Làm mới danh sách thiết bị"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setRefresh((value) => value + 1);
            }}
          >
            <RefreshCw size={16} aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            disabled={
              loading || busy !== "" || items.every((item) => item.current)
            }
            onClick={() => void revoke()}
          >
            <LogOut size={16} aria-hidden="true" /> Đăng xuất thiết bị khác
          </Button>
        </div>
      </div>
      {loading ? (
        <p
          role="status"
          className="py-8 text-sm text-slate-600 dark:text-slate-300"
        >
          Đang tải danh sách thiết bị…
        </p>
      ) : error ? (
        <div
          role="alert"
          className="py-8 text-sm text-rose-600 dark:text-rose-300"
        >
          Không tải được danh sách thiết bị.{" "}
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
        </div>
      ) : items.length === 0 ? (
        <p className="py-8 text-sm text-slate-600 dark:text-slate-300">
          Chưa có thiết bị nào.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {items.map((item) => {
            const mobile = /mobile|android|iphone/i.test(item.userAgent || "");
            return (
              <li
                key={item.sessionId}
                className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${item.current ? "border-cyan-500/40 bg-cyan-500/5 dark:bg-cyan-500/10" : "border-slate-200 bg-slate-50 dark:border-[#162038] dark:bg-[#070913]"}`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${item.current ? "bg-cyan-500 text-slate-950" : "bg-slate-200 text-slate-600 dark:bg-[#162038] dark:text-slate-300"}`}
                  >
                    {mobile ? (
                      <Smartphone size={20} aria-hidden="true" />
                    ) : (
                      <Laptop size={20} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className="max-w-full break-words text-sm font-semibold text-slate-900 dark:text-white"
                        title={item.userAgent}
                      >
                        {item.userAgent || "Thiết bị không xác định"}
                      </p>
                      {item.current && (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          Thiết bị này
                        </span>
                      )}
                    </div>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Globe2 size={13} aria-hidden="true" /> IP:{" "}
                        {item.ipAddress || "Không rõ"}
                      </span>
                      <span className="hidden sm:inline">|</span>
                      <span>
                        Hoạt động gần nhất:{" "}
                        {item.lastUsedAt
                          ? new Date(item.lastUsedAt).toLocaleString("vi-VN")
                          : "Không rõ"}
                      </span>
                    </p>
                  </div>
                </div>
                {!item.current && (
                  <Button
                    variant="outline"
                    className="min-h-11 min-w-11 self-end justify-center p-0 sm:self-auto"
                    disabled={busy !== ""}
                    onClick={() => void revoke(item.sessionId)}
                    aria-label="Đăng xuất thiết bị này"
                    title="Đăng xuất thiết bị này"
                  >
                    <LogOut size={19} aria-hidden="true" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!loading && !error && totalPages > 1 && (
        <nav
          aria-label="Phân trang thiết bị"
          className="flex items-center justify-center gap-3 pt-4"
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
          <span className="text-sm text-slate-600 dark:text-slate-300">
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
    </section>
  );
}
