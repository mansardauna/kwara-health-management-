"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { age, drugById, drugLabel } from "@/lib/clinical";
import { FingerprintScanner } from "@/components/FingerprintScanner";
import { Badge, Button, Card, CardTitle, PageHeader, Stat } from "@/components/ui";
import { DoctorsOnDuty, MyTasksCard } from "@/components/DutyWidgets";

export function NurseDashboard() {
  const { patients, mar, recordDose } = useStore();
  const [confirming, setConfirming] = useState<string | null>(null);
  const inpatients = patients.filter((p) => p.ward);
  const due = mar.filter((d) => d.status === "due");
  const byId = (id: string) => patients.find((p) => p.id === id)!;
  const dose = mar.find((d) => d.id === confirming);
  const antenatal = patients.filter((p) => p.pregnant);

  return (
    <>
      <PageHeader title="Ward and medication round" subtitle="General Hospital Ilorin · day shift" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Inpatients on my wards" value={inpatients.length} />
        <Stat label="Doses due" value={due.length} tone="amber" />
        <Stat label="Doses given today" value={mar.filter((d) => d.status === "given").length} tone="brand" />
        <Stat label="High early-warning score" value={inpatients.filter((p) => (p.ward?.ews ?? 0) >= 5).length} tone="danger" hint="Score 5 or more: inform doctor" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Bed board</CardTitle>
          <ul className="space-y-3">
            {inpatients.map((p) => {
              const ews = p.ward!.ews;
              const dx = p.encounters[0]?.diagnosis;
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-3">
                  <div>
                    <p className="font-semibold text-ink">{p.ward!.name}, bed {p.ward!.bed} · {p.firstName} {p.lastName}</p>
                    <p className="text-sm text-quiet">{p.sex}, {age(p.dob)} yrs · {dx}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge tone={ews >= 5 ? "danger" : ews >= 3 ? "amber" : "brand"}>Early warning {ews}</Badge>
                    <Link href={`/access?patient=${p.id}`} className="text-xs font-semibold text-brand underline">Verify and open</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <CardTitle>Medication round</CardTitle>
          <p className="mb-3 text-sm text-quiet">Each dose is confirmed against the patient’s fingerprint before it is marked given.</p>
          <ul className="divide-y divide-line text-sm">
            {mar.map((d) => {
              const p = byId(d.patientId);
              return (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span><b className="text-ink">{d.time}</b> · {p.firstName} {p.lastName} (bed {p.ward?.bed}) · {drugById(d.drugId).name} {d.dose}</span>
                  {d.status === "due" ? (
                    <span className="flex gap-2">
                      <Button onClick={() => setConfirming(d.id)}>Give</Button>
                      <Button variant="secondary" onClick={() => recordDose(d.id, "refused")}>Refused</Button>
                    </span>
                  ) : <Badge tone={d.status === "given" ? "brand" : "amber"}>{d.status}</Badge>}
                </li>
              );
            })}
          </ul>
        </Card>

        <MyTasksCard />
        <DoctorsOnDuty />

        <Card className="lg:col-span-2">
          <CardTitle>Antenatal and immunisation due this week</CardTitle>
          <ul className="grid gap-3 text-sm md:grid-cols-3">
            {antenatal.map((p) => (
              <li key={p.id} className="rounded-xl border border-line bg-white p-3"><b className="text-ink">{p.firstName} {p.lastName}</b><br />Antenatal visit, 29 weeks · due 2 Dec</li>
            ))}
            <li className="rounded-xl border border-line bg-white p-3"><b className="text-ink">Baby of Amina Olaniyi</b><br />Penta 2, OPV 2, PCV 2 · due 1 Dec</li>
            <li className="rounded-xl border border-line bg-white p-3"><b className="text-ink">Baby of Ruth Ige</b><br />Measles 1 · overdue 4 days · <span className="text-danger">trace by phone</span></li>
          </ul>
        </Card>
      </div>

      {dose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 text-center">
            <p className="text-sm text-quiet">Confirm patient before giving</p>
            <p className="mb-1 text-lg font-semibold text-ink">{byId(dose.patientId).firstName} {byId(dose.patientId).lastName}</p>
            <p className="mb-6 text-sm">{drugLabel(dose.drugId)} · {dose.dose}</p>
            <FingerprintScanner compact allowFailDemo={false} label="Patient places finger" onMatch={() => { recordDose(dose.id, "given"); setConfirming(null); }} />
            <button className="mt-4 text-sm font-semibold text-quiet underline" onClick={() => setConfirming(null)}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}
