"use client";
import { useState } from "react";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { fa, money, uid, type Coupon } from "@/lib/types";
import { Pill, Modal, Toast, useToast, PageHead, Field } from "@/components/ui";
import { JalaliDate } from "@/components/controls";
export default function Coupons() {
  const store = useStore();
  const [edit, setEdit] = useState<Coupon | null>(null);
  const [expire, setExpire] = useState("۲۹ اسفند ۱۴۰۵");
  const [toast, show] = useToast();
  const open = (c: Coupon | null) => {
    setEdit(c || ({} as Coupon));
    setExpire(c?.expire || "۲۹ اسفند ۱۴۰۵");
  };
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item: Coupon = {
      id: edit?.id || uid(),
      code: String(f.get("code")).toUpperCase(),
      desc: String(f.get("desc")),
      type: String(f.get("type")),
      value: Number(f.get("value")) || 0,
      minOrder: Number(f.get("minOrder")) || 0,
      used: edit?.used || 0,
      limit: Number(f.get("limit")) || 0,
      status: String(f.get("status")),
      expire,
    };
    if (edit && store.coupons.some((c) => c.id === edit.id)) await store.update("coupons", item);
    else await store.add("coupons", item);
    setEdit(null);
    show(edit?.id ? "کوپن ویرایش شد" : "کوپن ساخته شد");
  };
  return (
    <>
      <PageHead title="کوپن‌ها و تخفیف‌ها" sub="جشنواره بساز، فروش را چند برابر کن">
        <button
          className="btn gold"
          onClick={() => open(null)}
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          کوپن جدید
        </button>
      </PageHead>
      <div className="grid g3" style={{ marginTop: 22 }}>
        {store.coupons.map((c, i) => (
          <div
            key={c.id}
            className="card anim-scale"
            style={{ textAlign: "center", animationDelay: i * 70 + "ms" }}
          >
            <div
              style={{
                fontSize: 23,
                letterSpacing: 2,
                color: c.status === "فعال" ? "var(--gold)" : "var(--mut)",
              }}
              dir="ltr"
            >
              {c.code}
            </div>
            <p className="hint" style={{ margin: "8px 0 6px" }}>
              {c.desc}
            </p>
            <p className="mut small" style={{ marginBottom: 14 }}>
              {c.type === "درصدی" ? fa(c.value) + "٪ تخفیف" : money(c.value) + " تخفیف"}
              {c.minOrder ? " — حداقل سفارش " + money(c.minOrder) : ""}
            </p>
            <div className="bar">
              <i style={{ width: Math.min(100, (c.used / Math.max(1, c.limit)) * 100) + "%" }} />
            </div>
            <p className="mut small" style={{ margin: "12px 0" }}>
              {fa(c.used)} از {fa(c.limit)} استفاده — انقضا: {c.expire}
            </p>
            <div
              style={{
                display: "flex",
                gap: 8,
                justifyContent: "center",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <Pill s={c.status} />
              <button
                className="btn ghost sm"
                onClick={() => {
                  navigator.clipboard?.writeText(c.code);
                  show("کد " + c.code + " کپی شد");
                }}
              >
                <Copy size={14} strokeWidth={1.5} /> کپی
              </button>
              <button className="btn ghost sm" onClick={() => open(c)}>
                <Pencil size={14} strokeWidth={1.5} /> ویرایش
              </button>
              <button
                className="btn ghost sm"
                onClick={async () => {
                  if (confirm("کوپن " + c.code + " حذف شود؟")) {
                    await store.remove("coupons", c.id);
                    show("کوپن حذف شد");
                  }
                }}
              >
                <Trash2 size={14} strokeWidth={1.5} /> حذف
              </button>
            </div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal title={edit.id ? "ویرایش کوپن" : "کوپن جدید"} close={() => setEdit(null)} wide>
          <form onSubmit={save}>
            <div className="row">
              <Field label="کد تخفیف">
                <input
                  className="inp"
                  name="code"
                  required
                  dir="ltr"
                  placeholder="AFRA30"
                  defaultValue={edit.code || ""}
                />
              </Field>
              <Field label="توضیح">
                <input
                  className="inp"
                  name="desc"
                  required
                  placeholder="۳۰٪ تخفیف جشنواره"
                  defaultValue={edit.desc || ""}
                />
              </Field>
            </div>
            <div className="row">
              <Field label="نوع تخفیف">
                <select name="type" defaultValue={edit.type || "درصدی"}>
                  <option>درصدی</option>
                  <option>مبلغ ثابت</option>
                  <option>ارسال رایگان</option>
                </select>
              </Field>
              <Field label="مقدار تخفیف">
                <input className="inp" name="value" type="number" required defaultValue={edit.value ?? 20} />
              </Field>
              <Field label="حداقل سفارش (تومان)">
                <input className="inp" name="minOrder" type="number" defaultValue={edit.minOrder ?? 0} />
              </Field>
            </div>
            <div className="row">
              <Field label="سقف استفاده">
                <input className="inp" name="limit" type="number" required defaultValue={edit.limit ?? 500} />
              </Field>
              <Field label="وضعیت">
                <select name="status" defaultValue={edit.status || "فعال"}>
                  <option>فعال</option>
                  <option>غیرفعال</option>
                  <option>منقضی شده</option>
                </select>
              </Field>
            </div>
            <Field label="تاریخ انقضا (شمسی)">
              <JalaliDate value={expire} onChange={setExpire} />
            </Field>
            <button className="btn gold" style={{ width: "100%" }}>
              ذخیره کوپن
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
