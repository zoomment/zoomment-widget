import { getToken } from './getToken';
import { getFingerprint } from './fingerprint';
import { store } from '../store';
import { setError } from '../store/slices/requestsSlice';

// Get baseURL from environment variable
// Parcel replaces process.env variables at build time from .env file
// Must use direct static access for Parcel to replace it at build time
// @ts-ignore - process.env is replaced by Parcel at build time
const baseURL = process.env.REACT_APP_API_URL || process.env.API_URL || '';

const getBaseURL = (): string => {
  return baseURL;
};

/** Absolute URL of an API endpoint, for plain links (not fetch calls). */
export const apiUrl = (endpoint: string): string =>
  new URL(`${baseURL.replace(/\/+$/, '')}${endpoint}`, window.location.href).href;

interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: any;
  headers?: Record<string, string>;
  /** Don't show the error in the global notification (caller displays it inline) */
  silent?: boolean;
}

/** Error thrown by apiRequest; `status` is the HTTP status (0 for network errors). */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    // Keep instanceof working when compiled to ES5
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError ||
  (!!error && typeof error === 'object' && (error as any).name === 'ApiError');

/** Legacy (non domain-scoped) tokens get 403 'Please sign in again' from scoped routes */
export const isReauthError = (error: unknown) =>
  isApiError(error) && error.status === 403 && /sign in again/i.test(error.message);

const getDefaultHeaders = (): Record<string, string> => {
  const fingerprint = getFingerprint();
  const token = getToken();

  return {
    'Content-Type': 'application/json',
    fingerprint,
    ...(token ? { token } : {})
  };
};

const statusMessage = (status: number): string => {
  switch (status) {
    case 401:
      return 'Unauthorized. Please check your credentials.';
    case 403:
      return 'Access forbidden.';
    case 404:
      return 'Resource not found.';
    case 500:
      return 'Internal server error. Please try again later.';
    case 503:
      return 'Service unavailable. Please try again later.';
    default:
      return `Server error (${status})`;
  }
};

export const NETWORK_ERROR_MESSAGE = 'Network error. Please check your connection.';

const fail = (message: string, status: number, silent?: boolean): never => {
  if (!silent) {
    store.dispatch(
      setError({
        message,
        code: status ? `HTTP_${status}` : 'NETWORK_ERROR'
      })
    );
  }
  throw new ApiError(message, status);
};

export const apiRequest = async <T = any>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<T> => {
  const { method = 'GET', body, headers = {}, silent } = config;

  const apiBaseURL = getBaseURL();
  const url = `${apiBaseURL}${endpoint}`;
  const defaultHeaders = getDefaultHeaders();
  const mergedHeaders = { ...defaultHeaders, ...headers };

  // Add pageId to body for POST/PUT/PATCH requests (not for GET/DELETE)
  const pageId = `${window.location.hostname}${window.location.pathname}`;
  const requestBody = body && (method === 'POST' || method === 'PUT' || method === 'PATCH')
    ? JSON.stringify({ ...body, pageId })
    : body && method === 'DELETE'
      ? JSON.stringify(body)
      : undefined;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: mergedHeaders,
      body: requestBody
    });
  } catch {
    return fail(NETWORK_ERROR_MESSAGE, 0, silent);
  }

  if (!response.ok) {
    // Parse the error body separately so a server-provided message isn't
    // swallowed and replaced by the generic status-based one.
    let serverMessage: string | undefined;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      try {
        const errorData = await response.json();
        const candidate = errorData?.message || errorData?.error;
        if (typeof candidate === 'string' && candidate.trim()) {
          serverMessage = candidate;
        }
      } catch {
        // invalid JSON: fall back to status-based message
      }
    }

    return fail(serverMessage || statusMessage(response.status), response.status, silent);
  }

  // Handle empty responses
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    return {} as T;
  }

  const data = await response.json();
  return data as T;
};

// Convenience methods
export const apiGet = <T = any>(endpoint: string, headers?: Record<string, string>) =>
  apiRequest<T>(endpoint, { method: 'GET', headers });

export const apiPost = <T = any>(endpoint: string, body?: any, headers?: Record<string, string>) =>
  apiRequest<T>(endpoint, { method: 'POST', body, headers });

export const apiPut = <T = any>(endpoint: string, body?: any, headers?: Record<string, string>) =>
  apiRequest<T>(endpoint, { method: 'PUT', body, headers });

export const apiDelete = <T = any>(endpoint: string, headers?: Record<string, string>) =>
  apiRequest<T>(endpoint, { method: 'DELETE', headers });

/** Request whose errors are shown inline by the caller instead of the global notification */
export const apiSilent = <T = any>(
  method: NonNullable<RequestConfig['method']>,
  endpoint: string,
  body?: any
) => apiRequest<T>(endpoint, { method, body, silent: true });
