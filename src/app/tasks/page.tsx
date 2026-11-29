"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PresenceDot } from "@/components/Presence";
import { Badge, Button, Card, Field, PageHeader, inputCls } from "@/components/ui";
import { staff } from "@/lib/data";
import { fmtDate, fmtDateTime, staffById } from "@/lib/clinical";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/types";

type View = "open" | "done" | "sent";

function Tasks() {
  const { me, tasks, toggleTask, addTask, patients, presence, rules } = useStore();
  const [view, setView] = useState<View>("open");
  const [form, setForm] = useState({ title: "", assignee: "s-doc", patientId: "", priority: "normal" as Task["priority"], due: "2026-11-30" });
  const [added, setAdded] = useState(false);

  const mine = tasks.filter((t) => t.assignee === me!.id);
  const list = view === "sent" ? tasks.filter((t) => t.createdBy === me!.id) : mine.filter((t) => t.status === view);
  const sorted = [...list].sort((a, b) => (a.priority === b.priority ? b.createdAt.localeCompare(a.createdAt) : a.priority === "high" ? -1 : 1));
  const clinical = me!.role === "doctor" || me!.role === "nurse";
  const ruleName = (id?: string) => rules.find((r) => r.id === id)?.name;

  return (
    <>
      <PageHeader title="My tasks" subtitle="Tasks from colleagues and from automation rules. High priority first." />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="mb-4 flex gap-2">
            {([["open", `Open (${mine.filter((t) => t.status === "open").length})`], ["done", "Done"], ["sent", "Assigned by me"]] as [View, string][]).map(([v, l]) => (
              <button key={v} onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${view === v ? "bg-brand text-white" : "text-ink hover:bg-paper"}`}>{l}</button>
            ))}
          </div>
          <ul className="space-y-3">
            {sorted.map((t) => {
              const p = patients.find((x) => x.id === t.patientId);
              const by = t.createdBy === "system" ? null : staffById(t.createdBy);
              return (
                <li key={t.id} className={`flex gap-3 rounded-xl border bg-white p-4 ${t.priority === "high" && t.status === "open" ? "border-danger/40" : "border-line"}`}>
                  <input type="checkbox" className="mt-1 h-5 w-5 accent-[#1f6f5c]" checked={t.status === "done"} onChange={() => toggleTask(t.id)} aria-label={`Mark ${t.title} as ${t.status === "done" ? "open" : "done"}`} disabled={view === "sent" && t.assignee !== me!.id} />
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold ${t.status === "done" ? "text-quiet line-through" : "text-ink"}`}>{t.title}</p>
                    {t.detail && <p className="text-sm">{t.detail}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-quiet">
                      {t.priority === "high" && <Badge tone="danger">High priority</Badge>}
                      {t.rule ? <Badge tone="amber">Automation · {ruleName(t.rule)}</Badge> : by && <span>From {by.name}</span>}
                      {view === "sent" && <span>To {staffById(t.assignee)?.name}</span>}
                      {t.due && <span>Due {fmtDate(t.due)}</span>}
                      <span>Created {fmtDateTime(t.createdAt)}</span>
                      {p && (clinical
                        ? <Link href={`/access?patient=${p.id}`} className="font-semibold text-brand underline">{p.firstName} {p.lastName}</Link>
                        : <span>{p.id}</span>)}
                    </div>
                  </div>
                </li>
              );
            })}
            {sorted.length === 0 && <li className="py-6 text-center text-quiet">Nothing here.</li>}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-4 text-lg font-semibold">Assign a task</h3>
          <div className="space-y-3">
            <Field label="Task">
              <input className={inputCls} value={form.title} placeholder="e.g. Repeat Hb after transfusion" onChange={(e) => { setForm({ ...form, title: e.target.value }); setAdded(false); }} />
            </Field>
            <Field label="Assign to">
              <select className={inputCls} value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.title} · {presence[s.id] === "online" ? "online" : presence[s.id] === "busy" ? "in clinic" : "offline"}</option>)}
              </select>
            </Field>
            <div className="flex items-center gap-2 text-sm">
              <PresenceDot status={presence[form.assignee] ?? "offline"} /> {staffById(form.assignee)?.name} is {presence[form.assignee] === "online" ? "online now" : presence[form.assignee] === "busy" ? "in clinic" : "offline and will see it next sign-in"}
            </div>
            {clinical && (
              <Field label="Patient (optional)">
                <select className={inputCls} value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                  <option value="">None</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.id})</option>)}
                </select>
              </Field>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Priority">
                <select className={inputCls} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Task["priority"] })}>
                  <option value="normal">Normal</option><option value="high">High</option>
                </select>
              </Field>
              <Field label="Due">
                <input type="date" className={inputCls} value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
              </Field>
            </div>
            <Button disabled={form.title.trim().length < 4} onClick={() => {
              addTask({ title: form.title.trim(), assignee: form.assignee, patientId: form.patientId || undefined, priority: form.priority, due: form.due });
              setForm({ ...form, title: "" }); setAdded(true);
            }}>Assign task</Button>
            {added && <p className="text-sm text-brand">Assigned. They get a notification straight away.</p>}
          </div>
        </Card>
      </div>
    </>
  );
}

export default function TasksPage() {
  return <AppShell><Tasks /></AppShell>;
}
