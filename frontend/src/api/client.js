import { normalizeError } from "./errors";
const BASE = import.meta.env.VITE_API_URL || "/api";
let accessToken = null,
  refreshing = null;
export const setAccessToken = (value) => {
  accessToken = value;
};
export const getAccessToken = () => accessToken;
async function refreshRequest() {
  const refresh = localStorage.getItem("booking_refresh");
  if (!refresh) throw Error("Session expired");
  const response = await fetch(`${BASE}/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  const body = await response.json();
  if (!response.ok || !body.access) throw Error("Session expired");
  accessToken = body.access;
  if (body.refresh) localStorage.setItem("booking_refresh", body.refresh);
  return accessToken;
}
export async function api(path, options = {}, retried = false) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  if (accessToken && !options.noAuth)
    headers.set("Authorization", `Bearer ${accessToken}`);
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...options,
      headers,
      body:
        options.body &&
        typeof options.body !== "string" &&
        !(options.body instanceof FormData)
          ? JSON.stringify(options.body)
          : options.body,
    });
  } catch (e) {
    throw normalizeError(e);
  }
  if (
    response.status === 401 &&
    localStorage.getItem("booking_refresh") &&
    !retried &&
    !options.noRefresh
  ) {
    try {
      refreshing ||= refreshRequest().finally(() => {
        refreshing = null;
      });
      await refreshing;
      return api(path, options, true);
    } catch (e) {
      accessToken = null;
      localStorage.removeItem("booking_refresh");
      window.dispatchEvent(new Event("session-expired"));
      throw normalizeError(e);
    }
  }
  if (!response.ok) {
    let data = {};
    try {
      data = await response.json();
    } catch (parseError) {
      if (!(parseError instanceof SyntaxError)) throw parseError;
    }
    throw normalizeError({ status: response.status, data });
  }
  if ([204, 205].includes(response.status)) return null;
  return response.json();
}
export const authApi = {
  login: (body) =>
    api("/auth/login/", {
      method: "POST",
      body,
      noAuth: true,
      noRefresh: true,
    }),
  register: (body) =>
    api("/auth/register/", {
      method: "POST",
      body,
      noAuth: true,
      noRefresh: true,
    }),
  logout: (refresh) =>
    api("/auth/logout/", { method: "POST", body: { refresh } }),
};
export const resourcesApi = {
  list: (p) => api(`/resources/?${new URLSearchParams(p || {})}`),
  detail: (id) => api(`/resources/${id}/`),
  create: (body) => api("/resources/", { method: "POST", body }),
  update: (id, body) => api(`/resources/${id}/`, { method: "PATCH", body }),
};
export const bookingsApi = {
  list: (p) => api(`/bookings/?${new URLSearchParams(p || {})}`),
  create: (body) => api("/bookings/", { method: "POST", body }),
  cancel: (id) => api(`/bookings/${id}/cancel/`, { method: "POST", body: {} }),
};
