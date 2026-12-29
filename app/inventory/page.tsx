"use client";
import { Package, Pencil, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { fa, type Product } from "@/lib/types";
import { Toast, useToast, PageHead, Stat, Modal, Field, SortTh, useSort } from "@/components/ui";
export default function Inventory() {
  const store = useStore();
  const [toast, show] = useToast();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("همه");
  const [edit, setEdit] = useState<Product | null>(null);
  const adjust = async (p: Product, d: number) => {
    const stock = Math.max(0, p.stock + d);
    await store.update("products", {
      ...p,
      stock,
      status: stock === 0 ? "ناموجود" : p.status === "ناموجود" ? "فعال" : p.status,
    });
    show("موجودی «" + p.name + "» به " + fa(stock) + " عدد رسید");
  };
  const list = useMemo(
    () =>
      store.products.filter(
        (p) =>
          (p.name.includes(q) || p.sku.toLowerCase().includes(q.toLowerCase())) &&
          (filter === "همه" ||
            (filter === "رو به اتمام"
              ? p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)
              : p.stock === 0)),
      ),
    [store.products, q, filter],
  );
  const { sorted, sort, setSort } = useSort(list);
  const low = store.products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10));
  return (
    <>
      <PageHead title="انبار و موجودی" sub="موجودی را لحظه‌ای کنترل کن، فروش از دست نده" />
      <div className="grid g3" style={{ margin: "24px 0 18px" }}>
        <Stat
          label="کل اقلام انبار"
          value={fa(store.products.reduce((s, p) => s + p.stock, 0))}
          sub="عدد در انبارها"
        />
        <Stat
          label="رو به اتمام"
          value={fa(low.length) + " محصول"}
          sub="زیر آستانه هشدار موجودی"
          color="#f5b041"
          delay={70}
        />
        <Stat
          label="ناموجود"
          value={fa(store.products.filter((p) => p.stock === 0).length) + " محصول"}
          sub="نیازمند تأمین فوری"
          color="#f87171"
          delay={140}
        />
      </div>
      <div className="toolbar">
        <div className="search" style={{ display: "flex" }}>
          <Search size={19} strokeWidth={1.5} />
          <input placeholder="جستجوی محصول یا SKU…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {["همه", "رو به اتمام", "ناموجود"].map((f) => (
          <button key={f} className={"chip" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="card tbl-wrap anim-up">
        <table>
          <thead>
            <tr>
              <SortTh label="محصول" k="name" sort={sort} setSort={setSort} />
              <th>SKU</th>
              <th>انبار</th>
              <SortTh label="موجودی" k="stock" sort={sort} setSort={setSort} />
              <th>سطح موجودی</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="prod">
                    <div className="thumb">
                      <Package size={24} strokeWidth={1.5} />
                    </div>
                    <div>
                      <Link href={`/products/${p.id}/edit`}>{p.name}</Link>
                      <div className="mut small">آستانه هشدار: {fa(p.lowStockThreshold || 10)}</div>
                    </div>
                  </div>
                </td>
                <td className="mut">{p.sku}</td>
                <td>{p.warehouse || "انبار مرکزی"}</td>
                <td
                  style={{
                    color:
                      p.stock === 0
                        ? "var(--red)"
                        : p.stock <= (p.lowStockThreshold || 10)
                          ? "var(--gold)"
                          : "var(--accent-text)",
                  }}
                >
                  {fa(p.stock)} عدد
                </td>
                <td style={{ minWidth: 150 }}>
                  <div className="bar">
                    <i style={{ width: Math.min(100, p.stock * 1.6) + "%" }} />
                  </div>
                </td>
                <td>
                  <button className="btn ghost sm" onClick={() => adjust(p, -1)}>
                    −
                  </button>{" "}
                  <button className="btn ghost sm" onClick={() => adjust(p, 1)}>
                    +
                  </button>{" "}
                  <button className="btn ghost sm" onClick={() => adjust(p, 20)}>
                    +۲۰ تأمین
                  </button>{" "}
                  <button className="btn ghost sm" onClick={() => setEdit(p)}>
                    <Pencil size={14} strokeWidth={1.5} /> ویرایش
                  </button>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="mut" style={{ textAlign: "center", padding: 34 }}>
                  موردی پیدا نشد
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title={"ویرایش موجودی — " + edit.name} close={() => setEdit(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const stock = Number(f.get("stock")) || 0;
              await store.update("products", {
                ...edit,
                stock,
                lowStockThreshold: Number(f.get("threshold")) || 0,
                warehouse: String(f.get("warehouse")),
                status: stock === 0 ? "ناموجود" : edit.status === "ناموجود" ? "فعال" : edit.status,
              });
              setEdit(null);
              show("موجودی ذخیره شد");
            }}
          >
            <div className="row">
              <Field label="موجودی (عدد)">
                <input className="inp" name="stock" type="number" required defaultValue={edit.stock} />
              </Field>
              <Field label="آستانه هشدار">
                <input
                  className="inp"
                  name="threshold"
                  type="number"
                  defaultValue={edit.lowStockThreshold || 10}
                />
              </Field>
            </div>
            <Field label="انبار">
              <select name="warehouse" defaultValue={edit.warehouse || "انبار مرکزی"}>
                <option>انبار مرکزی</option>
                <option>انبار شیراز</option>
                <option>انبار تهران</option>
              </select>
            </Field>
            <button className="btn" style={{ width: "100%" }}>
              ذخیره موجودی
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
