import { useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Check, Copy } from "lucide-react";

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const v = {
    primary: "bg-primary text-white hover:bg-primary/90",
    ghost: "bg-white border border-line text-ink hover:bg-soft",
    danger: "bg-white border border-red-200 text-red-600 hover:bg-red-50",
  }[variant];
  return <button {...p} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:opacity-50 ${v} ${className}`} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-white p-5 ${className}`}>{children}</div>;
}

export function Input(p: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={`w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-primary ${p.className || ""}`} />;
}

export function Textarea(p: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...p} className={`w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-primary ${p.className || ""}`} />;
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-mute">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="inline-flex items-center gap-2 text-sm">
      <span className={`relative h-5 w-9 rounded-full transition ${checked ? "bg-primary" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${checked ? "left-4.5" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

export function CopyValue({ value, label }: { value: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="space-y-1">
      {label && <div className="text-xs font-medium text-mute">{label}</div>}
      <div className="flex items-center gap-2 rounded-lg border border-line bg-soft px-3 py-2">
        <code className="flex-1 truncate text-xs">{value || "—"}</code>
        <button
          type="button"
          disabled={!value}
          onClick={() => {
            navigator.clipboard.writeText(value);
            setOk(true);
            setTimeout(() => setOk(false), 1500);
          }}
          className="text-mute hover:text-ink disabled:opacity-40"
          title="Copiar"
        >
          {ok ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
    </div>
  );
}

export function Badge({ tone = "gray", children }: { tone?: "gray" | "green" | "red" | "blue" | "amber"; children: ReactNode }) {
  const t = {
    gray: "bg-slate-100 text-slate-600",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  }[tone];
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${t}`}>{children}</span>;
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-mute">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
