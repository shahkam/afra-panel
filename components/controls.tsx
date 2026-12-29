"use client";
import { useEffect, useRef, useState } from "react";
import { Bold, Check, ChevronDown, ImagePlus, Italic, Link2, List, Trash2, Underline, X } from "lucide-react";
import { fa } from "@/lib/types";

/** Custom select (thin monochrome) */
export function Select({
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید",
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="cselect" ref={ref}>
      <button type="button" className="inp cselect-btn" onClick={() => setOpen(!open)}>
        {value || placeholder}
        <ChevronDown size={17} strokeWidth={1.5} />
      </button>
      {open && (
        <div className="cselect-menu">
          {options.map((o) => (
            <button
              type="button"
              key={o}
              className={o === value ? "on" : ""}
              onClick={() => {
                onChange(o);
                setOpen(false);
              }}
            >
              {o}
              {o === value && <Check size={16} strokeWidth={1.5} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
/** Jalali date picker (year/month/day, Persian labels) */
const MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
export function JalaliDate({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const m = value.match(/(\d+)\s+(\S+)\s+(\d+)/);
  const [d, setD] = useState(m ? +m[1] : 1);
  const [mo, setMo] = useState(m ? Math.max(0, MONTHS.indexOf(m[2])) : 9);
  const [y, setY] = useState(m ? +m[3] : 1405);
  const emit = (dd: number, mm: number, yy: number) => onChange(`${dd} ${MONTHS[mm]} ${yy}`);
  return (
    <div className="row jalali">
      <select
        aria-label="روز"
        value={d}
        onChange={(e) => {
          setD(+e.target.value);
          emit(+e.target.value, mo, y);
        }}
      >
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i} value={i + 1}>
            {fa(i + 1)}
          </option>
        ))}
      </select>
      <select
        aria-label="ماه"
        value={mo}
        onChange={(e) => {
          setMo(+e.target.value);
          emit(d, +e.target.value, y);
        }}
      >
        {MONTHS.map((x, i) => (
          <option key={x} value={i}>
            {x}
          </option>
        ))}
      </select>
      <select
        aria-label="سال"
        value={y}
        onChange={(e) => {
          setY(+e.target.value);
          emit(d, mo, +e.target.value);
        }}
      >
        {[1404, 1405, 1406, 1407].map((x) => (
          <option key={x} value={x}>
            {fa(x)}
          </option>
        ))}
      </select>
    </div>
  );
}
/** Image gallery uploader with previews, reorder-by-main, delete */
export function Uploader({ images, onChange }: { images: string[]; onChange: (imgs: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const add = (files: FileList | null) => {
    if (!files) return;
    [...files].forEach((f) => {
      const r = new FileReader();
      r.onload = () => onChange([...images, String(r.result)]);
      r.readAsDataURL(f);
    });
  };
  return (
    <div>
      <div className="gallery">
        {images.map((src, i) => (
          <div key={i} className="g-item">
            <img src={src} alt={"تصویر " + fa(i + 1)} />
            {i === 0 && <span className="g-main">تصویر اصلی</span>}
            <div className="g-actions">
              {i > 0 && (
                <button
                  type="button"
                  title="تصویر اصلی شود"
                  onClick={() => onChange([src, ...images.filter((_, j) => j !== i)])}
                >
                  <Check size={15} strokeWidth={1.5} />
                </button>
              )}
              <button type="button" title="حذف" onClick={() => onChange(images.filter((_, j) => j !== i))}>
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="g-add" onClick={() => input.current?.click()}>
          <ImagePlus size={26} strokeWidth={1.5} />
          <span>افزودن تصویر</span>
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
      <p className="mut small" style={{ marginTop: 8 }}>
        تصویر اول، تصویر اصلی محصول است. برای تغییر، روی تیک هر تصویر بزنید.
      </p>
    </div>
  );
}
/** Rich text editor (contentEditable + toolbar) */
export function RichEditor({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, []); // eslint-disable-line
  const cmd = (c: string, arg?: string) => {
    document.execCommand(c, false, arg);
    ref.current?.focus();
    onChange(ref.current?.innerHTML || "");
  };
  return (
    <div className="editor">
      <div className="editor-bar">
        <button type="button" title="پررنگ" onClick={() => cmd("bold")}>
          <Bold size={16} strokeWidth={1.5} />
        </button>
        <button type="button" title="کج" onClick={() => cmd("italic")}>
          <Italic size={16} strokeWidth={1.5} />
        </button>
        <button type="button" title="زیرخط" onClick={() => cmd("underline")}>
          <Underline size={16} strokeWidth={1.5} />
        </button>
        <button type="button" title="فهرست" onClick={() => cmd("insertUnorderedList")}>
          <List size={16} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          title="لینک"
          onClick={() => {
            const u = prompt("آدرس لینک:");
            if (u) cmd("createLink", u);
          }}
        >
          <Link2 size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div
        ref={ref}
        className="editor-body"
        contentEditable
        suppressContentEditableWarning
        data-ph={placeholder || ""}
        onInput={() => onChange(ref.current?.innerHTML || "")}
      />
    </div>
  );
}
export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button type="button" key={t} className={t === active ? "on" : ""} onClick={() => onChange(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="stepper">
      {steps.map((s, i) => (
        <div key={s} className={"step" + (i < current ? " done" : i === current ? " cur" : "")}>
          <span className="step-dot">{i < current ? <Check size={16} strokeWidth={1.5} /> : fa(i + 1)}</span>
          <span>{s}</span>
          {i < steps.length - 1 && <span className="step-line" />}
        </div>
      ))}
    </div>
  );
}
export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="card">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skl" style={{ width: `${92 - i * 11}%` }} />
      ))}
    </div>
  );
}
export function Switch({
  on,
  onChange,
  label,
  desc,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  desc?: string;
}) {
  return (
    <div className="set-row">
      <div style={{ flex: 1 }}>
        <span>{label}</span>
        {desc && <div className="mut small">{desc}</div>}
      </div>
      <button
        type="button"
        aria-label={label}
        className={"switch" + (on ? " on" : "")}
        onClick={() => onChange(!on)}
      />
    </div>
  );
}
export const CloseBtn = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="icon-btn sm-icon" onClick={onClick} aria-label="بستن">
    <X size={17} strokeWidth={1.5} />
  </button>
);
