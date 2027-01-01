import { fetchClient } from '../../../api/fetchClient';
import { notifyAuthChanged } from '../../../utils/authEvents';
import {
  AuthResponseData,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyRegistrationRequest,
} from '../types/auth.types';

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponseData> {
    const response = await fetchClient.post<AuthResponseData>('/auth/login', payload);
    if (response?.accessToken) {
      localStorage.setItem('accessToken', response.accessToken);
      notifyAuthChanged();
    }
    return response;
  },

  async register(payload: RegisterRequest): Promise<AuthResponseData> {
    const response = await fetchClient.post<AuthResponseData>('/auth/register', payload);
    return response || { email: payload.email, name: payload.name, otpSent: true };
  },

  async verifyRegistration(payload: VerifyRegistrationRequest): Promise<AuthResponseData> {
    const response = await fetchClient.post<AuthResponseData>(
      '/auth/verify-registration',
      payload
    );
    if (response?.accessToken) {
      localStorage.setItem('accessToken', response.accessToken);
      notifyAuthChanged();
    }
    return response;
  },

  async resendRegistrationOtp(email: string): Promise<boolean> {
    await fetchClient.post<void>('/auth/resend-registration-otp', { email });
    return true;
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<boolean> {
    await fetchClient.post<void>('/auth/forgot-password', payload);
    return true;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<boolean> {
    await fetchClient.post<void>('/auth/reset-password', payload);
    return true;
  },

  logout(): void {
    localStorage.removeItem('accessToken');
    notifyAuthChanged();
    fetchClient.post('/auth/logout').catch(() => {});
  },
};
