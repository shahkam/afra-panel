"use client";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { fa, money, uid, type Customer } from "@/lib/types";
import {
  Pill,
  Pager,
  PageHead,
  Stat,
  Modal,
  Field,
  Toast,
  useToast,
  SortTh,
  useSort,
  exportCsv,
} from "@/components/ui";
const PER = 7;
export default function Customers() {
  const store = useStore();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [edit, setEdit] = useState<Customer | null>(null);
  const [toast, show] = useToast();
  const list = useMemo(
    () => store.customers.filter((c) => c.name.includes(q) || c.phone.includes(q) || c.email.includes(q)),
    [store.customers, q],
  );
  const { sorted, sort, setSort } = useSort(list);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item: Customer = {
      id: edit?.id || uid(),
      name: String(f.get("name")),
      phone: String(f.get("phone")),
      email: String(f.get("email") || ""),
      city: String(f.get("city") || ""),
      address: String(f.get("address") || ""),
      level: String(f.get("level")),
      status: String(f.get("status")),
      note: String(f.get("note") || ""),
      orders: edit?.orders || 0,
      total: edit?.total || 0,
      last: edit?.last || "امروز",
    };
    if (edit && store.customers.some((c) => c.id === edit.id)) await store.update("customers", item);
    else await store.add("customers", item);
    setEdit(null);
    show(edit?.id ? "مشتری ویرایش شد" : "مشتری اضافه شد");
  };
  return (
    <>
      <PageHead title="مشتریان فروشگاه" sub="مشتری وفادار را بشناس و نگهش دار">
        <button
          className="btn ghost"
          onClick={() => {
            exportCsv(
              "afra-customers.csv",
              store.customers.map((c) => ({
                نام: c.name,
                موبایل: c.phone,
                ایمیل: c.email,
                شهر: c.city,
                سفارش: c.orders,
                مجموع_خرید: c.total,
                سطح: c.level,
              })),
            );
            show("خروجی مشتریان دانلود شد");
          }}
        >
          خروجی اکسل
        </button>
        <button
          className="btn"
          onClick={() => setEdit({} as Customer)}
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          مشتری جدید
        </button>
      </PageHead>
      <div className="grid g4" style={{ margin: "24px 0 18px" }}>
        <Stat label="کل مشتریان" value={fa(store.customers.length) + " نفر"} sub="ثبت‌نام‌شده در فروشگاه" />
        <Stat
          label="مشتری طلایی"
          value={fa(store.customers.filter((c) => c.level === "طلایی").length) + " نفر"}
          sub="وفادارترین مشتریان"
          color="#f5b041"
          delay={70}
        />
        <Stat
          label="مجموع خرید مشتریان"
          value={fa(Math.round(store.customers.reduce((s, c) => s + c.total, 0) / 1000000)) + " میلیون"}
          sub="تومان در کل دوره"
          color="#60a5fa"
          delay={140}
        />
        <Stat label="نرخ خرید مجدد" value={"٪" + fa(38)} sub="از کل مشتریان فعال" delay={210} />
      </div>
      <div className="toolbar">
        <div className="search" style={{ display: "flex" }}>
          <Search size={19} strokeWidth={1.5} />
          <input
            placeholder="جستجوی نام، موبایل یا ایمیل…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
      </div>
      <div className="card tbl-wrap anim-up">
        <table>
          <thead>
            <tr>
              <SortTh label="مشتری" k="name" sort={sort} setSort={setSort} />
              <th>موبایل</th>
              <th>شهر</th>
              <SortTh label="سفارش" k="orders" sort={sort} setSort={setSort} />
              <SortTh label="مجموع خرید" k="total" sort={sort} setSort={setSort} />
              <th>آخرین خرید</th>
              <th>سطح</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {sorted.slice(page * PER, page * PER + PER).map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="prod">
                    <div className="avatar">{c.name[0]}</div>
                    <div>
                      {c.name}
                      <div className="mut small" dir="ltr" style={{ textAlign: "right" }}>
                        {c.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td dir="ltr" style={{ textAlign: "right" }}>
                  {c.phone}
                </td>
                <td>{c.city}</td>
                <td>{fa(c.orders)} سفارش</td>
                <td>{money(c.total)}</td>
                <td className="mut">{c.last}</td>
                <td>
                  <Pill s={c.level} />
                </td>
                <td>
                  <button className="btn ghost sm" onClick={() => setEdit(c)}>
                    <Pencil size={14} strokeWidth={1.5} /> ویرایش
                  </button>{" "}
                  <button
                    className="btn ghost sm"
                    onClick={async () => {
                      if (confirm("مشتری «" + c.name + "» حذف شود؟")) {
                        await store.remove("customers", c.id);
                        show("مشتری حذف شد");
                      }
                    }}
                  >
                    <Trash2 size={14} strokeWidth={1.5} /> حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pager page={page} pages={Math.ceil(list.length / PER)} set={setPage} />
      </div>
      {edit && (
        <Modal title={edit.id ? "ویرایش مشتری" : "مشتری جدید"} close={() => setEdit(null)} wide>
          <form onSubmit={save}>
            <div className="row">
              <Field label="نام و نام خانوادگی">
                <input className="inp" name="name" required defaultValue={edit.name || ""} />
              </Field>
              <Field label="موبایل">
                <input className="inp" name="phone" required dir="ltr" defaultValue={edit.phone || ""} />
              </Field>
            </div>
            <div className="row">
              <Field label="ایمیل">
                <input className="inp" name="email" type="email" dir="ltr" defaultValue={edit.email || ""} />
              </Field>
              <Field label="شهر">
                <input className="inp" name="city" defaultValue={edit.city || ""} />
              </Field>
            </div>
            <Field label="آدرس">
              <textarea className="inp" name="address" rows={2} defaultValue={edit.address || ""} />
            </Field>
            <div className="row">
              <Field label="سطح وفاداری">
                <select name="level" defaultValue={edit.level || "برنزی"}>
                  <option>طلایی</option>
                  <option>نقره‌ای</option>
                  <option>برنزی</option>
                </select>
              </Field>
              <Field label="وضعیت">
                <select name="status" defaultValue={edit.status || "فعال"}>
                  <option>فعال</option>
                  <option>غیرفعال</option>
                </select>
              </Field>
            </div>
            <Field label="یادداشت">
              <textarea className="inp" name="note" rows={2} defaultValue={edit.note || ""} />
            </Field>
            <button className="btn" style={{ width: "100%" }}>
              ذخیره مشتری
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
