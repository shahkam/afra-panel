"use client";
import { useState } from "react";
import {
  ShoppingCart,
  TriangleAlert,
  MessageCircle,
  CreditCard,
  Star,
  Bell,
  Pencil,
  Plus,
  Trash2,
  CheckCheck,
  type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { fa, uid, type AppNotification } from "@/lib/types";
import { PageHead, Toast, useToast, Modal, Field } from "@/components/ui";
const KIND_ICON: Record<string, LucideIcon> = {
  سفارش: ShoppingCart,
  انبار: TriangleAlert,
  پشتیبانی: MessageCircle,
  مالی: CreditCard,
  نظر: Star,
  عمومی: Bell,
};
export default function Notifications() {
  const store = useStore();
  const [toast, show] = useToast();
  const [edit, setEdit] = useState<AppNotification | null>(null);
  const unread = store.notifications.filter((n) => n.unread).length;
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item: AppNotification = {
      id: edit?.id || uid(),
      title: String(f.get("title")),
      body: String(f.get("body")),
      kind: String(f.get("kind")),
      time: edit?.time || "هم‌اکنون",
      unread: edit?.unread ?? true,
    };
    if (edit && store.notifications.some((n) => n.id === edit.id)) await store.update("notifications", item);
    else await store.add("notifications", item);
    setEdit(null);
    show(edit?.id ? "اعلان ویرایش شد" : "اعلان ساخته شد");
  };
  return (
    <>
      <PageHead title="اعلان‌ها" sub={fa(unread) + " اعلان خوانده‌نشده"}>
        <button
          className="btn ghost"
          onClick={async () => {
            store.setAll(
              "notifications",
              store.notifications.map((n) => ({ ...n, unread: false })),
            );
            show("همه اعلان‌ها خوانده شد");
          }}
        >
          <CheckCheck size={16} strokeWidth={1.5} /> خواندن همه
        </button>
        <button
          className="btn"
          onClick={() => setEdit({} as AppNotification)}
          style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
        >
          <Plus size={17} strokeWidth={1.5} />
          اعلان جدید
        </button>
      </PageHead>
      <div className="card anim-up" style={{ marginTop: 22 }}>
        {store.notifications.map((n) => {
          const Icon = KIND_ICON[n.kind] || Bell;
          return (
            <div key={n.id} className="set-row" style={{ opacity: 1 }}>
              <div
                className="thumb"
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 15,
                  background: "var(--card2)",
                  border: "1px solid var(--line)",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--mut)",
                }}
              >
                <Icon size={23} strokeWidth={1.5} />
              </div>
              <div
                style={{ flex: 1, cursor: "pointer" }}
                onClick={async () => {
                  if (n.unread) await store.update("notifications", { ...n, unread: false });
                }}
              >
                <div>{n.title}</div>
                <div className="mut">{n.body}</div>
              </div>
              <span className="mut small">{n.time}</span>
              {n.unread && (
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--gold)" }} />
              )}
              <button className="btn ghost sm" onClick={() => setEdit(n)}>
                <Pencil size={14} strokeWidth={1.5} /> ویرایش
              </button>
              <button
                className="btn ghost sm"
                onClick={async () => {
                  if (confirm("این اعلان حذف شود؟")) {
                    await store.remove("notifications", n.id);
                    show("اعلان حذف شد");
                  }
                }}
              >
                <Trash2 size={14} strokeWidth={1.5} /> حذف
              </button>
            </div>
          );
        })}
        {store.notifications.length === 0 && (
          <p className="mut" style={{ textAlign: "center", padding: 30 }}>
            اعلانی وجود ندارد
          </p>
        )}
      </div>
      {edit && (
        <Modal title={edit.id ? "ویرایش اعلان" : "اعلان جدید"} close={() => setEdit(null)}>
          <form onSubmit={save}>
            <Field label="عنوان">
              <input className="inp" name="title" required defaultValue={edit.title || ""} />
            </Field>
            <Field label="متن اعلان">
              <textarea className="inp" name="body" rows={3} required defaultValue={edit.body || ""} />
            </Field>
            <Field label="نوع">
              <select name="kind" defaultValue={edit.kind || "عمومی"}>
                {Object.keys(KIND_ICON).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <button className="btn" style={{ width: "100%" }}>
              ذخیره اعلان
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
