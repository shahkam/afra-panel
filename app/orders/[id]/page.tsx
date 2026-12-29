"use client";
import { ArrowRight, Package, Printer } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { fa, money } from "@/lib/types";
import { Pill, Toast, useToast, PageHead, Field } from "@/components/ui";
import { Select, Stepper, Skeleton } from "@/components/controls";
const STEPS = ["در انتظار پرداخت", "در حال پردازش", "ارسال شده", "تحویل داده شده"];
export default function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const store = useStore();
  const order = store.orders.find((o) => o.id === id);
  const [status, setStatus] = useState("");
  const [tracking, setTracking] = useState("");
  const [toast, show] = useToast();
  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setTracking(order.trackingCode || "");
    }
  }, [order?.id]); // eslint-disable-line
  if (!store.ready) return <Skeleton rows={6} />;
  if (!order)
    return (
      <div className="card">
        <h2>سفارش پیدا نشد</h2>
        <p className="hint">این سفارش وجود ندارد یا حذف شده است.</p>
        <Link href="/orders" className="btn">
          بازگشت به سفارش‌ها
        </Link>
      </div>
    );
  const items = store.products.slice(0, order.items);
  const stepIdx = Math.max(0, STEPS.indexOf(status || order.status));
  const save = async () => {
    await store.update("orders", { ...order, status, trackingCode: tracking });
    show("وضعیت سفارش به «" + status + "» تغییر کرد");
  };
  return (
    <>
      <Link href="/orders" className="up" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <ArrowRight size={17} strokeWidth={1.5} />
        بازگشت به سفارش‌ها
      </Link>
      <div style={{ height: 12 }} />
      <PageHead title={"سفارش " + order.id} sub={order.customer + " — " + order.city + " — " + order.date}>
        <button
          className="btn gold"
          onClick={() => window.print()}
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Printer size={17} strokeWidth={1.5} />
          چاپ فاکتور
        </button>
      </PageHead>
      <div className="card anim-slide" style={{ margin: "24px 0 18px" }}>
        <Stepper steps={STEPS} current={stepIdx} />
        <div className="toolbar" style={{ margin: "26px 0 0", alignItems: "end" }}>
          <div style={{ minWidth: 220 }}>
            <Field label="تغییر وضعیت">
              <Select value={status} onChange={setStatus} options={[...STEPS, "لغو شده"]} />
            </Field>
          </div>
          <div style={{ minWidth: 220 }}>
            <Field label="کد رهگیری پست">
              <input
                className="inp"
                dir="ltr"
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="کد رهگیری"
              />
            </Field>
          </div>
          <button className="btn" style={{ marginBottom: 16 }} onClick={save}>
            ثبت وضعیت
          </button>
          <span style={{ marginBottom: 22 }}>
            <Pill s={status || order.status} />
          </span>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
        <div className="card anim-up">
          <h2>اقلام سفارش</h2>
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>تعداد</th>
                  <th>قیمت واحد</th>
                  <th>جمع</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p, i) => (
                  <tr key={p.id}>
                    <td>
                      <div className="prod">
                        <div className="thumb">
                          <Package size={24} strokeWidth={1.5} />
                        </div>
                        <Link href={`/products/${p.id}/edit`}>{p.name}</Link>
                      </div>
                    </td>
                    <td>{fa(i + 1)}</td>
                    <td>{money(p.price)}</td>
                    <td>{money(p.price * (i + 1))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card anim-scale">
          <h2>اطلاعات مشتری و پرداخت</h2>
          {(
            [
              ["مشتری", order.customer],
              ["موبایل", order.phone],
              ["شهر", order.city],
              ["آدرس", order.address || "—"],
              ["روش پرداخت", order.payment],
              ["کد رهگیری", order.trackingCode || "ثبت نشده"],
              ["هزینه ارسال", "رایگان"],
              ["مبلغ نهایی", money(order.total)],
            ] as [string, string][]
          ).map(([k, v]) => (
            <div key={k} className="set-row">
              <span className="mut">{k}</span>
              <span style={{ marginInlineStart: "auto" }}>{v}</span>
            </div>
          ))}
          {order.note && (
            <p className="hint" style={{ marginTop: 14 }}>
              یادداشت: {order.note}
            </p>
          )}
        </div>
      </div>
      <Toast msg={toast} />
    </>
  );
}
