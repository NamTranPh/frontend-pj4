import { API_ERROR_FIELD_BY_CODE, DEFAULT_API_ERROR_MESSAGE, getApiErrorMessage } from './errorMessages';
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

  const fields = { ...error.fieldErrors };
  const mappedField = error.code ? API_ERROR_FIELD_BY_CODE[error.code] : undefined;
  if (mappedField && !fields[mappedField]) fields[mappedField] = error.message;

  const hasFieldErrors = Object.keys(fields).length > 0;
  const message = hasFieldErrors && error.code && API_ERROR_FIELD_BY_CODE[error.code]
    ? null
    : error.message || fallback;

  return { fields, message };
}
