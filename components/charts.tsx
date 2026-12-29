"use client";
import { useEffect, useId, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fa } from "@/lib/types";

/** Theme-aware chart palette: dark keeps bright accents; light uses only soft muted colors with readable text. */
function useLight() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const f = () => setLight(document.body.classList.contains("light"));
    f();
    const mo = new MutationObserver(f);
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return light;
}
const SOFT: Record<string, string> = {
  "#2dd4bf": "#6fa294",
  "#14b8a6": "#6fa294",
  "#0d544a": "#cfe2da",
  "#f5b041": "#c99a4a",
  "#60a5fa": "#7aa5c9",
  "#a78bfa": "#a79ac6",
  "#f87171": "#d98a80",
};
const soft = (c: string, light: boolean) => (light ? SOFT[c.toLowerCase()] || c : c);
const tip = (light: boolean) =>
  light
    ? ({
        background: "#ffffff",
        border: "1px solid #c9ddd5",
        borderRadius: 14,
        color: "#14251f",
        fontFamily: "Lahzeh",
        fontSize: 13,
      } as const)
    : ({
        background: "#07211d",
        border: "1px solid #18403a",
        borderRadius: 14,
        color: "#ecfdf5",
        fontFamily: "Lahzeh",
        fontSize: 13,
      } as const);
const axisOf = (light: boolean) =>
  ({ stroke: light ? "#4f6d64" : "#a8c8be", fontSize: 12, fontFamily: "Lahzeh" }) as const;
const gridOf = (light: boolean) => (light ? "rgba(79,109,100,.16)" : "rgba(168,200,190,.14)");
const mutOf = (light: boolean) => (light ? "#4f6d64" : "#a8c8be");
export type SalesPoint = { name: string; sales: number; orders: number };

export function SalesChart({ data, height = 300 }: { data: SalesPoint[]; height?: number }) {
  const id = useId().replace(/[:]/g, "");
  const light = useLight();
  const axis = axisOf(light);
  return (
    <div dir="ltr">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={"g1" + id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={soft("#2dd4bf", light)} stopOpacity={0.45} />
              <stop offset="100%" stopColor={soft("#2dd4bf", light)} stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id={"g2" + id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={soft("#f5b041", light)} stopOpacity={0.4} />
              <stop offset="100%" stopColor={soft("#f5b041", light)} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridOf(light)} vertical={false} />
          <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
          <YAxis
            tick={axis}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => fa(v)}
            width={44}
          />
          <Tooltip
            contentStyle={tip(light)}
            labelStyle={{ color: mutOf(light) }}
            formatter={(v, name) => [fa(Number(v)) + (name === "فروش" ? " میلیون تومان" : " سفارش"), name]}
          />
          <Legend
            formatter={(v: string) => (
              <span style={{ color: mutOf(light), fontFamily: "Lahzeh", fontSize: 13 }}>{v}</span>
            )}
          />
          <Area
            type="monotone"
            dataKey="sales"
            name="فروش"
            stroke={soft("#2dd4bf", light)}
            strokeWidth={2.5}
            fill={`url(#g1${id})`}
            dot={false}
            activeDot={{ r: 5 }}
            isAnimationActive
            animationDuration={1600}
            animationEasing="ease-out"
          />
          <Area
            type="monotone"
            dataKey="orders"
            name="سفارش"
            stroke={soft("#f5b041", light)}
            strokeWidth={2.5}
            fill={`url(#g2${id})`}
            dot={false}
            activeDot={{ r: 5 }}
            isAnimationActive
            animationDuration={1600}
            animationBegin={250}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function DonutChart({
  parts,
  height = 280,
}: {
  parts: { label: string; value: number; color: string }[];
  height?: number;
}) {
  const light = useLight();
  parts = parts.map((p) => ({ ...p, color: soft(p.color, light) }));
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div>
      <div dir="ltr">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Tooltip
              contentStyle={tip(light)}
              labelStyle={{ color: mutOf(light) }}
              formatter={(v, name) => [fa(Math.round((Number(v) / total) * 100)) + "٪", name]}
            />
            <Pie
              data={parts}
              dataKey="value"
              nameKey="label"
              innerRadius="58%"
              outerRadius="88%"
              paddingAngle={3}
              cornerRadius={8}
              stroke="none"
              isAnimationActive
              animationDuration={1500}
              animationEasing="ease-out"
            >
              {parts.map((p) => (
                <Cell key={p.label} fill={p.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
        {parts.map((p) => (
          <span key={p.label} style={{ fontSize: 13 }}>
            <span
              style={{
                display: "inline-block",
                width: 9,
                height: 9,
                borderRadius: 3,
                background: p.color,
                marginInlineEnd: 7,
              }}
            />
            {p.label} <span className="mut">{fa(Math.round((p.value / total) * 100))}٪</span>
          </span>
        ))}
      </div>
    </div>
  );
}
export function BarsChart({
  data,
  height = 280,
}: {
  data: { name: string; value: number }[];
  height?: number;
}) {
  const id = useId().replace(/[:]/g, "");
  const light = useLight();
  const axis = axisOf(light);
  return (
    <div dir="ltr">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={"gb" + id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={light ? "#93bcae" : "#2dd4bf"} />
              <stop offset="100%" stopColor={light ? "#cfe2da" : "#0d544a"} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridOf(light)} vertical={false} />
          <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
          <YAxis
            tick={axis}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => fa(v)}
            width={44}
          />
          <Tooltip
            contentStyle={tip(light)}
            formatter={(v) => [fa(Number(v)) + " میلیون تومان", "درآمد"]}
            cursor={{ fill: light ? "rgba(111,162,148,.08)" : "rgba(45,212,191,.07)" }}
          />
          <Bar
            dataKey="value"
            fill={`url(#gb${id})`}
            radius={[9, 9, 3, 3]}
            isAnimationActive
            animationDuration={1400}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export function Spark({ series, color = "#2dd4bf" }: { series: number[]; color?: string }) {
  const id = useId().replace(/[:]/g, "");
  const light = useLight();
  color = soft(color, light);
  const data = series.map((v, i) => ({ i, v }));
  return (
    <div dir="ltr" style={{ marginTop: 6 }}>
      <ResponsiveContainer width="100%" height={46}>
        <AreaChart data={data} margin={{ top: 3, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={"gs" + id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.4} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <Tooltip
            contentStyle={tip(light)}
            formatter={(v) => [fa(Number(v)), ""]}
            labelFormatter={() => ""}
          />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={`url(#gs${id})`}
            dot={false}
            isAnimationActive
            animationDuration={1300}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
