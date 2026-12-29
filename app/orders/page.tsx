"use client";
import { Eye, Pencil, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { fa, money, type Order } from "@/lib/types";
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
const PER = 7,
  FILTERS = ["همه", "در انتظار پرداخت", "در حال پردازش", "ارسال شده", "تحویل داده شده", "لغو شده"];
export default function Orders() {
  const store = useStore();
  const [f, setF] = useState("همه");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [edit, setEdit] = useState<Order | null>(null);
  const [toast, show] = useToast();
  const list = useMemo(
    () =>
      store.orders.filter(
        (o) =>
          (f === "همه" || o.status === f) &&
          (o.customer.includes(q) || o.id.includes(q.toUpperCase()) || o.phone.includes(q)),
      ),
    [store.orders, f, q],
  );
  const { sorted, sort, setSort } = useSort(list);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!edit) return;
    const fd = new FormData(e.currentTarget);
    await store.update("orders", {
      ...edit,
      customer: String(fd.get("customer")),
      phone: String(fd.get("phone")),
      city: String(fd.get("city")),
      address: String(fd.get("address") || ""),
      items: Number(fd.get("items")) || 1,
      total: Number(fd.get("total")) || 0,
      payment: String(fd.get("payment")),
      status: String(fd.get("status")),
      trackingCode: String(fd.get("trackingCode") || ""),
      note: String(fd.get("note") || ""),
    });
    setEdit(null);
    show("سفارش " + edit.id + " ویرایش شد");
  };
  return (
    <>
      <PageHead title="سفارش‌ها" sub="پیگیری و مدیریت سفارش‌های فروشگاه">
        <button
          className="btn ghost"
          onClick={() => {
            exportCsv(
              "afra-orders.csv",
              store.orders.map((o) => ({
                سفارش: o.id,
                مشتری: o.customer,
                موبایل: o.phone,
                شهر: o.city,
                مبلغ: o.total,
                وضعیت: o.status,
                پرداخت: o.payment,
              })),
            );
            show("خروجی سفارش‌ها دانلود شد");
          }}
        >
          خروجی اکسل
        </button>
      </PageHead>
      <div className="grid g4" style={{ margin: "24px 0 18px" }}>
        <Stat label="کل سفارش‌ها" value={fa(store.orders.length)} sub="سفارش ثبت‌شده" />
        <Stat
          label="در انتظار پردازش"
          value={fa(
            store.orders.filter((o) => o.status === "در حال پردازش" || o.status === "در انتظار پرداخت")
              .length,
          )}
          sub="نیازمند بررسی"
          color="#f5b041"
          delay={70}
        />
        <Stat
          label="ارسال شده"
          value={fa(store.orders.filter((o) => o.status === "ارسال شده").length)}
          sub="در راه مشتری"
          color="#60a5fa"
          delay={140}
        />
        <Stat
          label="لغو شده"
          value={fa(store.orders.filter((o) => o.status === "لغو شده").length)}
          sub="نیازمند پیگیری"
          color="#f87171"
          delay={210}
        />
      </div>
      <div className="toolbar">
        <div className="search" style={{ display: "flex" }}>
          <Search size={19} strokeWidth={1.5} />
          <input
            placeholder="جستجوی مشتری، شماره سفارش یا موبایل…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
        {FILTERS.map((x) => (
          <button
            key={x}
            className={"chip" + (f === x ? " on" : "")}
            onClick={() => {
              setF(x);
              setPage(0);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="card tbl-wrap anim-up">
        <table>
          <thead>
            <tr>
              <th>شماره سفارش</th>
              <SortTh label="مشتری" k="customer" sort={sort} setSort={setSort} />
              <th>شهر</th>
              <th>اقلام</th>
              <SortTh label="مبلغ" k="total" sort={sort} setSort={setSort} />
              <th>پرداخت</th>
              <th>تاریخ</th>
              <th>وضعیت</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {sorted.slice(page * PER, page * PER + PER).map((o) => (
              <tr key={o.id}>
                <td>
                  <Link href={"/orders/" + o.id} className="up">
                    {o.id}
                  </Link>
                </td>
                <td>{o.customer}</td>
                <td>{o.city}</td>
                <td>{fa(o.items)} قلم</td>
                <td>{money(o.total)}</td>
                <td className="mut">{o.payment}</td>
                <td className="mut">{o.date}</td>
                <td>
                  <Pill s={o.status} />
                </td>
                <td>
                  <Link href={"/orders/" + o.id} className="btn ghost sm">
                    <Eye size={14} strokeWidth={1.5} /> مشاهده
                  </Link>{" "}
                  <button className="btn ghost sm" onClick={() => setEdit(o)}>
                    <Pencil size={14} strokeWidth={1.5} /> ویرایش
                  </button>{" "}
                  <button
                    className="btn ghost sm"
                    onClick={async () => {
                      if (confirm("سفارش " + o.id + " حذف شود؟")) {
                        await store.remove("orders", o.id);
                        show("سفارش حذف شد");
                      }
                    }}
                  >
                    <Trash2 size={14} strokeWidth={1.5} /> حذف
                  </button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={9} className="mut" style={{ textAlign: "center", padding: 34 }}>
                  سفارشی پیدا نشد
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pager page={page} pages={Math.ceil(list.length / PER)} set={setPage} />
      </div>
      {edit && (
        <Modal title={"ویرایش سفارش " + edit.id} close={() => setEdit(null)} wide>
          <form onSubmit={save}>
            <div className="row">
              <Field label="مشتری">
                <input className="inp" name="customer" required defaultValue={edit.customer} />
              </Field>
              <Field label="موبایل">
                <input className="inp" name="phone" dir="ltr" defaultValue={edit.phone} />
              </Field>
              <Field label="شهر">
                <input className="inp" name="city" defaultValue={edit.city} />
              </Field>
            </div>
            <Field label="آدرس ارسال">
              <textarea className="inp" name="address" rows={2} defaultValue={edit.address || ""} />
            </Field>
            <div className="row">
              <Field label="تعداد اقلام">
                <input className="inp" name="items" type="number" defaultValue={edit.items} />
              </Field>
              <Field label="مبلغ نهایی (تومان)">
                <input className="inp" name="total" type="number" defaultValue={edit.total} />
              </Field>
              <Field label="روش پرداخت">
                <select name="payment" defaultValue={edit.payment}>
                  <option>پرداخت آنلاین</option>
                  <option>کارت به کارت</option>
                  <option>پرداخت در محل</option>
                </select>
              </Field>
            </div>
            <div className="row">
              <Field label="وضعیت">
                <select name="status" defaultValue={edit.status}>
                  {FILTERS.slice(1).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="کد رهگیری پست">
                <input className="inp" name="trackingCode" dir="ltr" defaultValue={edit.trackingCode || ""} />
              </Field>
            </div>
            <Field label="یادداشت داخلی">
              <textarea className="inp" name="note" rows={2} defaultValue={edit.note || ""} />
            </Field>
            <button className="btn" style={{ width: "100%" }}>
              ذخیره سفارش
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
