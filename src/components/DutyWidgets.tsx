"use client";

import Link from "next/link";
import { staff } from "@/lib/data";
import { facilityName } from "@/lib/clinical";
import { useStore } from "@/lib/store";
import { PRESENCE_LABEL, PresenceDot } from "./Presence";
import { Badge, Card, CardTitle } from "./ui";

export function DoctorsOnDuty() {
  const { me, presence } = useStore();
  const docs = staff.filter((s) => s.role === "doctor" && s.id !== me?.id);
  const order = { online: 0, busy: 1, offline: 2 } as const;
  docs.sort((a, b) => order[presence[a.id] ?? "offline"] - order[presence[b.id] ?? "offline"]);
  return (
    <Card>
      <CardTitle>Doctors on duty</CardTitle>
      <ul className="space-y-3 text-sm">
        {docs.map((d) => {
          const st = presence[d.id] ?? "offline";
          return (
            <li key={d.id} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <PresenceDot status={st} ring={false} />
                <span><b className="text-ink">{d.name}</b><br /><span className="text-xs text-quiet">{d.title} · {facilityName(d.facilityId)} · {PRESENCE_LABEL[st]}</span></span>
              </span>
              <Link href={`/messages?with=${d.id}`} className="text-xs font-semibold text-brand underline">Message</Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function MyTasksCard() {
  const { me, tasks } = useStore();
  const open = tasks.filter((t) => t.assignee === me?.id && t.status === "open").sort((a, b) => (a.priority === "high" ? -1 : 1) - (b.priority === "high" ? -1 : 1));
  return (
    <Card>
      <CardTitle action={<Link href="/tasks" className="text-sm font-semibold text-brand underline">All tasks</Link>}>My tasks</CardTitle>
      <ul className="space-y-2 text-sm">
        {open.slice(0, 4).map((t) => (
          <li key={t.id} className="flex items-start justify-between gap-2">
            <span className="text-ink">{t.title}</span>
            {t.priority === "high" ? <Badge tone="danger">High</Badge> : t.rule ? <Badge tone="amber">Auto</Badge> : null}
          </li>
        ))}
        {open.length === 0 && <li className="text-quiet">All done.</li>}
      </ul>
    </Card>
  );
}
