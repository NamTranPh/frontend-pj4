/**
 * Sự kiện thay đổi trạng thái đăng nhập toàn cục.
 * Phát ra mỗi khi đăng nhập / đăng xuất / refresh token thất bại để Header,
 * AccountPage và các màn hình phụ thuộc tự cập nhật mà không cần F5.
 */

export const AUTH_CHANGED_EVENT = 'auth:changed';

export function notifyAuthChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
}

export function subscribeAuthChanged(handler: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener(AUTH_CHANGED_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
