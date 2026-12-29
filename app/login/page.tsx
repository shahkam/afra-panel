"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { api, apiConfigured } from "@/lib/services";
import { useStore } from "@/lib/store";
export default function Login() {
  const router = useRouter();
  const store = useStore();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [forgot, setForgot] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || ""),
      pass = String(f.get("pass") || "");
    if (!email.includes("@") || pass.length < 4) {
      setErr("ایمیل و رمز عبور را درست وارد کنید");
      return;
    }
    setBusy(true);
    try {
      if (apiConfigured()) {
        const user = await api.auth.login(email, pass);
        await store.saveProfile(user);
      }
      router.push("/");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "ورود ناموفق بود");
      setBusy(false);
    }
  };
  const sendForgot = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "");
    if (!email.includes("@")) {
      setErr("ایمیل معتبر وارد کنید");
      return;
    }
    try {
      if (apiConfigured()) await api.auth.forgot(email);
      setErr("");
      setForgot(false);
      alert("لینک بازیابی رمز به ایمیل شما ارسال شد");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "ارسال ناموفق بود");
    }
  };
  return (
    <div className="login-wrap">
      <form className="login anim-scale" onSubmit={forgot ? sendForgot : submit}>
        <div className="login-logo">
          <img src="/afra-logo.png" alt="AFRA" />
        </div>
        <h1 style={{ fontSize: 23 }}>پنل مدیریت فروشگاه اَفرا</h1>
        <p className="mut" style={{ margin: "10px 0 28px" }}>
          {forgot
            ? "ایمیل حساب را وارد کنید تا لینک بازیابی ارسال شود"
            : "برای مدیریت فروش، سفارش‌ها و مشتریان وارد شوید"}
        </p>
        <div className="field" style={{ textAlign: "right" }}>
          <label>ایمیل</label>
          <input
            className="inp"
            name="email"
            type="email"
            placeholder="admin@afra.shop"
            autoComplete="email"
          />
        </div>
        {!forgot && (
          <div className="field" style={{ textAlign: "right" }}>
            <label>رمز عبور</label>
            <div style={{ position: "relative" }}>
              <input
                className="inp"
                name="pass"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                style={{ width: "100%" }}
              />
              <button
                type="button"
                className="icon-btn sm-icon"
                aria-label="نمایش رمز"
                onClick={() => setShowPass(!showPass)}
                style={{ position: "absolute", insetInlineEnd: 6, top: 6 }}
              >
                {showPass ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        )}
        {err && <p style={{ color: "var(--red)", marginBottom: 14 }}>{err}</p>}
        <button className="btn" disabled={busy} style={{ width: "100%", padding: 13, fontSize: 15 }}>
          {busy ? "در حال ورود…" : forgot ? "ارسال لینک بازیابی" : "ورود به پنل"}
        </button>
        <button
          type="button"
          className="mut small"
          style={{ background: "none", border: "none", cursor: "pointer", marginTop: 16 }}
          onClick={() => {
            setForgot(!forgot);
            setErr("");
          }}
        >
          {forgot ? "بازگشت به ورود" : "رمز عبور را فراموش کرده‌ام"}
        </button>
      </form>
    </div>
  );
}
