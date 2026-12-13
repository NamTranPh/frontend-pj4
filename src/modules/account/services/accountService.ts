import { fetchClient } from '../../../api/fetchClient';
import {
  ChangePasswordRequest,
  UpdateProfileRequest,
  UserProfileResult,
} from '../types/account.types';

export const accountService = {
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
