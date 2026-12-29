"use client";
// Central panel state. With an API configured it mirrors the server;
// otherwise it persists locally so the panel stays fully usable.
// — Mohammad Reza Hosseini
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import * as seed from "./seed";
import { api, apiConfigured } from "./services";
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

export type Collections = {
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  coupons: Coupon[];
  notifications: AppNotification[];
  users: TeamUser[];
  tickets: Ticket[];
};
type State = Collections & {
  messages: Record<number, ChatMessage[]>;
  settings: ShopSettings;
  profile: Profile;
};
const initial: State = {
  products: seed.products,
  categories: seed.categories,
  orders: seed.orders,
  customers: seed.customers,
  coupons: seed.coupons,
  notifications: seed.notifications,
  users: seed.team,
  tickets: seed.tickets,
  messages: seed.seedMessages,
  settings: seed.seedSettings,
  profile: seed.seedProfile,
};
const KEY = "afra-panel-v3";
type Ctx = State & {
  ready: boolean;
  error: string;
  clearError: () => void;
  add: <K extends keyof Collections>(k: K, item: Collections[K][number]) => Promise<void>;
  update: <K extends keyof Collections>(k: K, item: Collections[K][number]) => Promise<void>;
  remove: <K extends keyof Collections>(k: K, id: number | string) => Promise<void>;
  setAll: <K extends keyof Collections>(k: K, items: Collections[K]) => void;
  setMessages: (ticketId: number, msgs: ChatMessage[]) => void;
  saveSettings: (s: ShopSettings) => Promise<void>;
  saveProfile: (p: Profile) => Promise<void>;
};
const StoreCtx = createContext<Ctx | null>(null);
const apiFor = (k: keyof Collections) =>
  (api as unknown as Record<
    string,
    {
      create: (item: unknown) => Promise<unknown>;
      update: (id: number | string, item: unknown) => Promise<unknown>;
      remove: (id: number | string) => Promise<unknown>;
    }
  >)[k];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const hydrated = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch {
      /* fresh start */
    }
    hydrated.current = true;
    setReady(true);
    if (apiConfigured()) {
      // Pull live collections from the web service; keep local state on failure.
      (async () => {
        try {
          const [products, categories, orders, customers, coupons, notifications, users, tickets] =
            await Promise.all([
              api.products.list(),
              api.categories.list(),
              api.orders.list(),
              api.customers.list(),
              api.coupons.list(),
              api.notifications.list(),
              api.users.list(),
              api.tickets.list(),
            ]);
          setState((s) => ({
            ...s,
            products,
            categories,
            orders,
            customers,
            coupons,
            notifications,
            users,
            tickets,
          }));
        } catch (e) {
          setError(e instanceof Error ? e.message : "خطا در دریافت داده از وب‌سرویس");
        }
      })();
    }
  }, []);
  useEffect(() => {
    if (hydrated.current)
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch {
        /* quota */
      }
  }, [state]);

  const sync = useCallback(async (fn: () => Promise<unknown>) => {
    if (!apiConfigured()) return;
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره در وب‌سرویس ناموفق بود");
      throw e;
    }
  }, []);
  const add = useCallback(
    async (k: keyof Collections, item: never) => {
      await sync(() => apiFor(k).create(item));
      setState((s) => ({ ...s, [k]: [item, ...(s[k] as unknown[])] }));
    },
    [sync],
  );
  const update = useCallback(
    async (k: keyof Collections, item: { id: number | string }) => {
      await sync(() => apiFor(k).update(item.id, item));
      setState((s) => ({
        ...s,
        [k]: (s[k] as { id: number | string }[]).map((x) => (x.id === item.id ? item : x)),
      }));
    },
    [sync],
  );
  const remove = useCallback(
    async (k: keyof Collections, id: number | string) => {
      await sync(() => apiFor(k).remove(id));
      setState((s) => ({ ...s, [k]: (s[k] as { id: number | string }[]).filter((x) => x.id !== id) }));
    },
    [sync],
  );
  const setAll = useCallback(
    (k: keyof Collections, items: never) => setState((s) => ({ ...s, [k]: items })),
    [],
  );
  const setMessages = useCallback(
    (ticketId: number, msgs: ChatMessage[]) =>
      setState((s) => ({ ...s, messages: { ...s.messages, [ticketId]: msgs } })),
    [],
  );
  const saveSettings = useCallback(
    async (settings: ShopSettings) => {
      await sync(() => api.settings.update(settings));
      setState((s) => ({ ...s, settings }));
    },
    [sync],
  );
  const saveProfile = useCallback(
    async (profile: Profile) => {
      await sync(() => api.profile.update(profile));
      setState((s) => ({ ...s, profile }));
    },
    [sync],
  );

  return (
    <StoreCtx.Provider
      value={
        {
          ...state,
          ready,
          error,
          clearError: () => setError(""),
          add,
          update,
          remove,
          setAll,
          setMessages,
          saveSettings,
          saveProfile,
        } as Ctx
      }
    >
      {children}
    </StoreCtx.Provider>
  );
}
export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}
