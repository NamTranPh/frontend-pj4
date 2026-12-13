import { env } from '../config/env';
import { notifyAuthChanged } from '../utils/authEvents';
import type { ApiResponse } from '../types/common.types';

export interface PageResult<T> {
  items: T[];
  totalItems: number;
  page: number;
  size: number;
  totalPages: number;
  pagination: NonNullable<ApiResponse<T[]>['pagination']>;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: unknown;

  constructor(message: string, status: number, code?: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

class FetchClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(path.startsWith('http') ? path : `${this.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private async readData<T>(response: Response): Promise<T> {
    if (response.status === 204) return undefined as T;
    const rawBody = await response.text();
    if (!rawBody) return undefined as T;
    const result = JSON.parse(rawBody) as ApiResponse<unknown>;
    if (result && typeof result === 'object' && 'data' in result) {
      if (result.pagination) {
        return {
          items: result.data,
          totalItems: result.pagination.totalItems,
          page: result.pagination.page,
          size: result.pagination.limit,
          totalPages: result.pagination.totalPages,
          pagination: result.pagination,
        } as T;
      }
      return result.data as T;
    }
    return result as T;
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { params, headers, ...rest } = options;
    const url = this.buildUrl(path, params);

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData;

    const requestHeaders: Record<string, string> = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string>),
    };

    const config: RequestInit = {
      ...rest,
      headers: requestHeaders,
      credentials: 'include', // Trao đổi HttpOnly Cookie
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        // Tự động thử refresh token
        const refreshed = await this.refreshToken();
        if (refreshed) {
          const newToken = localStorage.getItem('accessToken');
          if (newToken) {
            requestHeaders['Authorization'] = `Bearer ${newToken}`;
          }
          const retryResponse = await fetch(url, { ...config, headers: requestHeaders });
          if (!retryResponse.ok) {
            const retryData = await retryResponse.json().catch(() => ({ message: retryResponse.statusText }));
            throw new ApiError(
              retryData?.message || `HTTP error ${retryResponse.status}`,
              retryResponse.status,
              retryData?.code,
              retryData
            );
          }
          return this.readData<T>(retryResponse);
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        const code = errorData?.code;
        const message = errorData?.message || `HTTP error ${response.status}`;
        throw new ApiError(message, response.status, code, errorData);
      }

      return this.readData<T>(response);
    } catch (error) {
      console.warn(`[fetchClient] API request failed to ${url}:`, error);
      throw error;
    }
  }

  async refreshToken(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.data?.accessToken) {
          localStorage.setItem('accessToken', data.data.accessToken);
          notifyAuthChanged();
          return true;
        }
      }
    } catch {
      // Ignore refresh error
    }
    localStorage.removeItem('accessToken');
    notifyAuthChanged();
    return false;
  }

  get<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
    init?: { signal?: AbortSignal }
  ): Promise<T> {
    return this.request<T>(path, { method: 'GET', params, signal: init?.signal });
  }

  post<T>(
    path: string,
    body?: unknown,
    params?: Record<string, string | number | boolean | undefined>,
    init?: { signal?: AbortSignal }
  ): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      params,
      signal: init?.signal,
    });
  }

  patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' });
  }

  upload<T>(path: string, formData: FormData): Promise<T> {
    return this.request<T>(path, { method: 'POST', body: formData });
  }
}

export const fetchClient = new FetchClient(env.apiUrl);
