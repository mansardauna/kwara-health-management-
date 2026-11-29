"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { fmtDateTime } from "@/lib/clinical";
import type { NotificationKind, Presence } from "@/lib/types";
import { PRESENCE_LABEL, PresenceDot } from "./Presence";

const KIND_ICON: Record<NotificationKind, string> = {
  rx: "℞", dispense: "✓", message: "✉", task: "☐", payment: "₦", lab: "!", stock: "▣", access: "⚠", dose: "⏱", system: "⚙",
};

function useClickAway(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, close]);
  return ref;
}

export function PresenceSelect() {
  const { me, presence, setPresence } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useClickAway(open, () => setOpen(false));
  if (!me) return null;
  const mine = presence[me.id] ?? "online";
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:bg-paper" aria-haspopup="menu" aria-expanded={open}>
        <PresenceDot status={mine} /> {PRESENCE_LABEL[mine]}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-44 rounded-xl border border-line bg-card p-1 shadow-lg">
          {(["online", "busy", "offline"] as Presence[]).map((p) => (
            <button key={p} role="menuitem" onClick={() => { setPresence(p); setOpen(false); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-paper">
              <PresenceDot status={p} ring={false} /> {PRESENCE_LABEL[p]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MessagesLink() {
  const { me, messages } = useStore();
  const unread = messages.filter((m) => m.to === me?.id && !m.read).length;
  return (
    <Link href="/messages" className="relative rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:bg-paper" aria-label={`Messages, ${unread} unread`}>
      ✉ <span className="hidden sm:inline">Messages</span>
      {unread > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs font-bold text-white">{unread}</span>}
    </Link>
  );
}

export function NotificationBell() {
  const { me, notifications, readNotification, readAllNotifications } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useClickAway(open, () => setOpen(false));
  const mine = notifications.filter((n) => n.to === me?.id);
  const unread = mine.filter((n) => !n.read).length;

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:bg-paper" aria-label={`Notifications, ${unread} unread`} aria-expanded={open}>
        🔔
        {unread > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[360px] max-w-[90vw] overflow-hidden rounded-xl border border-line bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-semibold text-ink">Notifications</p>
            {unread > 0 && <button onClick={readAllNotifications} className="text-xs font-semibold text-brand">Mark all read</button>}
          </div>
          <ul className="max-h-[420px] overflow-y-auto">
            {mine.slice(0, 15).map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => { readNotification(n.id); setOpen(false); if (n.href) router.push(n.href); }}
                  className={`flex w-full gap-3 border-b border-line px-4 py-3 text-left hover:bg-paper ${n.read ? "" : "bg-brand-soft/60"}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm text-paper">{KIND_ICON[n.kind]}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{n.title}</span>
                    <span className="block truncate text-sm text-body">{n.body}</span>
                    <span className="block text-xs text-quiet">{fmtDateTime(n.time)}</span>
                  </span>
                </button>
              </li>
            ))}
            {mine.length === 0 && <li className="px-4 py-6 text-center text-sm text-quiet">No notifications</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
