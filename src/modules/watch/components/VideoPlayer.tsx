import React, { useEffect, useRef, useState } from 'react';
import '@vidstack/react/player/styles/default/theme.css';
import '@vidstack/react/player/styles/default/layouts/video.css';

import {
  MediaPlayer,
  MediaProvider,
  Poster,
  isHLSProvider,
  type MediaProviderAdapter,
  type MediaPlayerInstance,
} from '@vidstack/react';
import { defaultLayoutIcons, DefaultVideoLayout } from '@vidstack/react/player/layouts/default';
import { Film } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

/** Ghi/đọc token hiện tại vào mọi request HLS (playlist + segment) mà không đổi src. */
function withToken(url: string, token: string): string {
  if (/[?&]token=/.test(url)) {
    return url.replace(/([?&])token=[^&]*/, `$1token=${encodeURIComponent(token)}`);
  }
  return `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
}

export interface VideoPlayerProps {
  title: string;
  src?: string;
  /** Playback Token hiện tại do usePlaybackSession quản lý (gia hạn mỗi 180s). */
  tokenRef?: React.RefObject<string>;
  /** Tăng lên mỗi lần token đổi — dùng cho đường native-HLS (iOS) phải đổi src. */
  tokenVersion?: number;
  poster?: string;
  thumbnails?: string;
  isCinemaMode?: boolean;
  onEnded?: () => void;
  onProgress?: (positionSeconds: number, durationSeconds: number, force?: boolean) => void;
  initialPositionSeconds?: number;
  error?: string | null;
  onRetry?: () => void;
  /** Called once when playback fails so the page can re-check entitlement before showing a media error. */
  onPlaybackError?: () => void;
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  title,
  src,
  tokenRef,
  tokenVersion = 0,
  poster,
  thumbnails,
  isCinemaMode = false,
  onEnded,
  onProgress,
  initialPositionSeconds = 0,
  error,
  onRetry,
  onPlaybackError,
  className = '',
}) => {
  const playerRef = useRef<MediaPlayerInstance | null>(null);
  const isHlsRef = useRef(false);
  const restoreTimeRef = useRef(0);
  const initialSeekAppliedRef = useRef(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [playerFailed, setPlayerFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setCurrentSrc(src);
    initialSeekAppliedRef.current = false;
    setPlayerFailed(false);
    setReady(false);
  }, [src]);

  useEffect(() => {
    if (!currentSrc || ready || playerFailed) return;
    const timeout = window.setTimeout(() => setPlayerFailed(true), 25_000);
    return () => window.clearTimeout(timeout);
  }, [currentSrc, ready, playerFailed, reloadKey]);

  // Đường native-HLS (không có hls.js): token đổi thì phải đổi src và giữ nguyên vị trí phát.
  useEffect(() => {
    if (!tokenVersion || !src || isHlsRef.current || !tokenRef?.current) return;
    const player = playerRef.current;
    restoreTimeRef.current = player?.currentTime ?? 0;
    setCurrentSrc(withToken(src, tokenRef.current));
  }, [tokenVersion, src, tokenRef]);

  if (!currentSrc) {
    return (
      <div
        className={`w-full rounded-2xl overflow-hidden bg-[#070913] border border-[#00A6FF]/40 dark:border-[#00F0FF]/30 shadow-2xl dark:shadow-[0_0_35px_rgba(0,240,255,0.25)] flex flex-col items-center justify-center gap-4 text-center p-6 transition-all duration-500 ${
          isCinemaMode ? 'aspect-21/9 max-h-[85vh]' : 'aspect-16/9'
        } ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex items-center justify-center text-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.3)]">
          <Film size={36} className="animate-pulse" />
        </div>
        <div className="space-y-1.5 max-w-md">
          <h3 className="text-lg font-black text-slate-100">{error ? 'Không thể tải phim' : 'Đang kết nối luồng phát'}</h3>
          <p className="text-sm text-slate-400 leading-relaxed">{error || 'Vui lòng chờ trong khi chuẩn bị video.'}</p>
          {error && onRetry && <Button type="button" variant="primary" onClick={onRetry}>Thử lại</Button>}
        </div>
      </div>
    );
  }

  const handleProviderChange = (provider: MediaProviderAdapter | null) => {
    if (provider && isHLSProvider(provider)) {
      isHlsRef.current = true;
      // hls.js cục bộ (npm, dynamic import → tách chunk) — không nạp từ CDN.
      provider.library = () => import('hls.js');
      provider.config = {
        xhrSetup: (_xhr, _url, context) => {
          const token = tokenRef?.current;
          if (!token) return;
          context.url = withToken(context.url, token);
        },
      };
    } else {
      isHlsRef.current = false;
    }
    // load="custom": tự bắt đầu tải sau khi đã cấu hình library/config.
    playerRef.current?.startLoading();
  };

  const handleLoadedMetadata = () => {
    if (!initialSeekAppliedRef.current && initialPositionSeconds > 0 && playerRef.current) {
      playerRef.current.currentTime = initialPositionSeconds;
      initialSeekAppliedRef.current = true;
      return;
    }
    const at = restoreTimeRef.current;
    if (at > 0 && playerRef.current) {
      playerRef.current.currentTime = at;
      restoreTimeRef.current = 0;
    }
  };

  const handleTimeUpdate = (force = false) => {
    const player = playerRef.current;
    if (!player || !Number.isFinite(player.currentTime) || !Number.isFinite(player.duration)) return;
    onProgress?.(Math.floor(player.currentTime), Math.floor(player.duration), force);
  };

  return (
    <div
      style={
        {
          '--media-brand': '#00F0FF',
          '--media-focus-ring': '#00F0FF',
        } as React.CSSProperties
      }
      className={`relative w-full rounded-2xl overflow-hidden bg-black border border-[#00A6FF]/40 dark:border-[#00F0FF]/35 shadow-2xl dark:shadow-[0_0_35px_rgba(0,240,255,0.25)] transition-all duration-500 ${
        isCinemaMode ? 'aspect-21/9 max-h-[85vh]' : 'aspect-16/9'
      } ${className}`}
    >
      <MediaPlayer
        key={reloadKey}
        ref={playerRef}
        title={title}
        src={currentSrc}
        poster={poster}
        viewType="video"
        streamType="on-demand"
        logLevel="warn"
        crossOrigin
        playsInline
        autoPlay
        load="custom"
        onProviderChange={handleProviderChange}
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlay={() => { setReady(true); setPlayerFailed(false); }}
        onError={() => { onPlaybackError?.(); setPlayerFailed(true); }}
        onEnded={() => { handleTimeUpdate(true); onEnded?.(); }}
        onPause={() => handleTimeUpdate(true)}
        onTimeUpdate={() => handleTimeUpdate()}
        className="w-full h-full vds-video-layout"
      >
        <MediaProvider>
          {poster && (
            <Poster
              className="vds-poster object-cover w-full h-full"
              src={poster}
              alt={title}
            />
          )}
        </MediaProvider>

        {/* Giao diện Điều Khiển Video Chuẩn Vidstack Giống 100% Ảnh 1 */}
        <DefaultVideoLayout
          icons={defaultLayoutIcons}
          thumbnails={thumbnails}
        />
      </MediaPlayer>
      {playerFailed && (
        <div role="alert" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#070913]/95 p-6 text-center text-slate-100">
          <p className="font-semibold">Không thể tiếp tục phát video.</p>
          <p className="max-w-md text-sm text-slate-400">Luồng phát bị gián đoạn hoặc quyền xem đã thay đổi. Hãy kiểm tra kết nối hoặc tải lại video.</p>
          <Button type="button" variant="primary" onClick={() => { setPlayerFailed(false); setReady(false); setReloadKey((key) => key + 1); onRetry?.(); }}>Tải lại video</Button>
        </div>
      )}
    </div>
  );
};
