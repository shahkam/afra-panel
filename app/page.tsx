"use client";
import { Package, Plus, TicketPercent, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { salesSeries, orderSeries } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { fa, money } from "@/lib/types";
import { Stat, Pill, PageHead } from "@/components/ui";
import { SalesChart, DonutChart } from "@/components/charts";

const RANGES: Record<string, number> = { "۷ روز": 7, "۱۴ روز": 14 };
export default function Dashboard() {
  const { orders, products, categories, customers } = useStore();
  const [range, setRange] = useState("۱۴ روز");
  const n = RANGES[range];
  const data = useMemo(
    () =>
      salesSeries
        .slice(-n)
        .map((v, i) => ({ name: "روز " + fa(i + 1), sales: v, orders: orderSeries.slice(-n)[i] })),
    [n],
  );
  const todaySales = orders.reduce((s, o) => s + o.total, 0);
  return (
    <>
      <PageHead title="داشبورد فروش" sub="نمای زنده از فروش، سفارش‌ها و مشتریان فروشگاه">
        <Link
          href="/products/new"
          className="btn"
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          محصول جدید
        </Link>
        <Link
          href="/coupons"
          className="btn ghost"
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <TicketPercent size={17} strokeWidth={1.5} />
          کوپن جدید
        </Link>
        <Link
          href="/orders"
          className="btn ghost"
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <ShoppingBag size={17} strokeWidth={1.5} />
          سفارش‌ها
        </Link>
      </PageHead>
      <div className="grid g4" style={{ margin: "24px 0 18px" }}>
        <Stat
          label="فروش دوره"
          value={fa(Math.round(todaySales / 1000000)) + " میلیون"}
          sub="تومان، از سفارش‌های ثبت‌شده"
          series={salesSeries}
        />
        <Stat
          label="سفارش‌های جدید"
          value={fa(
            orders.filter((o) => o.status === "در حال پردازش" || o.status === "در انتظار پرداخت").length,
          )}
          sub="سفارش در انتظار پردازش"
          color="#f5b041"
          series={orderSeries}
          delay={70}
        />
        <Stat
          label="مشتریان"
          value={fa(customers.length)}
          sub="مشتری ثبت‌شده فروشگاه"
          color="#60a5fa"
          series={salesSeries}
          delay={140}
        />
        <Stat
          label="میانگین سبد خرید"
          value={fa(Math.round(todaySales / Math.max(1, orders.length) / 1000)) + " هزار"}
          sub="تومان به‌ازای هر سفارش"
          series={orderSeries}
          delay={210}
        />
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr", marginBottom: 18 }}>
        <div className="card anim-slide">
          <h2>روند فروش و سفارش‌ها</h2>
          <div className="toolbar" style={{ margin: "6px 0 10px" }}>
            <span className="hint" style={{ margin: 0 }}>
              فروش (میلیون تومان) و تعداد سفارش
            </span>
            <span style={{ marginInlineStart: "auto", display: "flex", gap: 8 }}>
              {Object.keys(RANGES).map((r) => (
                <button key={r} className={"chip" + (range === r ? " on" : "")} onClick={() => setRange(r)}>
                  {r}
                </button>
              ))}
            </span>
          </div>
          <SalesChart key={range} data={data} />
        </div>
        <div className="card anim-scale">
          <h2>فروش بر اساس دسته‌بندی</h2>
          <p className="hint">سهم هر دسته از فروش ماه</p>
          <DonutChart
            parts={categories
              .slice(0, 4)
              .map((c, i) => ({
                label: c.name,
                value: Math.round(c.sales / 1000000),
                color: ["#2dd4bf", "#f5b041", "#60a5fa", "#a78bfa"][i],
              }))}
          />
        </div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>آخرین سفارش‌ها</h2>
          <p className="hint">
            <Link href="/orders" className="up">
              مشاهده همه سفارش‌ها ←
            </Link>
          </p>
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>سفارش</th>
                  <th>مشتری</th>
                  <th>مبلغ</th>
                  <th>وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={"/orders/" + o.id} className="up">
                        {o.id}
                      </Link>
                    </td>
                    <td>{o.customer}</td>
                    <td>{money(o.total)}</td>
                    <td>
                      <Pill s={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h2>پرفروش‌ترین محصولات</h2>
          <p className="hint">
            <Link href="/products" className="up">
              مدیریت محصولات ←
            </Link>
          </p>
          {[...products]
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 5)
            .map((p) => (
              <div
                key={p.id}
                className="prod"
                style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}
              >
                <div className="thumb">
                  {p.images[0] ? (
                    <img
                      src={p.images[0]}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16 }}
                    />
                  ) : (
                    <Package size={24} strokeWidth={1.5} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <Link href={`/products/${p.id}/edit`}>{p.name}</Link>
                  <div className="mut small">
                    {fa(p.sold)} فروش — موجودی {fa(p.stock)}
                  </div>
                </div>
                <span className="up">{money(p.price)}</span>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
