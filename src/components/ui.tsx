import Link from "next/link";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-card p-5 ${className}`}>{children}</div>;
}

export function CardTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h3 className="text-lg font-semibold">{children}</h3>
      {action}
    </div>
  );
}

type Tone = "neutral" | "brand" | "amber" | "danger";
const tones: Record<Tone, string> = {
  neutral: "bg-paper text-body border-line",
  brand: "bg-brand-soft text-brand border-brand/30",
  amber: "bg-amber-soft text-[#7a520f] border-amber/40",
  danger: "bg-danger-soft text-danger border-danger/30",
};

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Stat({ label, value, hint, tone = "neutral" }: { label: string; value: React.ReactNode; hint?: string; tone?: Tone }) {
  const color = tone === "danger" ? "text-danger" : tone === "amber" ? "text-[#9a6a14]" : tone === "brand" ? "text-brand" : "text-ink";
  return (
    <Card>
      <p className="text-sm text-quiet">{label}</p>
      <p className={`mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-quiet">{hint}</p>}
    </Card>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost" };
export function Button({ variant = "primary", className = "", ...rest }: BtnProps) {
  const v = {
    primary: "bg-brand text-white hover:bg-[#185a4a] disabled:bg-brand/40",
    secondary: "border border-line bg-card text-ink hover:bg-paper disabled:opacity-50",
    danger: "bg-danger text-white hover:bg-[#962f1f] disabled:bg-danger/40",
    ghost: "text-brand hover:bg-brand-soft",
  }[variant];
  return <button className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${v} ${className}`} {...rest} />;
}

export function LinkButton({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" }) {
  const v = variant === "primary" ? "bg-brand text-white hover:bg-[#185a4a]" : "border border-line bg-card text-ink hover:bg-paper";
  return <Link href={href} className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition ${v}`}>{children}</Link>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-quiet">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Avatar({ first, last, size = 48 }: { first: string; last: string; size?: number }) {
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-paper" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {first[0]}{last[0]}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
