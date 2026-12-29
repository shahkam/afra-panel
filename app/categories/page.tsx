"use client";
import { useState } from "react";
import {
  Shirt,
  Smartphone,
  House,
  Sparkles,
  TentTree,
  BookOpen,
  Package,
  Pencil,
  Plus,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { fa, money, uid, type Category } from "@/lib/types";
import { Modal, Toast, useToast, PageHead, Field, Pill } from "@/components/ui";
const ICONS: LucideIcon[] = [Shirt, Smartphone, House, Sparkles, TentTree, BookOpen];
export default function Categories() {
  const store = useStore();
  const [edit, setEdit] = useState<Category | null>(null);
  const [toast, show] = useToast();
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item: Category = {
      id: edit?.id || uid(),
      name: String(f.get("name")),
      slug: String(f.get("slug") || ""),
      description: String(f.get("description") || ""),
      count: edit?.count || 0,
      sales: edit?.sales || 0,
      status: String(f.get("status")),
      sort: Number(f.get("sort")) || 0,
    };
    if (edit && store.categories.some((c) => c.id === edit.id)) await store.update("categories", item);
    else await store.add("categories", item);
    setEdit(null);
    show(edit?.id ? "دسته‌بندی ویرایش شد" : "دسته‌بندی اضافه شد");
  };
  return (
    <>
      <PageHead title="دسته‌بندی‌ها" sub="سازماندهی محصولات فروشگاه">
        <button
          className="btn"
          onClick={() => setEdit({} as Category)}
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          دسته‌بندی جدید
        </button>
      </PageHead>
      <div className="grid g3" style={{ marginTop: 22 }}>
        {[...store.categories]
          .sort((a, b) => a.sort - b.sort)
          .map((c, i) => {
            const Icon = ICONS[i % ICONS.length] || Package;
            return (
              <div key={c.id} className="card anim-up" style={{ animationDelay: i * 70 + "ms" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div className="cat-ic">
                    <Icon size={27} strokeWidth={1.5} />
                  </div>
                  <Pill s={c.status} />
                </div>
                <h2 style={{ marginTop: 12 }}>{c.name}</h2>
                <p className="hint">{c.description || fa(c.count) + " محصول"}</p>
                <div className="bar">
                  <i style={{ width: Math.min(100, c.sales / 2600000) + "%" }} />
                </div>
                <p style={{ marginTop: 14 }}>
                  {fa(c.count)} محصول — فروش ماه: <span className="up">{money(c.sales)}</span>
                </p>
                <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                  <button className="btn ghost sm" onClick={() => setEdit(c)}>
                    <Pencil size={14} strokeWidth={1.5} /> ویرایش
                  </button>
                  <button
                    className="btn ghost sm"
                    onClick={async () => {
                      if (confirm("دسته «" + c.name + "» حذف شود؟")) {
                        await store.remove("categories", c.id);
                        show("دسته حذف شد");
                      }
                    }}
                  >
                    <Trash2 size={14} strokeWidth={1.5} /> حذف
                  </button>
                </div>
              </div>
            );
          })}
      </div>
      {edit && (
        <Modal title={edit.id ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"} close={() => setEdit(null)}>
          <form onSubmit={save}>
            <Field label="نام دسته">
              <input className="inp" name="name" required defaultValue={edit.name || ""} />
            </Field>
            <div className="row">
              <Field label="نامک">
                <input className="inp" name="slug" dir="ltr" defaultValue={edit.slug || ""} />
              </Field>
              <Field label="ترتیب نمایش">
                <input
                  className="inp"
                  name="sort"
                  type="number"
                  defaultValue={edit.sort ?? store.categories.length + 1}
                />
              </Field>
            </div>
            <Field label="توضیحات">
              <textarea className="inp" name="description" rows={2} defaultValue={edit.description || ""} />
            </Field>
            <Field label="وضعیت">
              <select name="status" defaultValue={edit.status || "فعال"}>
                <option>فعال</option>
                <option>غیرفعال</option>
              </select>
            </Field>
            <button className="btn" style={{ width: "100%" }}>
              ذخیره دسته‌بندی
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
