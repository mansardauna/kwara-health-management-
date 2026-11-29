"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { TODAY, age, daysBetween, drugLabel, facilityName } from "@/lib/clinical";
import { Badge, Button, Card, CardTitle, PageHeader, Stat } from "@/components/ui";
import { DoctorsOnDuty, MyTasksCard } from "@/components/DutyWidgets";

const TRIAGE_TONE = { Emergency: "danger", Urgent: "amber", Routine: "neutral" } as const;

export function DoctorDashboard() {
  const { queue, patients, prescriptions, me } = useStore();
  const [reminded, setReminded] = useState<Record<string, boolean>>({});
  const byId = (id: string) => patients.find((p) => p.id === id)!;

  const waiting = queue.filter((q) => !q.seen);
  const myPending = prescriptions.filter((r) => r.prescriberId === me?.id && r.status === "pending");
  const critical = patients.flatMap((p) => p.labs.filter((l) => l.flag === "critical").map((l) => ({ p, l })));
  const overdue = patients.flatMap((p) =>
    p.medications
      .filter((m) => m.status === "active" && !m.restricted && m.refillDue && new Date(m.refillDue) < TODAY)
      .map((m) => ({ p, m, days: daysBetween(new Date(m.refillDue!), TODAY) })),
  );

  return (
    <>
      <PageHeader title="Today’s patients" subtitle={`${facilityName(me!.facilityId)} · Sunday 29 November 2026`} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Waiting" value={waiting.length} hint={`${queue.length - waiting.length} seen today`} />
        <Stat label="Emergency or urgent" value={waiting.filter((q) => q.triage !== "Routine").length} tone="amber" />
        <Stat label="Critical results" value={critical.length} tone={critical.length ? "danger" : "neutral"} />
        <Stat label="My prescriptions at pharmacy" value={myPending.length} tone="brand" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle>Queue</CardTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-quiet"><tr><th className="py-2 pr-3">Arrived</th><th className="pr-3">Patient</th><th className="pr-3">Triage</th><th className="pr-3">Reason</th><th></th></tr></thead>
              <tbody className="divide-y divide-line">
                {queue.map((q) => {
                  const p = byId(q.patientId);
                  return (
                    <tr key={q.patientId} className={q.seen ? "opacity-50" : ""}>
                      <td className="py-3 pr-3 font-semibold text-ink">{q.arrived}</td>
                      <td className="pr-3"><b className="text-ink">{p.firstName} {p.lastName}</b><br /><span className="text-xs text-quiet">{p.sex}, {age(p.dob)} yrs · {p.id}</span></td>
                      <td className="pr-3"><Badge tone={TRIAGE_TONE[q.triage]}>{q.triage}</Badge></td>
                      <td className="pr-3">{q.reason}</td>
                      <td className="text-right">
                        {q.seen ? <Badge tone="brand">Seen</Badge> : (
                          <Link href={`/access?patient=${p.id}`} className="whitespace-nowrap rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#185a4a]">Verify and open</Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-6">
          <MyTasksCard />
          <Card>
            <CardTitle>Critical results</CardTitle>
            <ul className="space-y-3 text-sm">
              {critical.map(({ p, l }) => (
                <li key={l.id} className="rounded-lg border border-danger/30 bg-danger-soft p-3 text-danger">
                  <b>{p.firstName} {p.lastName}</b>: {l.test} {l.value}
                  <p className="text-xs">Also sent to your phone by SMS.</p>
                </li>
              ))}
              {critical.length === 0 && <li className="text-quiet">None</li>}
            </ul>
          </Card>
          <Card>
            <CardTitle>Missed refills</CardTitle>
            <ul className="space-y-3 text-sm">
              {overdue.map(({ p, m, days }) => (
                <li key={m.id} className="flex items-start justify-between gap-3">
                  <span><b className="text-ink">{p.firstName} {p.lastName}</b> · {p.lga}<br />{drugLabel(m.drugId)}: {days} days overdue{m.adherence != null && `, adherence ${m.adherence}%`}</span>
                  <Button variant="secondary" disabled={reminded[m.id]} onClick={() => setReminded((r) => ({ ...r, [m.id]: true }))}>
                    {reminded[m.id] ? "SMS sent" : "Send SMS"}
                  </Button>
                </li>
              ))}
              {overdue.length === 0 && <li className="text-quiet">None</li>}
            </ul>
          </Card>
          <DoctorsOnDuty />
        </div>
      </div>
    </>
  );
}
