import { fetchClient, type PageResult } from '../../api/fetchClient';
export interface NotificationDto { id: string; type: string; title: string; content: string; referenceType?: string; referenceId?: string; isRead: boolean; createdAt: string; }
export const notificationService = {
  list(page = 1, limit = 10, isRead?: boolean, signal?: AbortSignal) { return fetchClient.get<PageResult<NotificationDto>>('/me/notifications', { page, limit, sortBy: 'createdAt', sortDir: 'desc', ...(isRead === undefined ? {} : { isRead }) }, { signal }); },
  async unreadCount() { const result = await fetchClient.get<{ unreadCount: number }>('/me/notifications/unread-count'); return result.unreadCount ?? 0; },
  markRead(id: string) { return fetchClient.request<void>(`/me/notifications/${encodeURIComponent(id)}/read`, { method: 'PUT' }); },
  markUnread(id: string) { return fetchClient.request<void>(`/me/notifications/${encodeURIComponent(id)}/unread`, { method: 'PUT' }); },
  markAllRead() { return fetchClient.request<void>('/me/notifications/read-all', { method: 'PUT' }); },
  delete(id: string) { return fetchClient.request<void>(`/me/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' }); },
};
