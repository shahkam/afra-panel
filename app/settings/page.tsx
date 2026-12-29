"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import type { ShopSettings } from "@/lib/types";
import { PageHead, Toast, useToast, Field } from "@/components/ui";
import { Switch, Tabs } from "@/components/controls";
export default function Settings() {
  const store = useStore();
  const [toast, show] = useToast();
  const [s, setS] = useState<ShopSettings>(store.settings);
  const [tab, setTab] = useState("فروشگاه");
  useEffect(() => {
    setS(store.settings);
  }, [store.ready]); // eslint-disable-line
  const set = (k: string, v: string | number | boolean) => setS((x) => ({ ...x, [k]: v }));
  const save = async () => {
    await store.saveSettings(s);
    show("تنظیمات فروشگاه ذخیره شد");
  };
  const sw = (k: string, label: string, desc: string) => (
    <Switch key={k} label={label} desc={desc} on={Boolean(s[k])} onChange={(v) => set(k, v)} />
  );
  return (
    <>
      <PageHead title="تنظیمات فروشگاه" sub="پیکربندی فروش، ارسال، پرداخت و اعلان‌ها">
        <button className="btn" onClick={save}>
          ذخیره همه تنظیمات
        </button>
      </PageHead>
      <div className="toolbar" style={{ marginTop: 22 }}>
        <Tabs tabs={["فروشگاه", "فروش و ارسال", "درگاه پرداخت", "اعلان‌ها"]} active={tab} onChange={setTab} />
      </div>
      {tab === "فروشگاه" && (
        <div className="card anim-slide" style={{ maxWidth: 760 }}>
          <h2>اطلاعات فروشگاه</h2>
          <p className="hint">مشخصات اصلی کسب‌وکار</p>
          <Field label="نام فروشگاه">
            <input
              className="inp"
              value={String(s.storeName || "")}
              onChange={(e) => set("storeName", e.target.value)}
            />
          </Field>
          <div className="row">
            <Field label="تلفن پشتیبانی">
              <input
                className="inp"
                dir="ltr"
                value={String(s.phone || "")}
                onChange={(e) => set("phone", e.target.value)}
              />
            </Field>
            <Field label="ایمیل">
              <input
                className="inp"
                dir="ltr"
                value={String(s.email || "")}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
          </div>
          <Field label="آدرس">
            <textarea
              className="inp"
              rows={2}
              value={String(s.address || "")}
              onChange={(e) => set("address", e.target.value)}
            />
          </Field>
          <button className="btn" onClick={save}>
            ذخیره تغییرات
          </button>
        </div>
      )}
      {tab === "فروش و ارسال" && (
        <div className="card anim-up" style={{ maxWidth: 760 }}>
          <h2>فروش و ارسال</h2>
          <p className="hint">قوانین سفارش‌گیری</p>
          {sw("storeActive", "فروشگاه فعال", "مشتریان می‌توانند سفارش ثبت کنند")}
          {sw("freeShipping", "ارسال رایگان بالای ۵۰۰ هزار تومان", "برای تشویق خرید بیشتر")}
          {sw("cod", "پرداخت در محل", "پرداخت هنگام تحویل کالا")}
          {sw("returns", "امکان مرجوعی ۷ روزه", "بازگشت بدون قید و شرط کالا")}
          <div className="row" style={{ marginTop: 16 }}>
            <Field label="هزینه ارسال (تومان)">
              <input
                className="inp"
                type="number"
                value={Number(s.shippingCost || 0)}
                onChange={(e) => set("shippingCost", Number(e.target.value))}
              />
            </Field>
            <Field label="حداقل سفارش (تومان)">
              <input
                className="inp"
                type="number"
                value={Number(s.minOrder || 0)}
                onChange={(e) => set("minOrder", Number(e.target.value))}
              />
            </Field>
          </div>
          <button className="btn" onClick={save}>
            ذخیره تغییرات
          </button>
        </div>
      )}
      {tab === "درگاه پرداخت" && (
        <div className="card anim-scale" style={{ maxWidth: 760 }}>
          <h2>درگاه پرداخت</h2>
          <p className="hint">اتصال به درگاه‌های بانکی</p>
          {sw("zarinpal", "درگاه زرین‌پال", "پرداخت آنلاین اصلی")}
          {sw("zibal", "درگاه زیبال", "درگاه پشتیبان")}
          {sw("autoSettle", "تسویه خودکار روزانه", "واریز خودکار به حساب فروشگاه")}
          <button className="btn" style={{ marginTop: 16 }} onClick={save}>
            ذخیره تغییرات
          </button>
        </div>
      )}
      {tab === "اعلان‌ها" && (
        <div className="card anim-slide" style={{ maxWidth: 760 }}>
          <h2>اعلان‌ها</h2>
          <p className="hint">چطور از اتفاق‌های فروشگاه باخبر شوی</p>
          {sw("smsOrder", "پیامک سفارش جدید", "ارسال SMS به مدیر")}
          {sw("dailyReport", "ایمیل گزارش روزانه", "خلاصه فروش هر شب")}
          {sw("lowStockAlert", "هشدار اتمام موجودی", "وقتی موجودی زیر آستانه هشدار شد")}
          {sw("ticketAlert", "اعلان تیکت پشتیبانی", "پیام جدید مشتری")}
          <button className="btn" style={{ marginTop: 16 }} onClick={save}>
            ذخیره تغییرات
          </button>
        </div>
      )}
      <Toast msg={toast} />
    </>
  );
}
