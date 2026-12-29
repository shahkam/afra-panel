"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { uid, type TeamUser } from "@/lib/types";
import { Pill, Modal, Toast, useToast, PageHead, Field } from "@/components/ui";
const ROLES = ["مدیر کل", "مدیر فروش", "پشتیبانی", "انباردار", "حسابدار"];
export default function Users() {
  const store = useStore();
  const [edit, setEdit] = useState<TeamUser | null>(null);
  const [toast, show] = useToast();
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item: TeamUser = {
      id: edit?.id || uid(),
      name: String(f.get("name")),
      email: String(f.get("email")),
      phone: String(f.get("phone") || ""),
      role: String(f.get("role")),
      status: String(f.get("status")),
      last: edit?.last || "دعوت ارسال شد",
    };
    if (edit && store.users.some((u) => u.id === edit.id)) await store.update("users", item);
    else await store.add("users", item);
    setEdit(null);
    show(edit?.id ? "عضو تیم ویرایش شد" : "دعوت‌نامه ارسال شد");
  };
  return (
    <>
      <PageHead title="کاربران و نقش‌ها" sub="دسترسی هر عضو تیم را دقیق مدیریت کن">
        <button
          className="btn"
          onClick={() => setEdit({} as TeamUser)}
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          دعوت عضو جدید
        </button>
      </PageHead>
      <div className="card tbl-wrap anim-up" style={{ marginTop: 22 }}>
        <table>
          <thead>
            <tr>
              <th>عضو تیم</th>
              <th>ایمیل</th>
              <th>موبایل</th>
              <th>نقش</th>
              <th>وضعیت</th>
              <th>آخرین فعالیت</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {store.users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="prod">
                    <div className="avatar">{u.name[0]}</div>
                    {u.name}
                  </div>
                </td>
                <td className="mut" dir="ltr" style={{ textAlign: "right" }}>
                  {u.email}
                </td>
                <td className="mut" dir="ltr" style={{ textAlign: "right" }}>
                  {u.phone}
                </td>
                <td>
                  <select
                    value={u.role}
                    onChange={async (e) => {
                      await store.update("users", { ...u, role: e.target.value });
                      show("نقش " + u.name + " به «" + e.target.value + "» تغییر کرد");
                    }}
                  >
                    {ROLES.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <Pill s={u.status} />
                </td>
                <td className="mut">{u.last}</td>
                <td>
                  <button className="btn ghost sm" onClick={() => setEdit(u)}>
                    <Pencil size={14} strokeWidth={1.5} /> ویرایش
                  </button>{" "}
                  <button
                    className="btn ghost sm"
                    onClick={async () => {
                      await store.update("users", { ...u, status: u.status === "فعال" ? "غیرفعال" : "فعال" });
                      show("وضعیت دسترسی " + u.name + " تغییر کرد");
                    }}
                  >
                    {u.status === "فعال" ? "غیرفعال‌سازی" : "فعال‌سازی"}
                  </button>{" "}
                  <button
                    className="btn ghost sm"
                    onClick={async () => {
                      if (confirm("عضو «" + u.name + "» حذف شود؟")) {
                        await store.remove("users", u.id);
                        show("عضو حذف شد");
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
      </div>
      {edit && (
        <Modal title={edit.id ? "ویرایش عضو تیم" : "دعوت عضو جدید"} close={() => setEdit(null)}>
          <form onSubmit={save}>
            <Field label="نام">
              <input className="inp" name="name" required defaultValue={edit.name || ""} />
            </Field>
            <div className="row">
              <Field label="ایمیل">
                <input
                  className="inp"
                  name="email"
                  type="email"
                  required
                  dir="ltr"
                  defaultValue={edit.email || ""}
                />
              </Field>
              <Field label="موبایل">
                <input className="inp" name="phone" dir="ltr" defaultValue={edit.phone || ""} />
              </Field>
            </div>
            <div className="row">
              <Field label="نقش">
                <select name="role" defaultValue={edit.role || ROLES[1]}>
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <Field label="وضعیت">
                <select name="status" defaultValue={edit.status || "فعال"}>
                  <option>فعال</option>
                  <option>غیرفعال</option>
                </select>
              </Field>
            </div>
            <button className="btn" style={{ width: "100%" }}>
              {edit.id ? "ذخیره تغییرات" : "ارسال دعوت"}
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
