"use client";
import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { useStore } from "@/lib/store";
import { api, apiConfigured } from "@/lib/services";
import type { Profile as ProfileT } from "@/lib/types";
import { PageHead, Toast, useToast, Field } from "@/components/ui";
export default function Profile() {
  const store = useStore();
  const [toast, show] = useToast();
  const [p, setP] = useState<ProfileT>(store.profile);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setP(store.profile);
  }, [store.ready]); // eslint-disable-line
  const set = (k: keyof ProfileT, v: string) => setP((x) => ({ ...x, [k]: v }));
  const onAvatar = (f: File | undefined) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      const np = { ...p, avatar: String(r.result) };
      setP(np);
      await store.saveProfile(np);
      show("عکس پروفایل به‌روز شد");
    };
    r.readAsDataURL(f);
  };
  const changePass = async () => {
    if (next.length < 8) {
      show("رمز جدید باید حداقل ۸ حرف باشد");
      return;
    }
    if (apiConfigured()) {
      try {
        await api.auth.changePassword(cur, next);
      } catch (e) {
        show(e instanceof Error ? e.message : "تغییر رمز ناموفق بود");
        return;
      }
    }
    setCur("");
    setNext("");
    show("رمز عبور تغییر کرد");
  };
  return (
    <>
      <PageHead title="پروفایل من" sub="اطلاعات حساب مدیر فروشگاه" />
      <div className="grid" style={{ gridTemplateColumns: "340px 1fr", marginTop: 24 }}>
        <div className="card anim-scale" style={{ textAlign: "center" }}>
          {p.avatar ? (
            <img
              src={p.avatar}
              alt=""
              style={{
                width: 88,
                height: 88,
                objectFit: "cover",
                margin: "6px auto 16px",
                borderRadius: 30,
                display: "block",
              }}
            />
          ) : (
            <div
              className="avatar"
              style={{ width: 88, height: 88, fontSize: 32, margin: "6px auto 16px", borderRadius: 30 }}
            >
              {p.name[0]}
            </div>
          )}
          <h2>{p.name}</h2>
          <p className="hint">{p.role} فروشگاه اَفرا</p>
          <button
            className="btn ghost"
            onClick={() => file.current?.click()}
            style={{ display: "inline-flex", gap: 7, alignItems: "center" }}
          >
            <Camera size={16} strokeWidth={1.5} />
            تغییر عکس پروفایل
          </button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => onAvatar(e.target.files?.[0])}
          />
          <div style={{ marginTop: 22, textAlign: "right" }}>
            {(
              [
                ["نقش", p.role],
                ["ایمیل", p.email],
                ["موبایل", p.phone],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="set-row">
                <span className="mut">{k}</span>
                <span style={{ marginInlineStart: "auto" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card anim-up">
          <h2>ویرایش اطلاعات</h2>
          <p className="hint">نام، تماس و امنیت حساب</p>
          <div className="row">
            <Field label="نام و نام خانوادگی">
              <input className="inp" value={p.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="ایمیل">
              <input
                className="inp"
                dir="ltr"
                value={p.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
          </div>
          <div className="row">
            <Field label="موبایل">
              <input
                className="inp"
                dir="ltr"
                value={p.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </Field>
            <Field label="سمت">
              <input className="inp" value={p.role} onChange={(e) => set("role", e.target.value)} />
            </Field>
          </div>
          <button
            className="btn"
            onClick={async () => {
              await store.saveProfile(p);
              show("پروفایل ذخیره شد");
            }}
          >
            ذخیره پروفایل
          </button>
          <h2 style={{ marginTop: 34 }}>تغییر رمز عبور</h2>
          <p className="hint">برای امنیت، هر چند ماه رمز را عوض کن</p>
          <div className="row">
            <Field label="رمز فعلی">
              <input className="inp" type="password" value={cur} onChange={(e) => setCur(e.target.value)} />
            </Field>
            <Field label="رمز جدید">
              <input className="inp" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
            </Field>
          </div>
          <button className="btn gold" onClick={changePass}>
            تغییر رمز
          </button>
        </div>
      </div>
      <Toast msg={toast} />
    </>
  );
}
