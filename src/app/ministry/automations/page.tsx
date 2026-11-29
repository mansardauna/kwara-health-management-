"use client";

import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card, PageHeader, Stat } from "@/components/ui";
import { fmtDateTime } from "@/lib/clinical";
import { useStore } from "@/lib/store";

const RUNNABLE = new Set(["refill-reminder", "critical-result", "low-stock", "insurance-claim"]);

function Automations() {
  const { rules, toggleRule, runRule, tasks, notifications, me } = useStore();
  const autoTasks = tasks.filter((t) => t.createdBy === "system");
  const latest = notifications.filter((n) => n.to === me!.id && n.kind === "system").slice(0, 3);

  return (
    <>
      <PageHeader title="Automation rules" subtitle="Routine follow-up the system does on its own, so staff can focus on patients." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Rules switched on" value={`${rules.filter((r) => r.enabled).length} / ${rules.length}`} tone="brand" />
        <Stat label="Runs to date" value={rules.reduce((s, r) => s + r.runs, 0).toLocaleString()} />
        <Stat label="Open tasks created by rules" value={autoTasks.filter((t) => t.status === "open").length} tone="amber" />
        <Stat label="Tasks closed" value={autoTasks.filter((t) => t.status === "done").length} />
      </div>

      {latest.length > 0 && (
        <Card className="mb-6 border-brand/40 bg-brand-soft">
          {latest.map((n) => <p key={n.id} className="text-sm text-brand"><b>{n.title}:</b> {n.body} <span className="text-quiet">· {fmtDateTime(n.time)}</span></p>)}
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {rules.map((r) => (
          <Card key={r.id} className={r.enabled ? "" : "opacity-70"}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold">{r.name}</h3>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <span className={r.enabled ? "text-brand" : "text-quiet"}>{r.enabled ? "On" : "Off"}</span>
                <button
                  role="switch"
                  aria-checked={r.enabled}
                  aria-label={`${r.name}: ${r.enabled ? "on" : "off"}`}
                  onClick={() => toggleRule(r.id)}
                  className={`relative h-7 w-12 rounded-full transition ${r.enabled ? "bg-brand" : "bg-line"}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${r.enabled ? "left-6" : "left-1"}`} />
                </button>
              </label>
            </div>
            <p className="mt-2 text-sm"><b className="text-ink">When:</b> {r.trigger}</p>
            <p className="text-sm"><b className="text-ink">Then:</b> {r.action}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-quiet">
              <span>{r.runs.toLocaleString()} runs{r.lastRun ? ` · last ${fmtDateTime(r.lastRun)}` : ""}</span>
              {RUNNABLE.has(r.id) ? (
                <Button variant="secondary" disabled={!r.enabled} onClick={() => runRule(r.id)}>Run now</Button>
              ) : <Badge>Runs on each event</Badge>}
            </div>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs text-quiet">Run counts are illustrative demo values. SMS, USSD and NCDC sharing are simulated.</p>
    </>
  );
}

export default function AutomationsPage() {
  return <AppShell roles={["ministry"]}><Automations /></AppShell>;
}
