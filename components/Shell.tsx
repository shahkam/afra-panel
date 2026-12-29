"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  LayoutGrid,
  Warehouse,
  Users,
  TicketPercent,
  ChartColumn,
  Bell,
  MessageCircle,
  UserRoundCog,
  CircleUserRound,
  Settings,
  Search,
  Sun,
  Moon,
  Menu,
  LogOut,
  X,
  type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { api, apiConfigured } from "@/lib/services";
import { tokenStore } from "@/lib/api";

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [showRes, setShowRes] = useState(false);
  const [light, setLight] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setLight(localStorage.getItem("afra-theme") === "light");
  }, []);
  useEffect(() => {
    document.body.classList.toggle("light", light);
    localStorage.setItem("afra-theme", light ? "light" : "dark");
  }, [light]);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (!searchRef.current?.contains(e.target as Node)) setShowRes(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const unread = store.notifications.filter((n) => n.unread).length;
  const ticketUnread = store.tickets.reduce((s, t) => s + t.unread, 0);
  const pending = store.orders.filter(
    (o) => o.status === "در حال پردازش" || o.status === "در انتظار پرداخت",
  ).length;
  const NAV: [string, [string, string, LucideIcon, number?][]][] = [
    [
      "مدیریت فروشگاه",
      [
        ["/", "داشبورد", LayoutDashboard],
        ["/orders", "سفارش‌ها", ShoppingBag, pending],
        ["/products", "محصولات", Package],
        ["/categories", "دسته‌بندی‌ها", LayoutGrid],
        ["/inventory", "انبار و موجودی", Warehouse],
        ["/customers", "مشتریان", Users],
        ["/coupons", "کوپن‌ها و تخفیف‌ها", TicketPercent],
        ["/reports", "گزارش‌ها و درآمد", ChartColumn],
      ],
    ],
    [
      "عمومی",
      [
        ["/notifications", "اعلان‌ها", Bell, unread],
        ["/support", "پشتیبانی", MessageCircle, ticketUnread],
        ["/users", "کاربران و نقش‌ها", UserRoundCog],
        ["/profile", "پروفایل من", CircleUserRound],
        ["/settings", "تنظیمات", Settings],
      ],
    ],
  ];
  const results = useMemo(() => {
    const s = q.trim();
    if (!s) return [];
    return [
      ...store.products
        .filter((p) => p.name.includes(s) || p.sku.toLowerCase().includes(s.toLowerCase()))
        .slice(0, 4)
        .map((p) => ({ href: `/products/${p.id}/edit`, label: p.name, kind: "محصول" })),
      ...store.orders
        .filter((o) => o.customer.includes(s) || o.id.includes(s.toUpperCase()))
        .slice(0, 3)
        .map((o) => ({ href: `/orders/${o.id}`, label: `سفارش ${o.id} — ${o.customer}`, kind: "سفارش" })),
      ...store.customers
        .filter((c) => c.name.includes(s) || c.phone.includes(s))
        .slice(0, 3)
        .map((c) => ({ href: "/customers", label: c.name, kind: "مشتری" })),
    ];
  }, [q, store.products, store.orders, store.customers]);
  const logout = async () => {
    if (apiConfigured()) await api.auth.logout().catch(() => {});
    tokenStore.clear();
    router.push("/login");
  };
  if (path === "/login") return <>{children}</>;
  return (
    <div className="shell">
      {store.error && (
        <div className="error-bar">
          {store.error}
          <button className="icon-btn sm-icon" onClick={store.clearError} aria-label="بستن">
            <X size={15} strokeWidth={1.5} />
          </button>
        </div>
      )}
      <aside className={"sidebar" + (open ? " open" : "")}>
        <div className="logo">
          <div className="logo-plate">
            <img src="/afra-logo.png" alt="AFRA" />
          </div>
        </div>
        <nav className="nav">
          {NAV.map(([sec, items]) => (
            <div key={sec}>
              <div className="nav-sec">{sec}</div>
              {items.map(([href, label, Icon, badge]) => (
                <Link
                  key={href}
                  href={href}
                  className={path === href || (href !== "/" && path.startsWith(href)) ? "on" : ""}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={20} strokeWidth={1.5} />
                  {label}
                  {badge ? <span className="bdg">{badge.toLocaleString("fa-IR")}</span> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-user">
          {store.profile.avatar ? (
            <img src={store.profile.avatar} alt="" className="avatar" style={{ objectFit: "cover" }} />
          ) : (
            <div className="avatar">{store.profile.name[0]}</div>
          )}
          <div>
            <span>{store.profile.name}</span>
            <div className="mut small">{store.profile.email}</div>
          </div>
          <button
            onClick={logout}
            title="خروج"
            className="icon-btn sm-icon"
            style={{ marginInlineStart: "auto" }}
          >
            <LogOut size={18} strokeWidth={1.5} />
          </button>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="منو">
            <Menu size={21} strokeWidth={1.5} />
          </button>
          <div className="search" ref={searchRef} style={{ position: "relative" }}>
            <Search size={19} strokeWidth={1.5} />
            <input
              placeholder="جستجو در محصولات، سفارش‌ها، مشتریان…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setShowRes(true);
              }}
              onFocus={() => setShowRes(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) {
                  router.push(results[0].href);
                  setShowRes(false);
                }
              }}
            />
            {showRes && q.trim() && (
              <div className="search-results">
                {results.length ? (
                  results.map((r) => (
                    <Link
                      key={r.href + r.label}
                      href={r.href}
                      onClick={() => {
                        setShowRes(false);
                        setQ("");
                      }}
                    >
                      <span>{r.label}</span>
                      <span className="mut small">{r.kind}</span>
                    </Link>
                  ))
                ) : (
                  <div className="mut" style={{ padding: 12 }}>
                    نتیجه‌ای پیدا نشد
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="top-actions">
            <button className="icon-btn" title="حالت روشن/تیره" onClick={() => setLight(!light)}>
              {light ? <Moon size={21} strokeWidth={1.5} /> : <Sun size={21} strokeWidth={1.5} />}
            </button>
            <Link className="icon-btn" href="/notifications" title="اعلان‌ها">
              <Bell size={21} strokeWidth={1.5} />
              {unread > 0 && <span className="dot" />}
            </Link>
            <Link className="icon-btn" href="/support" title="پشتیبانی">
              <MessageCircle size={21} strokeWidth={1.5} />
              {ticketUnread > 0 && <span className="dot" />}
            </Link>
          </div>
        </div>
        <div key={path} className="anim-fade">
          {children}
        </div>
      </main>
    </div>
  );
}
