import { env } from '../config/env';
import { notifyAuthChanged } from '../utils/authEvents';
import type { ApiResponse } from '../types/common.types';
import { DEFAULT_API_ERROR_MESSAGE, getApiErrorMessage } from './errorMessages';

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
  code: string;
  originalMessage: string;
  fieldErrors: Record<string, string>;
  data?: unknown;

  constructor(
    status: number,
    code: string,
    originalMessage: string,
    fieldErrors: Record<string, string> = {},
    data?: unknown,
  ) {
    super(getApiErrorMessage(code));
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.originalMessage = originalMessage;
    this.fieldErrors = fieldErrors;
    this.data = data;
  }
}

interface ErrorEnvelope {
  code?: unknown;
  message?: unknown;
  errors?: unknown;
}

function parseFieldErrors(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.find((item): item is string => typeof item === 'string')
        : messages;
      return typeof message === 'string' && message.trim() ? [[field, message]] : [];
    }),
  );
}

async function readErrorPayload(response: Response): Promise<ErrorEnvelope> {
  try {
    const body: unknown = await response.json();
    return body && typeof body === 'object' ? body as ErrorEnvelope : {};
  } catch {
    return {};
  }
}

function toApiError(response: Response, payload: ErrorEnvelope): ApiError {
  const code = typeof payload.code === 'string' ? payload.code.toLowerCase() : `http_${response.status}`;
  const originalMessage = typeof payload.message === 'string' ? payload.message : '';
  return new ApiError(
    response.status,
    code,
    originalMessage,
    parseFieldErrors(payload.errors),
    payload,
  );
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

class FetchClient {
  private baseUrl: string;
  private refreshPromise: Promise<boolean> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(
      path.startsWith('http') ? path : `${this.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`,
      window.location.origin,
    );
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

      const errorPayload = response.ok ? null : await readErrorPayload(response);
      if (response.status === 401 && !path.startsWith('/auth/') && errorPayload?.code !== 'playback_token_invalid') {
        // Tự động thử refresh token
        const refreshed = await this.refreshToken();
        if (refreshed) {
          const newToken = localStorage.getItem('accessToken');
          if (newToken) {
            requestHeaders['Authorization'] = `Bearer ${newToken}`;
          }
          const retryResponse = await fetch(url, { ...config, headers: requestHeaders });
          if (!retryResponse.ok) {
            throw toApiError(retryResponse, await readErrorPayload(retryResponse));
          }
          return this.readData<T>(retryResponse);
        }
      }

      if (!response.ok) {
        throw toApiError(response, errorPayload ?? {});
      }

      return this.readData<T>(response);
    } catch (error) {
      if (isAbortError(error)) throw error;
      if (error instanceof ApiError) {
        console.warn(`[fetchClient] API request failed: ${error.status} ${error.code}`);
        throw error;
      }
      console.warn(`[fetchClient] Network request failed for ${url}`);
      throw new ApiError(0, 'network_error', error instanceof Error ? error.message : DEFAULT_API_ERROR_MESSAGE);
    }
  }

  async refreshToken(): Promise<boolean> {
    if (this.refreshPromise) return this.refreshPromise;
    this.refreshPromise = this.performRefreshToken().finally(() => { this.refreshPromise = null; });
    return this.refreshPromise;
  }

  private async performRefreshToken(): Promise<boolean> {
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
