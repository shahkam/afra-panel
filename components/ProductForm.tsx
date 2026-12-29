"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Images,
  Info,
  ListChecks,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { fa, money, uid, type Attribute, type Product, type Variant } from "@/lib/types";
import { Field, PageHead, Toast, useToast } from "./ui";
import { RichEditor, Select, Switch, Tabs, Uploader } from "./controls";

const empty = (cat: string): Product => ({
  id: uid(),
  name: "",
  slug: "",
  sku: "",
  barcode: "",
  category: cat,
  brand: "اَفرا",
  price: 0,
  comparePrice: 0,
  cost: 0,
  stock: 0,
  lowStockThreshold: 10,
  sold: 0,
  status: "پیش‌نویس",
  images: [],
  shortDescription: "",
  description: "",
  tags: [],
  attributes: [],
  variants: [],
  weight: 0,
  dimensions: "",
  shippingClass: "معمولی",
  freeShipping: false,
  featured: false,
  seoTitle: "",
  seoDescription: "",
  warehouse: "انبار مرکزی",
});
export default function ProductForm({ existing }: { existing?: Product }) {
  const store = useStore();
  const router = useRouter();
  const [toast, show] = useToast();
  const [p, setP] = useState<Product>(existing || empty(store.categories[0]?.name || ""));
  const [tab, setTab] = useState("مشخصات اصلی");
  const [tag, setTag] = useState("");
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const num = (v: string) => Number(v.replace(/[^\d]/g, "")) || 0;
  const discount =
    p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
  const save = async (status?: Product["status"]) => {
    if (!p.name.trim() || !p.sku.trim() || !p.price) {
      show("نام، SKU و قیمت محصول الزامی است");
      setTab("مشخصات اصلی");
      return;
    }
    setSaving(true);
    const item: Product = {
      ...p,
      status: status || p.status,
      slug: p.slug || p.sku.toLowerCase().replace(/\s+/g, "-"),
    };
    try {
      if (existing) await store.update("products", item);
      else await store.add("products", item);
      show(existing ? "محصول ویرایش و ذخیره شد" : "محصول ساخته شد");
      setTimeout(() => router.push("/products"), 650);
    } catch {
      show("ذخیره ناموفق بود؛ خطا را بالای صفحه ببینید");
      setSaving(false);
    }
  };
  const variantRow = (v: Variant, i: number) => (
    <div className="var-row" key={v.id}>
      <Field label="عنوان تنوع">
        <input
          className="inp"
          value={v.title}
          placeholder="مثلاً مشکی — سایز ۴۲"
          onChange={(e) =>
            set(
              "variants",
              p.variants.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)),
            )
          }
        />
      </Field>
      <Field label="SKU تنوع">
        <input
          className="inp"
          dir="ltr"
          value={v.sku}
          onChange={(e) =>
            set(
              "variants",
              p.variants.map((x, j) => (j === i ? { ...x, sku: e.target.value } : x)),
            )
          }
        />
      </Field>
      <Field label="قیمت (تومان)">
        <input
          className="inp"
          inputMode="numeric"
          value={v.price || ""}
          onChange={(e) =>
            set(
              "variants",
              p.variants.map((x, j) => (j === i ? { ...x, price: num(e.target.value) } : x)),
            )
          }
        />
      </Field>
      <Field label="موجودی">
        <input
          className="inp"
          inputMode="numeric"
          value={v.stock}
          onChange={(e) =>
            set(
              "variants",
              p.variants.map((x, j) => (j === i ? { ...x, stock: num(e.target.value) } : x)),
            )
          }
        />
      </Field>
      <button
        type="button"
        className="icon-btn sm-icon"
        title="حذف تنوع"
        onClick={() =>
          set(
            "variants",
            p.variants.filter((_, j) => j !== i),
          )
        }
      >
        <Trash2 size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
  const attrRow = (a: Attribute, i: number) => (
    <div className="row" key={a.id} style={{ alignItems: "end", marginBottom: 10 }}>
      <Field label="نام ویژگی">
        <input
          className="inp"
          value={a.name}
          placeholder="مثلاً جنس"
          onChange={(e) =>
            set(
              "attributes",
              p.attributes.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)),
            )
          }
        />
      </Field>
      <Field label="مقدار">
        <input
          className="inp"
          value={a.value}
          placeholder="مثلاً چرم طبیعی"
          onChange={(e) =>
            set(
              "attributes",
              p.attributes.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)),
            )
          }
        />
      </Field>
      <button
        type="button"
        className="icon-btn sm-icon"
        style={{ flex: "0 0 auto", marginBottom: 16 }}
        title="حذف ویژگی"
        onClick={() =>
          set(
            "attributes",
            p.attributes.filter((_, j) => j !== i),
          )
        }
      >
        <Trash2 size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
  return (
    <>
      <Link href="/products" className="up" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <ArrowRight size={17} strokeWidth={1.5} />
        بازگشت به محصولات
      </Link>
      <div style={{ height: 12 }} />
      <PageHead
        title={existing ? "ویرایش محصول" : "ساخت محصول جدید"}
        sub={existing ? p.name : "همه مشخصات محصول را کامل کنید؛ هر بخش قابل ویرایش است"}
      >
        <button className="btn ghost" disabled={saving} onClick={() => save("پیش‌نویس")}>
          ذخیره پیش‌نویس
        </button>
        <button className="btn" disabled={saving} onClick={() => save("فعال")}>
          {saving ? "در حال ذخیره…" : existing ? "ذخیره تغییرات" : "انتشار محصول"}
        </button>
      </PageHead>
      <div className="toolbar" style={{ marginTop: 20 }}>
        <Tabs
          tabs={["مشخصات اصلی", "تصاویر و توضیحات", "ویژگی و تنوع", "ارسال و سئو"]}
          active={tab}
          onChange={setTab}
        />
      </div>
      <div className="form-grid">
        <div>
          {tab === "مشخصات اصلی" && (
            <>
              <div className="card form-sec anim-slide">
                <h2>
                  <Info size={19} strokeWidth={1.5} />
                  مشخصات اصلی
                </h2>
                <p className="hint">نام، کد و دسته‌بندی محصول</p>
                <Field label="نام محصول *">
                  <input
                    className="inp"
                    value={p.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="نام کامل محصول"
                  />
                </Field>
                <div className="row">
                  <Field label="نامک (Slug)">
                    <input
                      className="inp"
                      dir="ltr"
                      value={p.slug}
                      onChange={(e) => set("slug", e.target.value)}
                      placeholder="product-slug"
                    />
                  </Field>
                  <Field label="برند">
                    <input
                      className="inp"
                      value={p.brand || ""}
                      onChange={(e) => set("brand", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="row">
                  <Field label="SKU *">
                    <input
                      className="inp"
                      dir="ltr"
                      value={p.sku}
                      onChange={(e) => set("sku", e.target.value)}
                      placeholder="AFR-XX-000"
                    />
                  </Field>
                  <Field label="بارکد">
                    <input
                      className="inp"
                      dir="ltr"
                      value={p.barcode || ""}
                      onChange={(e) => set("barcode", e.target.value)}
                    />
                  </Field>
                  <Field label="دسته‌بندی">
                    <Select
                      value={p.category}
                      onChange={(v) => set("category", v)}
                      options={store.categories.map((c) => c.name)}
                    />
                  </Field>
                </div>
                <Field label="برچسب‌ها">
                  <div className="tag-row" style={{ marginBottom: 10 }}>
                    {p.tags.map((t) => (
                      <span className="tag" key={t}>
                        {t}
                        <button
                          type="button"
                          onClick={() =>
                            set(
                              "tags",
                              p.tags.filter((x) => x !== t),
                            )
                          }
                        >
                          <Trash2 size={13} strokeWidth={1.5} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="row">
                    <input
                      className="inp"
                      value={tag}
                      placeholder="برچسب جدید…"
                      onChange={(e) => setTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (tag.trim()) {
                            set("tags", [...p.tags, tag.trim()]);
                            setTag("");
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn ghost"
                      style={{ flex: "0 0 auto" }}
                      onClick={() => {
                        if (tag.trim()) {
                          set("tags", [...p.tags, tag.trim()]);
                          setTag("");
                        }
                      }}
                    >
                      افزودن برچسب
                    </button>
                  </div>
                </Field>
              </div>
              <div className="card form-sec anim-up">
                <h2>
                  <Wallet size={19} strokeWidth={1.5} />
                  قیمت و موجودی
                </h2>
                <p className="hint">قیمت فروش، تخفیف و انبار</p>
                <div className="row">
                  <Field label="قیمت فروش (تومان) *">
                    <input
                      className="inp"
                      inputMode="numeric"
                      value={p.price || ""}
                      onChange={(e) => set("price", num(e.target.value))}
                    />
                  </Field>
                  <Field label="قیمت قبل از تخفیف">
                    <input
                      className="inp"
                      inputMode="numeric"
                      value={p.comparePrice || ""}
                      onChange={(e) => set("comparePrice", num(e.target.value))}
                    />
                  </Field>
                  <Field label="قیمت تمام‌شده">
                    <input
                      className="inp"
                      inputMode="numeric"
                      value={p.cost || ""}
                      onChange={(e) => set("cost", num(e.target.value))}
                    />
                  </Field>
                </div>
                {discount > 0 && (
                  <p className="hint">
                    تخفیف فعلی: <span className="up">{fa(discount)}٪</span> — قیمت نهایی {money(p.price)}
                  </p>
                )}
                <div className="row">
                  <Field label="موجودی انبار">
                    <input
                      className="inp"
                      inputMode="numeric"
                      value={p.stock}
                      onChange={(e) => set("stock", num(e.target.value))}
                    />
                  </Field>
                  <Field label="آستانه هشدار موجودی">
                    <input
                      className="inp"
                      inputMode="numeric"
                      value={p.lowStockThreshold || 0}
                      onChange={(e) => set("lowStockThreshold", num(e.target.value))}
                    />
                  </Field>
                  <Field label="انبار">
                    <Select
                      value={p.warehouse || "انبار مرکزی"}
                      onChange={(v) => set("warehouse", v)}
                      options={["انبار مرکزی", "انبار شیراز", "انبار تهران"]}
                    />
                  </Field>
                </div>
              </div>
            </>
          )}
          {tab === "تصاویر و توضیحات" && (
            <>
              <div className="card form-sec anim-scale">
                <h2>
                  <Images size={19} strokeWidth={1.5} />
                  گالری تصاویر
                </h2>
                <p className="hint">تصاویر محصول را آپلود و مرتب کنید</p>
                <Uploader images={p.images} onChange={(imgs) => set("images", imgs)} />
              </div>
              <div className="card form-sec anim-up">
                <h2>
                  <Info size={19} strokeWidth={1.5} />
                  توضیحات
                </h2>
                <p className="hint">توضیح کوتاه و کامل محصول</p>
                <Field label="توضیح کوتاه">
                  <textarea
                    className="inp"
                    rows={2}
                    value={p.shortDescription || ""}
                    onChange={(e) => set("shortDescription", e.target.value)}
                  />
                </Field>
                <Field label="توضیح کامل">
                  <RichEditor
                    value={p.description || ""}
                    onChange={(v) => set("description", v)}
                    placeholder="توضیح کامل محصول، مزایا و نحوه استفاده…"
                  />
                </Field>
              </div>
            </>
          )}
          {tab === "ویژگی و تنوع" && (
            <>
              <div className="card form-sec anim-slide">
                <h2>
                  <ListChecks size={19} strokeWidth={1.5} />
                  ویژگی‌های محصول
                </h2>
                <p className="hint">مشخصات فنی قابل نمایش در صفحه محصول</p>
                {p.attributes.map(attrRow)}
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() =>
                    set("attributes", [...p.attributes, { id: String(uid()), name: "", value: "" }])
                  }
                >
                  <Plus size={16} strokeWidth={1.5} /> افزودن ویژگی
                </button>
              </div>
              <div className="card form-sec anim-up">
                <h2>
                  <Sparkles size={19} strokeWidth={1.5} />
                  تنوع‌ها
                </h2>
                <p className="hint">رنگ، سایز یا مدل با قیمت و موجودی جدا</p>
                {p.variants.map(variantRow)}
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() =>
                    set("variants", [
                      ...p.variants,
                      {
                        id: String(uid()),
                        title: "",
                        sku: p.sku + "-V" + (p.variants.length + 1),
                        price: p.price,
                        stock: 0,
                      },
                    ])
                  }
                >
                  <Plus size={16} strokeWidth={1.5} /> افزودن تنوع
                </button>
              </div>
            </>
          )}
          {tab === "ارسال و سئو" && (
            <>
              <div className="card form-sec anim-slide">
                <h2>
                  <Truck size={19} strokeWidth={1.5} />
                  ارسال
                </h2>
                <p className="hint">وزن، ابعاد و کلاس ارسال</p>
                <div className="row">
                  <Field label="وزن (گرم)">
                    <input
                      className="inp"
                      inputMode="numeric"
                      value={p.weight || ""}
                      onChange={(e) => set("weight", num(e.target.value))}
                    />
                  </Field>
                  <Field label="ابعاد (سانتی‌متر)">
                    <input
                      className="inp"
                      dir="ltr"
                      value={p.dimensions || ""}
                      placeholder="30×20×10"
                      onChange={(e) => set("dimensions", e.target.value)}
                    />
                  </Field>
                  <Field label="کلاس ارسال">
                    <Select
                      value={p.shippingClass || "معمولی"}
                      onChange={(v) => set("shippingClass", v)}
                      options={["معمولی", "سنگین", "شکننده", "سردخانه‌ای"]}
                    />
                  </Field>
                </div>
                <Switch
                  label="ارسال رایگان این محصول"
                  desc="هزینه ارسال برای این محصول صفر می‌شود"
                  on={Boolean(p.freeShipping)}
                  onChange={(v) => set("freeShipping", v)}
                />
              </div>
              <div className="card form-sec anim-up">
                <h2>
                  <Search size={19} strokeWidth={1.5} />
                  سئو
                </h2>
                <p className="hint">نمایش محصول در نتایج گوگل</p>
                <Field label="عنوان سئو">
                  <input
                    className="inp"
                    value={p.seoTitle || ""}
                    onChange={(e) => set("seoTitle", e.target.value)}
                  />
                </Field>
                <Field label="توضیح متا">
                  <textarea
                    className="inp"
                    rows={3}
                    value={p.seoDescription || ""}
                    onChange={(e) => set("seoDescription", e.target.value)}
                  />
                </Field>
                <div className="card" style={{ background: "var(--card2)", padding: 16 }}>
                  <div className="mut small" dir="ltr" style={{ textAlign: "left" }}>
                    afra.shop/product/{p.slug || "…"}
                  </div>
                  <div style={{ color: "var(--blue)", fontSize: 16, margin: "4px 0" }}>
                    {p.seoTitle || p.name || "عنوان محصول"}
                  </div>
                  <div className="mut small">
                    {p.seoDescription || p.shortDescription || "توضیح متای محصول اینجا نمایش داده می‌شود."}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        <aside>
          <div className="card form-sec anim-scale">
            <h2>انتشار</h2>
            <p className="hint">وضعیت و نمایش محصول</p>
            <Field label="وضعیت">
              <Select
                value={p.status}
                onChange={(v) => set("status", v as Product["status"])}
                options={["فعال", "پیش‌نویس", "ناموجود", "بایگانی"]}
              />
            </Field>
            <Switch
              label="محصول ویژه"
              desc="نمایش در بخش ویژه فروشگاه"
              on={Boolean(p.featured)}
              onChange={(v) => set("featured", v)}
            />
            <button
              className="btn"
              style={{ width: "100%", marginTop: 16 }}
              disabled={saving}
              onClick={() => save()}
            >
              {saving ? "در حال ذخیره…" : "ذخیره محصول"}
            </button>
          </div>
          <div className="card form-sec anim-up">
            <h2>پیش‌نمایش</h2>
            <p className="hint">نمای کارت محصول در فروشگاه</p>
            <div className="prod">
              <div className="thumb" style={{ width: 64, height: 64 }}>
                {p.images[0] ? (
                  <img
                    src={p.images[0]}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16 }}
                  />
                ) : (
                  <Images size={26} strokeWidth={1.5} />
                )}
              </div>
              <div>
                <div>{p.name || "نام محصول"}</div>
                <div className="mut small">
                  {p.category} — {p.sku || "SKU"}
                </div>
                <div className="up">
                  {p.price ? money(p.price) : "قیمت تعیین نشده"}
                  {discount > 0 && <span className="mut"> — {fa(discount)}٪ تخفیف</span>}
                </div>
              </div>
            </div>
            <div className="set-row" style={{ marginTop: 12 }}>
              <span className="mut">موجودی</span>
              <span style={{ marginInlineStart: "auto" }}>{fa(p.stock)} عدد</span>
            </div>
            <div className="set-row">
              <span className="mut">تنوع‌ها</span>
              <span style={{ marginInlineStart: "auto" }}>{fa(p.variants.length)}</span>
            </div>
            <div className="set-row">
              <span className="mut">تصاویر</span>
              <span style={{ marginInlineStart: "auto" }}>{fa(p.images.length)}</span>
            </div>
          </div>
        </aside>
      </div>
      <Toast msg={toast} />
    </>
  );
}
