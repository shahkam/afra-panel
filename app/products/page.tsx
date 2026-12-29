"use client";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { fa, money } from "@/lib/types";
import { Pill, Pager, Toast, useToast, PageHead, SortTh, useSort, exportCsv } from "@/components/ui";
const PER = 6;
function Products() {
  const sp = useSearchParams();
  const store = useStore();
  const [q, setQ] = useState(sp.get("q") || "");
  const [cat, setCat] = useState("همه");
  const [page, setPage] = useState(0);
  const [toast, show] = useToast();
  const filtered = useMemo(
    () =>
      store.products.filter(
        (p) =>
          (cat === "همه" || p.category === cat) &&
          (p.name.includes(q) || p.sku.toLowerCase().includes(q.toLowerCase())),
      ),
    [store.products, q, cat],
  );
  const { sorted, sort, setSort } = useSort(filtered);
  const pages = Math.ceil(filtered.length / PER);
  return (
    <>
      <PageHead title="محصولات" sub={fa(store.products.length) + " محصول در فروشگاه"}>
        <button
          className="btn ghost"
          onClick={() => {
            exportCsv(
              "afra-products.csv",
              store.products.map((p) => ({
                نام: p.name,
                SKU: p.sku,
                دسته: p.category,
                قیمت: p.price,
                موجودی: p.stock,
                وضعیت: p.status,
              })),
            );
            show("خروجی محصولات دانلود شد");
          }}
        >
          خروجی اکسل
        </button>
        <Link
          href="/products/new"
          className="btn"
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          محصول جدید
        </Link>
      </PageHead>
      <div className="toolbar" style={{ marginTop: 22 }}>
        <div className="search" style={{ display: "flex" }}>
          <Search size={19} strokeWidth={1.5} />
          <input
            placeholder="جستجوی نام یا SKU…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
        {["همه", ...store.categories.map((c) => c.name)].map((c) => (
          <button
            key={c}
            className={"chip" + (cat === c ? " on" : "")}
            onClick={() => {
              setCat(c);
              setPage(0);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="card tbl-wrap anim-up">
        <table>
          <thead>
            <tr>
              <SortTh label="محصول" k="name" sort={sort} setSort={setSort} />
              <th>دسته</th>
              <SortTh label="قیمت" k="price" sort={sort} setSort={setSort} />
              <SortTh label="موجودی" k="stock" sort={sort} setSort={setSort} />
              <SortTh label="فروش" k="sold" sort={sort} setSort={setSort} />
              <th>وضعیت</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {sorted.slice(page * PER, page * PER + PER).map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="prod">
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
                    <div>
                      <Link href={`/products/${p.id}/edit`}>{p.name}</Link>
                      <div className="mut small">{p.sku}</div>
                    </div>
                  </div>
                </td>
                <td>{p.category}</td>
                <td>{money(p.price)}</td>
                <td
                  style={{
                    color:
                      p.stock === 0
                        ? "var(--red)"
                        : p.stock <= (p.lowStockThreshold || 10)
                          ? "var(--gold)"
                          : undefined,
                  }}
                >
                  {fa(p.stock)}
                </td>
                <td>{fa(p.sold)}</td>
                <td>
                  <button
                    className="chip"
                    title="تغییر وضعیت"
                    onClick={async () => {
                      const next = p.status === "فعال" ? "پیش‌نویس" : "فعال";
                      await store.update("products", { ...p, status: next });
                      show("وضعیت «" + p.name + "» به " + next + " تغییر کرد");
                    }}
                  >
                    <Pill s={p.status} />
                  </button>
                </td>
                <td>
                  <Link
                    href={`/products/${p.id}/edit`}
                    className="btn ghost sm"
                    style={{ display: "inline-flex", gap: 5, alignItems: "center" }}
                  >
                    <Pencil size={14} strokeWidth={1.5} />
                    ویرایش
                  </Link>{" "}
                  <button
                    className="btn ghost sm"
                    onClick={async () => {
                      if (confirm("محصول «" + p.name + "» حذف شود؟")) {
                        await store.remove("products", p.id);
                        show("محصول حذف شد");
                      }
                    }}
                  >
                    <Trash2 size={14} strokeWidth={1.5} /> حذف
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="mut" style={{ textAlign: "center", padding: 34 }}>
                  محصولی پیدا نشد
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pager page={page} pages={pages} set={setPage} />
      </div>
      <Toast msg={toast} />
    </>
  );
}
export default function Page() {
  return (
    <Suspense>
      <Products />
    </Suspense>
  );
}
