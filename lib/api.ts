// Mohammad Reza Hosseini
// Thin fetch wrapper; services.ts owns the endpoint map.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
export const apiConfigured = () => Boolean(API_URL);
const TOKEN_KEY = "afra_access_token";
export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new ApiError(0, "NEXT_PUBLIC_API_URL تنظیم نشده است");
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "ارتباط با وب‌سرویس برقرار نشد");
  }
  if (res.status === 401) {
    tokenStore.clear();
    throw new ApiError(401, "نشست شما منقضی شده است؛ دوباره وارد شوید");
  }
  if (!res.ok) {
    let msg = `خطای وب‌سرویس (${res.status})`;
    try {
      const b = await res.json();
      msg = b.message || b.error || msg;
    } catch {
      /* keep default */
    }
    throw new ApiError(res.status, msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
const qs = (p?: Record<string, string | number | undefined>) => {
  if (!p) return "";
  const s = new URLSearchParams(
    Object.entries(p)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)]),
  );
  return s.size ? "?" + s.toString() : "";
};
/** Typed CRUD resource: GET/POST /{name}, GET/PUT/DELETE /{name}/{id} */
export function resource<T extends { id: number | string }>(name: string) {
  return {
    list: (params?: Record<string, string | number | undefined>) => request<T[]>(`/${name}${qs(params)}`),
    get: (id: number | string) => request<T>(`/${name}/${id}`),
    create: (data: Partial<T>) => request<T>(`/${name}`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: number | string, data: Partial<T>) =>
      request<T>(`/${name}/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    patch: (id: number | string, data: Partial<T>) =>
      request<T>(`/${name}/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id: number | string) => request<void>(`/${name}/${id}`, { method: "DELETE" }),
  };
}
