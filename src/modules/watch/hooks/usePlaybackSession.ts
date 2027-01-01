import { useEffect, useRef, useState } from "react";
import { ApiError } from "../../../api/fetchClient";
import { showToast } from "../../../utils/alert";
import { playbackService } from "../services/playbackService";
import type { PlaybackContentType } from "../types/playback.types";

/** TTL backend = 300s; refresh trước khi hết hạn ở giây 180. */
const REFRESH_INTERVAL_MS = 180_000;
/** Retry network: 5s → 15s → 30s (tối đa 3 lần), tránh spam API. */
const NETWORK_RETRY_DELAYS_MS = [5_000, 15_000, 30_000];

export type PlaybackFatalKind = "auth" | "membership" | "unknown";

interface UsePlaybackSessionParams {
  movieSlug?: string;
  /** Số tập; null/undefined = phim lẻ (SINGLE). */
  episodeNumber?: number | null;
  isAuthenticated: boolean;
  /** Gọi khi không thể tiếp tục phát (hết VIP, hết phiên đăng nhập...). Toast đã do hook hiển thị. */
  onFatal?: (kind: PlaybackFatalKind) => void;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

/**
 * Quản lý phiên phát: gọi /play lần đầu lấy playbackUrl + token,
 * sau đó tự gọi lại /play mỗi 180s để gia hạn Playback Token cho tới khi dừng.
 *
 * - Token mới nằm trong tokenRef → player gắn vào request HLS tiếp theo (không đổi src).
 * - Một thời điểm chỉ có tối đa 1 request refresh (single-flight).
 * - Dọn sạch timer + AbortController khi đổi phim/tập hoặc unmount.
 */
export function usePlaybackSession({
  movieSlug,
  episodeNumber,
  isAuthenticated,
  onFatal,
}: UsePlaybackSessionParams) {
  const tokenRef = useRef<string>("");
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [identity, setIdentity] = useState<{ key: string; contentId: string; contentType: PlaybackContentType; playbackSessionId: string } | null>(null);
  const requestKey = `${movieSlug ?? ""}:${episodeNumber ?? "movie"}`;
  const [resumePositionSeconds, setResumePositionSeconds] = useState(0);
  const [tokenVersion, setTokenVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const onFatalRef = useRef(onFatal);
  onFatalRef.current = onFatal;

  useEffect(() => {
    tokenRef.current = "";
    setPlaybackUrl(null);
    setIdentity(null);
    setResumePositionSeconds(0);
    setTokenVersion(0);
    setError(null);

    if (!movieSlug || !isAuthenticated) {
      return;
    }

    let disposed = false;
    let inFlight = false;
    let networkAttempt = 0;
    let timerId: number | null = null;
    const controller = new AbortController();

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const scheduleRefresh = (delayMs: number = REFRESH_INTERVAL_MS) => {
      clearTimer();
      timerId = window.setTimeout(() => {
        void refresh();
      }, delayMs);
    };

    const fatal = (kind: PlaybackFatalKind, message: string) => {
      clearTimer();
      showToast.error(message);
      onFatalRef.current?.(kind);
    };

    const request = () =>
      episodeNumber != null
        ? playbackService.playEpisode(movieSlug, episodeNumber, {
            signal: controller.signal,
          })
        : playbackService.playMovie(movieSlug, { signal: controller.signal });

    const handleFailure = (err: unknown, isInitialLoad: boolean) => {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          fatal("auth", "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          return;
        }
        if (err.status === 403) {
          const accessMessage =
            err.code === "membership_required" ||
            err.code === "membership_expired"
              ? "Quyền xem VIP của bạn không còn hiệu lực. Nếu yêu cầu hoàn tiền vừa được duyệt, quyền xem đã kết thúc theo trạng thái hoàn tiền."
              : err.message || "Bạn không có quyền xem phim này.";
          fatal("membership", accessMessage);
          return;
        }
        const message = err.message || "Không thể lấy luồng phát video.";
        if (isInitialLoad) setError(message);
        else fatal("unknown", message);
        return;
      }

      // Lỗi mạng (TypeError / abort khác / server lỗi 5xx không có body...)
      if (isInitialLoad) {
        setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
        return;
      }
      if (networkAttempt < NETWORK_RETRY_DELAYS_MS.length) {
        const delay = NETWORK_RETRY_DELAYS_MS[networkAttempt];
        networkAttempt += 1;
        scheduleRefresh(delay);
      } else {
        fatal(
          "unknown",
          "Mất kết nối mạng. Đã dừng phát, vui lòng thử lại sau.",
        );
      }
    };

    const refresh = async () => {
      if (disposed || inFlight) return;
      inFlight = true;
      try {
        const result = await request();
        if (disposed) return;
        tokenRef.current = result.playbackToken;
        // /play gia hạn token HLS; phiên đếm lượt xem ban đầu vẫn còn hiệu lực.
        setIdentity((current) => current?.key === requestKey ? current : { key: requestKey, contentId: result.contentId, contentType: result.contentType, playbackSessionId: result.playbackSessionId });
        setResumePositionSeconds(result.resumePositionSeconds ?? 0);
        networkAttempt = 0;
        setTokenVersion((version) => version + 1);
        setError(null);
        scheduleRefresh();
      } catch (err) {
        if (disposed || isAbortError(err)) return;
        handleFailure(err, false);
      } finally {
        inFlight = false;
      }
    };

    const start = async () => {
      setIsLoading(true);
      try {
        const result = await request();
        if (disposed) return;
        tokenRef.current = result.playbackToken;
        setPlaybackUrl(result.playbackUrl);
        setIdentity({ key: requestKey, contentId: result.contentId, contentType: result.contentType, playbackSessionId: result.playbackSessionId });
        setResumePositionSeconds(result.resumePositionSeconds ?? 0);
        setTokenVersion((version) => version + 1);
        scheduleRefresh();
      } catch (err) {
        if (disposed || isAbortError(err)) return;
        handleFailure(err, true);
      } finally {
        if (!disposed) setIsLoading(false);
      }
    };

    void start();

    return () => {
      disposed = true;
      clearTimer();
      controller.abort();
    };
  }, [movieSlug, episodeNumber, isAuthenticated, retryKey]);

  return {
    playbackUrl,
    playbackSessionId: identity?.key === requestKey ? identity.playbackSessionId : null,
    contentId: identity?.key === requestKey ? identity.contentId : null,
    contentType: identity?.key === requestKey ? identity.contentType : null,
    resumePositionSeconds,
    tokenRef,
    tokenVersion,
    isLoading,
    error,
    retry: () => setRetryKey((key) => key + 1),
  };
}
