const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(apiUrl(path), init);
}

/**
 * Safely parses JSON responses so plain-text/HTML error pages (such as a missing
 * backend route returning "The page could not be found") surface a clear message
 * instead of crashing with `Unexpected token ... is not valid JSON`.
 */
export async function parseJsonResponse<T = Record<string, any>>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!text) return {} as T;

  if (!contentType.includes('application/json')) {
    const trimmed = text.trim().slice(0, 120);
    if (res.status === 404) {
      throw new Error(
        'API endpoint not found on this deployment. If hosting on Vercel, ensure api/index.ts is deployed or set VITE_API_BASE_URL to your backend server.',
      );
    }
    throw new Error(`Unexpected non-JSON response (HTTP ${res.status}): ${trimmed}`);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Invalid JSON response received from server (HTTP ${res.status}).`);
  }
}

export async function apiJson<T = Record<string, any>>(
  path: string,
  init?: RequestInit,
): Promise<{ res: Response; data: T }> {
  const res = await apiFetch(path, init);
  const data = await parseJsonResponse<T>(res);
  return { res, data };
}
