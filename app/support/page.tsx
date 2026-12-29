"use client";
import { useMemo, useState } from "react";
import { Pencil, Search, Send, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { api, apiConfigured } from "@/lib/services";
import { fa, uid, type Ticket } from "@/lib/types";
import { PageHead, Pill, Modal, Field, Toast, useToast } from "@/components/ui";
export default function Support() {
  const store = useStore();
  const [toast, show] = useToast();
  const [active, setActive] = useState(1);
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Ticket | null>(null);
  const tickets = useMemo(
    () => store.tickets.filter((t) => t.name.includes(q) || t.subject.includes(q)),
    [store.tickets, q],
  );
  const cur = store.tickets.find((t) => t.id === active) || store.tickets[0];
  const msgs = cur ? store.messages[cur.id] || [] : [];
  const open = async (t: Ticket) => {
    setActive(t.id);
    if (t.unread) await store.update("tickets", { ...t, unread: 0 });
  };
  const send = async () => {
    if (!text.trim() || !cur) return;
    const msg = { id: uid(), from: "me" as const, text: text.trim(), time: "هم‌اکنون" };
    store.setMessages(cur.id, [...msgs, msg]);
    setText("");
    if (apiConfigured()) {
      try {
        await api.tickets.send(cur.id, msg.text);
      } catch {
        show("ارسال به وب‌سرویس ناموفق بود");
      }
    }
  };
  const saveTicket = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!edit) return;
    const f = new FormData(e.currentTarget);
    await store.update("tickets", {
      ...edit,
      subject: String(f.get("subject")),
      status: String(f.get("status")),
      assignee: String(f.get("assignee")),
      priority: String(f.get("priority")),
    });
    setEdit(null);
    show("تیکت ویرایش شد");
  };
  return (
    <>
      <PageHead title="پشتیبانی آنلاین" sub="پاسخ سریع به مشتری، فروش بیشتر" />
      <div className="chat" style={{ marginTop: 24 }}>
        <div className="card anim-slide" style={{ padding: 14 }}>
          <div className="search" style={{ display: "flex", marginBottom: 12 }}>
            <Search size={18} strokeWidth={1.5} />
            <input placeholder="جستجوی تیکت…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {tickets.map((t) => (
            <div key={t.id} className={"ticket" + (cur?.id === t.id ? " on" : "")} onClick={() => open(t)}>
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                <div className="avatar">{t.name[0]}</div>
                <div style={{ flex: 1 }}>
                  <span>{t.name}</span> {t.online && <span className="up small">● آنلاین</span>}
                  <div className="mut small">{t.subject}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div className="mut small">{t.time}</div>
                  {t.unread > 0 && (
                    <span
                      className="bdg"
                      style={{
                        background: "var(--gold)",
                        color: "#231600",
                        borderRadius: 99,
                        padding: "0 8px",
                      }}
                    >
                      {fa(t.unread)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {tickets.length === 0 && (
            <p className="mut" style={{ textAlign: "center", padding: 20 }}>
              تیکتی پیدا نشد
            </p>
          )}
        </div>
        {cur && (
          <div className="card anim-up">
            <div style={{ display: "flex", alignItems: "start", gap: 12, flexWrap: "wrap" }}>
              <div style={{ flex: 1 }}>
                <h2>{cur.name}</h2>
                <p className="hint">
                  {cur.subject} — {cur.online ? "آنلاین" : "آخرین بازدید اخیراً"} — مسئول: {cur.assignee} —
                  اولویت: {cur.priority}
                </p>
              </div>
              <Pill s={cur.status} />
              <button className="btn ghost sm" onClick={() => setEdit(cur)}>
                <Pencil size={14} strokeWidth={1.5} /> ویرایش تیکت
              </button>
              <button
                className="btn ghost sm"
                onClick={async () => {
                  const s = cur.status === "بسته" ? "باز" : "بسته";
                  await store.update("tickets", { ...cur, status: s });
                  show("تیکت " + s + " شد");
                }}
              >
                {cur.status === "بسته" ? "باز کردن" : "بستن تیکت"}
              </button>
              <button
                className="btn ghost sm"
                onClick={async () => {
                  if (confirm("این تیکت حذف شود؟")) {
                    await store.remove("tickets", cur.id);
                    show("تیکت حذف شد");
                  }
                }}
              >
                <Trash2 size={14} strokeWidth={1.5} /> حذف
              </button>
            </div>
            <div className="msgs">
              {msgs.map((m) => (
                <div key={m.id} className={"msg anim-up" + (m.from === "me" ? " me" : "")}>
                  {m.text}
                  <div className="mut small" style={{ marginTop: 4 }}>
                    {m.time}
                    <button
                      className="tag"
                      style={{ marginInlineStart: 10, cursor: "pointer" }}
                      title="حذف پیام"
                      onClick={() =>
                        store.setMessages(
                          cur.id,
                          msgs.filter((x) => x.id !== m.id),
                        )
                      }
                    >
                      <Trash2 size={12} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
              {msgs.length === 0 && (
                <p className="mut" style={{ textAlign: "center", padding: 24 }}>
                  هنوز پیامی نیست؛ اولین پاسخ را بفرستید.
                </p>
              )}
            </div>
            <div style={{ display: "flex", gap: 11, marginTop: 14 }}>
              <input
                className="inp"
                style={{ flex: 1 }}
                placeholder="پاسخ خود را بنویسید…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
              />
              <button
                className="btn"
                onClick={send}
                style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
              >
                <Send size={16} strokeWidth={1.5} />
                ارسال
              </button>
            </div>
            <div className="toolbar" style={{ margin: "14px 0 0" }}>
              {[
                "سفارش شما ارسال شد و کد رهگیری به‌زودی پیامک می‌شود.",
                "کد رهگیری ارسال شد.",
                "مبلغ به حساب شما برگشت داده شد.",
              ].map((c) => (
                <button key={c} className="chip" onClick={() => setText(c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {edit && (
        <Modal title="ویرایش تیکت" close={() => setEdit(null)}>
          <form onSubmit={saveTicket}>
            <Field label="موضوع">
              <input className="inp" name="subject" required defaultValue={edit.subject} />
            </Field>
            <div className="row">
              <Field label="وضعیت">
                <select name="status" defaultValue={edit.status}>
                  <option>باز</option>
                  <option>در حال بررسی</option>
                  <option>پاسخ داده شد</option>
                  <option>بسته</option>
                </select>
              </Field>
              <Field label="اولویت">
                <select name="priority" defaultValue={edit.priority}>
                  <option>کم</option>
                  <option>معمولی</option>
                  <option>بالا</option>
                  <option>فوری</option>
                </select>
              </Field>
            </div>
            <Field label="مسئول رسیدگی">
              <select name="assignee" defaultValue={edit.assignee}>
                {store.users.map((u) => (
                  <option key={u.id}>{u.name}</option>
                ))}
                <option>پشتیبانی</option>
              </select>
            </Field>
            <button className="btn" style={{ width: "100%" }}>
              ذخیره تیکت
            </button>
          </form>
        </Modal>
      )}
      <Toast msg={toast} />
    </>
  );
}
