// Access token lives in memory only (never localStorage). The refresh token is an
// httpOnly cookie managed by the backend and only used to get new access tokens.
let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

// Lets AuthContext react when the session dies (expired / reuse detected)
export const AUTH_LOST_EVENT = "saay:auth-lost";
const emitAuthLost = (code?: string) =>
  window.dispatchEvent(new CustomEvent(AUTH_LOST_EVENT, { detail: { code } }));

async function doRefresh(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      accessToken = null;
      // Only notify if the user was actually logged in (avoid noise for guests)
      if (body.code && body.code !== "NO_REFRESH") emitAuthLost(body.code);
      return null;
    }
    const data = await res.json();
    accessToken = data.accessToken ?? null;
    return accessToken;
  } catch {
    accessToken = null;
    return null;
  }
}

// One refresh per tab (refreshPromise) AND one refresh across tabs (Web Lock).
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    const run: Promise<string | null> = typeof navigator !== "undefined" && navigator.locks
      ? (navigator.locks.request("saay-auth-refresh", doRefresh) as unknown as Promise<string | null>)
      : doRefresh();
    refreshPromise = run.finally(() => { refreshPromise = null; });
  }
  return refreshPromise as Promise<string | null>;
}

// fetch wrapper: adds Authorization header and retries once after refreshing on 401.
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const send = (token: string | null) => {
    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(input, { ...init, headers, credentials: "include" });
  };

  if (!accessToken) await refreshAccessToken();
  let res = await send(accessToken);

  if (res.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) res = await send(newToken);
  }
  return res;
}

export async function logoutRequest(all = false) {
  try {
    await apiFetch(all ? "/api/auth/logout-all" : "/api/auth/logout", { method: "POST" });
  } finally {
    accessToken = null;
  }
}
