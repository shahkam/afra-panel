import { apiConfigured, request, resource, tokenStore } from "./api";
import type {
  AppNotification,
  Category,
  ChatMessage,
  Coupon,
  Customer,
  Order,
  Product,
  Profile,
  ShopSettings,
  TeamUser,
  Ticket,
} from "./types";

/** Every panel resource, typed, ready for the real web service. */
export const api = {
  auth: {
    login: async (email: string, password: string) => {
      const r = await request<{ token: string; user: Profile }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      tokenStore.set(r.token);
      return r.user;
    },
    me: () => request<Profile>("/auth/me"),
    logout: async () => {
      try {
        await request("/auth/logout", { method: "POST" });
      } finally {
        tokenStore.clear();
      }
    },
    changePassword: (current: string, next: string) =>
      request("/auth/change-password", { method: "POST", body: JSON.stringify({ current, next }) }),
    forgot: (email: string) =>
      request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  },
  products: resource<Product>("products"),
  categories: resource<Category>("categories"),
  orders: resource<Order>("orders"),
  customers: resource<Customer>("customers"),
  coupons: resource<Coupon>("coupons"),
  notifications: {
    ...resource<AppNotification>("notifications"),
    readAll: () => request("/notifications/read-all", { method: "POST" }),
  },
  users: resource<TeamUser>("users"),
  tickets: {
    ...resource<Ticket>("support/tickets"),
    messages: (id: number) => request<ChatMessage[]>(`/support/tickets/${id}/messages`),
    send: (id: number, text: string) =>
      request<ChatMessage>(`/support/tickets/${id}/messages`, {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
  },
  inventory: {
    list: () => request<Product[]>("/inventory"),
    adjust: (productId: number, delta: number) =>
      request<Product>(`/inventory/${productId}/adjust`, { method: "POST", body: JSON.stringify({ delta }) }),
    set: (productId: number, stock: number, warehouse: string, lowStockThreshold: number) =>
      request<Product>(`/inventory/${productId}`, {
        method: "PUT",
        body: JSON.stringify({ stock, warehouse, lowStockThreshold }),
      }),
  },
  dashboard: (range = "14d") => request<Record<string, unknown>>(`/dashboard?range=${range}`),
  reports: (range = "month") => request<Record<string, unknown>>(`/reports?range=${range}`),
  settings: {
    get: () => request<ShopSettings>("/settings"),
    update: (data: ShopSettings) =>
      request<ShopSettings>("/settings", { method: "PUT", body: JSON.stringify(data) }),
  },
  profile: {
    get: () => request<Profile>("/profile"),
    update: (data: Partial<Profile>) =>
      request<Profile>("/profile", { method: "PUT", body: JSON.stringify(data) }),
  },
  upload: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const { API_URL } = await import("./api");
    const res = await fetch(API_URL + "/uploads", {
      method: "POST",
      body: fd,
      headers: tokenStore.get() ? { Authorization: `Bearer ${tokenStore.get()}` } : {},
    });
    if (!res.ok) throw new Error("آپلود ناموفق بود");
    return res.json() as Promise<{ url: string }>;
  },
};
export { apiConfigured };
