import { fetchClient, type PageResult } from '../../../api/fetchClient';
import {
  ChangePasswordRequest,
  UpdateProfileRequest,
  UserProfileResult,
} from '../types/account.types';

export interface AccountSession {
  sessionId: string;
  userAgent: string;
  ipAddress: string;
  current: boolean;
  lastUsedAt: string;
  createdAt: string;
  expiresAt: string;
}

export const accountService = {
  listSessions(page = 1) { return fetchClient.get<PageResult<AccountSession>>('/account/sessions', { page, limit: 10 }); },
  revokeSession(sessionId: string) { return fetchClient.delete<void>(`/account/sessions/${encodeURIComponent(sessionId)}`); },
  revokeOtherSessions() { return fetchClient.delete<void>('/account/sessions/other'); },
  async getMe(): Promise<UserProfileResult> {
    return fetchClient.get<UserProfileResult>('/account/me');
  },

  async updateProfile(payload: UpdateProfileRequest): Promise<UserProfileResult> {
    return fetchClient.patch<UserProfileResult>(
      '/account/me',
      payload
    );
  },

  async uploadAvatar(file: File): Promise<UserProfileResult> {
    const formData = new FormData();
    formData.append('file', file);
    return fetchClient.upload<UserProfileResult>(
      '/account/avatar',
      formData
    );
  },

  async deleteAvatar(): Promise<void> {
    await fetchClient.delete<void>('/account/avatar');
  },

  async changePassword(payload: ChangePasswordRequest): Promise<void> {
    await fetchClient.post<void>('/account/change-password', payload);
  },
};
