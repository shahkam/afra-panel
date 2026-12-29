"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, TrendingUp, X } from "lucide-react";
import { Spark } from "./charts";

export const statusColor = (s: string) =>
  s.includes("تحویل") || s === "فعال" || s === "طلایی" || s === "پاسخ داده شد"
    ? "var(--status-ok)"
    : s.includes("ارسال") || s === "نقره‌ای" || s === "باز"
      ? "var(--status-info)"
      : s.includes("لغو") || s.includes("منقضی") || s === "ناموجود" || s === "غیرفعال" || s === "بسته"
        ? "var(--status-danger)"
        : "var(--status-warn)";
export const Pill = ({ s }: { s: string }) => (
  <span className="pill" style={{ color: statusColor(s), borderColor: statusColor(s) }}>
    {s}
  </span>
);

export function Stat({
  label,
  value,
  sub,
  color = "#2dd4bf",
  series,
  delay = 0,
}: {
  label: string;
  value: string;
  sub: string;
  color?: string;
  series?: number[];
  delay?: number;
}) {
  return (
    <div className="card stat anim-up" style={{ animationDelay: delay + "ms" }}>
      <div className="lbl">
        {label}
        <TrendingUp size={18} strokeWidth={1.5} />
      </div>
      <div className="val">{value}</div>
      <div className="sub">{sub}</div>
      {series && <Spark series={series} color={color} />}
    </div>
  );
}
export function Pager({ page, pages, set }: { page: number; pages: number; set: (n: number) => void }) {
  if (pages < 2) return null;
  return (
    <div className="pager">
      {Array.from({ length: pages }, (_, i) => (
        <button key={i} className={page === i ? "on" : ""} onClick={() => set(i)}>
          {(i + 1).toLocaleString("fa-IR")}
        </button>
      ))}
    </div>
  );
}
export function Modal({
  title,
  close,
  children,
  wide,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [close]);
  return (
    <div className="modal-bg" onClick={close}>
      <div className={"modal" + (wide ? " wide" : "")} onClick={(e) => e.stopPropagation()}>
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}
        >
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button type="button" className="icon-btn sm-icon" onClick={close} aria-label="بستن">
            <X size={17} strokeWidth={1.5} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Toast({ msg }: { msg: string }) {
  return msg ? <div className="toast">{msg}</div> : null;
}
export function useToast(): [string, (m: string) => void] {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 2800);
    return () => clearTimeout(t);
  }, [msg]);
  return [msg, setMsg];
}
export const PageHead = ({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: React.ReactNode;
}) => (
  <div className="page-head anim-fade">
    <div>
      <h1 style={{ fontSize: 26 }}>{title}</h1>
      <p className="mut" style={{ fontSize: 13, marginTop: 3 }}>
        {sub}
      </p>
    </div>
    {children && <div className="page-head-actions">{children}</div>}
  </div>
);
export const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="field">
    <label>{label}</label>
    {children}
  </div>
);

/** Advanced table header cell with sorting */
export function SortTh({
  label,
  k,
  sort,
  setSort,
}: {
  label: string;
  k: string;
  sort: [string, 1 | -1];
  setSort: (s: [string, 1 | -1]) => void;
}) {
  const active = sort[0] === k;
  return (
    <th className="sortable" onClick={() => setSort([k, active && sort[1] === 1 ? -1 : 1])}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        {label}
        {active &&
          (sort[1] === 1 ? (
            <ArrowUp size={13} strokeWidth={1.5} />
          ) : (
            <ArrowDown size={13} strokeWidth={1.5} />
          ))}
      </span>
    </th>
  );
}
export function useSort<T>(rows: T[], initial: [string, 1 | -1] = ["", 1]) {
  const [sort, setSort] = useState<[string, 1 | -1]>(initial);
  const sorted = !sort[0]
    ? rows
    : [...rows].sort((a, b) => {
        const x = (a as Record<string, unknown>)[sort[0]],
          y = (b as Record<string, unknown>)[sort[0]];
        return (
          (typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y), "fa")) * sort[1]
        );
      });
  return { sorted, sort, setSort };
}
export function exportCsv(filename: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const head = Object.keys(rows[0]);
  const csv =
    "\uFEFF" +
    [
      head.join(","),
      ...rows.map((r) => head.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
    ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
