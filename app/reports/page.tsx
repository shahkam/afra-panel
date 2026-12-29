"use client";
import { useMemo, useState } from "react";
import { salesSeries, orderSeries } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { fa, money } from "@/lib/types";
import { Stat, PageHead, Toast, useToast, exportCsv } from "@/components/ui";
import { SalesChart, DonutChart, BarsChart } from "@/components/charts";
import { Tabs } from "@/components/controls";

const FACTOR: Record<string, number> = { امروز: 0.06, "هفته جاری": 0.32, "ماه جاری": 1, "سال جاری": 9.4 };
export default function Reports() {
  const { categories, orders } = useStore();
  const [range, setRange] = useState("ماه جاری");
  const [toast, show] = useToast();
  const f = FACTOR[range];
  const data = useMemo(
    () =>
      salesSeries.map((v, i) => ({
        name: "روز " + fa(i + 1),
        sales: Math.round(v * f * 10) / 10,
        orders: Math.round(orderSeries[i] * f),
      })),
    [f],
  );
  const revenue = Math.round(702 * f),
    profit = Math.round(184 * f);
  const months = ["مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"].map((name, i) => ({
    name,
    value: [412, 486, 539, 621, 584, 702][i],
  }));
  const exportReport = () => {
    exportCsv("afra-report.csv", [
      { شاخص: "بازه", مقدار: range },
      { شاخص: "درآمد (میلیون تومان)", مقدار: revenue },
      { شاخص: "سود خالص (میلیون تومان)", مقدار: profit },
      { شاخص: "تعداد سفارش", مقدار: orders.length },
      ...categories.map((c) => ({ شاخص: "فروش " + c.name, مقدار: c.sales })),
    ]);
    show("گزارش " + range + " دانلود شد");
  };
  return (
    <>
      <PageHead title="گزارش‌ها و درآمد" sub="تصمیم بگیر بر اساس عدد، نه حدس">
        <button className="btn ghost" onClick={exportReport}>
          خروجی اکسل (CSV)
        </button>
      </PageHead>
      <div className="toolbar" style={{ marginTop: 22 }}>
        <Tabs tabs={Object.keys(FACTOR)} active={range} onChange={setRange} />
      </div>
      <div className="grid g4" style={{ marginBottom: 18 }}>
        <Stat
          key={range + "r"}
          label={"درآمد " + range}
          value={fa(revenue) + " میلیون"}
          sub="تومان — رشد نسبت به دوره قبل"
          series={salesSeries}
        />
        <Stat
          key={range + "p"}
          label="سود خالص"
          value={fa(profit) + " میلیون"}
          sub="تومان پس از هزینه‌ها"
          color="#f5b041"
          series={orderSeries}
          delay={70}
        />
        <Stat label="نرخ تبدیل" value={"٪" + fa(3.8)} sub="از بازدید به خرید" color="#60a5fa" delay={140} />
        <Stat
          label="هزینه ارسال"
          value={fa(Math.round(26 * f)) + " میلیون"}
          sub="تومان — ۴٪ از فروش"
          delay={210}
        />
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr", marginBottom: 18 }}>
        <div className="card anim-slide">
          <h2>روند درآمد</h2>
          <p className="hint">{range} — فروش و سفارش</p>
          <SalesChart key={range} data={data} />
        </div>
        <div className="card anim-scale">
          <h2>کانال‌های فروش</h2>
          <p className="hint">منبع سفارش‌ها</p>
          <DonutChart
            parts={[
              { label: "سایت", value: 58, color: "#2dd4bf" },
              { label: "اینستاگرام", value: 27, color: "#f5b041" },
              { label: "تلگرام", value: 15, color: "#60a5fa" },
            ]}
          />
        </div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h2>درآمد ماهانه</h2>
          <p className="hint">میلیون تومان — شش ماه گذشته</p>
          <BarsChart data={months} />
        </div>
        <div className="card">
          <h2>فروش دسته‌بندی‌ها</h2>
          <p className="hint">{range}</p>
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>دسته</th>
                  <th>محصول</th>
                  <th>فروش</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{fa(c.count)}</td>
                    <td>{money(Math.round(c.sales * f))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Toast msg={toast} />
    </>
  );
}
