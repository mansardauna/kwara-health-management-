"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { facilityName } from "@/lib/clinical";
import { MessagesLink, NotificationBell, PresenceSelect } from "./HeaderTools";
import type { Role } from "@/lib/types";

const COMMON = [
  { href: "/tasks", label: "My tasks" },
  { href: "/messages", label: "Messages" },
];

const NAV: Record<Role, { href: string; label: string }[]> = {
  doctor: [
    { href: "/dashboard", label: "Today’s patients" },
    { href: "/access", label: "Open a patient record" },
    { href: "/enrol", label: "Enrol a patient" },
    ...COMMON,
  ],
  nurse: [
    { href: "/dashboard", label: "Ward and medication round" },
    { href: "/access", label: "Open a patient record" },
    { href: "/enrol", label: "Enrol a patient" },
    ...COMMON,
  ],
  pharmacist: [
    { href: "/dashboard", label: "Prescription queue" },
    { href: "/pharmacy/stock", label: "Stock and expiry" },
    ...COMMON,
  ],
  billing: [
    { href: "/dashboard", label: "KW-IRS payment desk" },
    ...COMMON,
  ],
  ministry: [
    { href: "/dashboard", label: "Statewide overview" },
    { href: "/ministry/supply", label: "Drug supply and recalls" },
    { href: "/ministry/automations", label: "Automation rules" },
    { href: "/ministry/audit", label: "Access audit" },
    ...COMMON,
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  doctor: "Doctor",
  nurse: "Nurse",
  pharmacist: "Government pharmacist",
  billing: "Revenue officer · KW-IRS",
  ministry: "Ministry of Health",
};

export function AppShell({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { me, ready, signOut, resetDemo, tasks } = useStore();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (ready && !me) router.replace("/");
    else if (ready && me && roles && !roles.includes(me.role)) router.replace("/dashboard");
  }, [ready, me, roles, router]);

  if (!ready || !me || (roles && !roles.includes(me.role))) {
    return <div className="flex min-h-screen items-center justify-center text-quiet">Loading…</div>;
  }

  const openTasks = tasks.filter((t) => t.assignee === me.id && t.status === "open").length;

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col bg-ink p-5 text-[#c5d6d0] md:flex">
        <Link href="/dashboard" className="font-[family-name:var(--font-display)] text-2xl font-bold text-paper">KwaraHealth+</Link>
        <p className="mt-1 text-xs uppercase tracking-widest text-amber">{ROLE_LABEL[me.role]}</p>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV[me.role].map((n) => {
            const active = path === n.href || (n.href !== "/dashboard" && path.startsWith(n.href));
            return (
              <Link key={n.href} href={n.href} className={`rounded-lg px-3 py-2 text-sm font-semibold ${active ? "bg-brand text-white" : "hover:bg-white/10"}`}>
                <span className="flex items-center justify-between gap-2">
                  {n.label}
                  {n.href === "/tasks" && openTasks > 0 && <span className="rounded-full bg-amber px-2 text-xs font-bold text-ink">{openTasks}</span>}
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-3 text-xs">
          <p className="rounded-lg bg-white/5 p-3 leading-relaxed">Prototype with fictional data. Fingerprint, NIMC and SMS steps are simulated.</p>
          <button onClick={resetDemo} className="w-full rounded-lg border border-white/20 px-3 py-2 font-semibold hover:bg-white/10">Reset demo data</button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-6 py-3">
          <div className="md:hidden font-[family-name:var(--font-display)] text-xl font-bold text-ink">KwaraHealth+</div>
          <div className="text-sm">
            <p className="font-semibold text-ink">{me.name} <span className="font-normal text-quiet">· {me.title}</span></p>
            <p className="text-xs text-quiet">{facilityName(me.facilityId)} · {me.licence} · signed in by fingerprint</p>
          </div>
          <div className="flex items-center gap-2">
            <PresenceSelect />
            <MessagesLink />
            <NotificationBell />
            <button
              onClick={() => { signOut(); router.replace("/"); }}
              className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:bg-paper"
            >
              Sign out
            </button>
          </div>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-line bg-card px-4 py-2 md:hidden">
          {NAV[me.role].map((n) => (
            <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${path === n.href ? "bg-brand text-white" : "text-ink"}`}>{n.label}</Link>
          ))}
        </nav>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
