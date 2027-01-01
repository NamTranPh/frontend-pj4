import { API_ERROR_FIELD_BY_CODE, DEFAULT_API_ERROR_MESSAGE, getApiErrorMessage, translateApiFieldMessage } from './errorMessages';
import { ApiError } from './fetchClient';

export interface ErrorPresentation {
  fields: Record<string, string>;
  message: string | null;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function getErrorPresentation(error: unknown, fallback = DEFAULT_API_ERROR_MESSAGE): ErrorPresentation {
  if (isAbortError(error)) return { fields: {}, message: null };

  if (!(error instanceof ApiError)) {
    return {
      fields: {},
      message: error instanceof Error && error.message === 'Failed to fetch'
        ? getApiErrorMessage('network_error')
        : fallback,
    };
  }

  const fields = Object.fromEntries(Object.entries(error.fieldErrors)
    .map(([field, value]) => [field, translateApiFieldMessage(value)]));
  const mappedField = error.code ? API_ERROR_FIELD_BY_CODE[error.code] : undefined;
  if (mappedField && !fields[mappedField]) fields[mappedField] = error.message;

  const hasFieldErrors = Object.keys(fields).length > 0;
  const message = hasFieldErrors && error.code && API_ERROR_FIELD_BY_CODE[error.code]
    ? null
    : error.message || fallback;

  return { fields, message };
}

/** Thông điệp gọn cho UI một dòng; không đọc raw backend message. */
export function getFriendlyErrorMessage(error: unknown, fallback = DEFAULT_API_ERROR_MESSAGE): string {
  const presentation = getErrorPresentation(error, fallback);
  return presentation.message ?? Object.values(presentation.fields)[0] ?? fallback;
}
