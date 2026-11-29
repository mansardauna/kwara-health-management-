"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PrescribePanel } from "@/components/PrescribePanel";
import { Avatar, Badge, Button, Card, CardTitle, LinkButton } from "@/components/ui";
import { PresenceDot } from "@/components/Presence";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { age, drugById, drugLabel, facilityName, fmtDate, fmtDateTime, maskNin, staffById } from "@/lib/clinical";
import type { Patient, Staff } from "@/lib/types";

const TABS = ["Summary", "Medicines", "Visits", "Lab results", "Who opened this record"] as const;
type Tab = (typeof TABS)[number];

const METHOD_LABEL = { fingerprint: "Fingerprint", "photo-otp": "Photo + SMS code", "break-glass": "Break-glass" } as const;

function canSeeRestricted(me: Staff, p: Patient) {
  return me.clinic === "HIV" || p.medications.some((m) => m.restricted && m.prescriberId === me.id);
}

function Restricted({ what }: { what: string }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-paper px-3 py-2 text-sm text-quiet">
      Restricted {what}: visible only to the patient’s treating clinic team. It is still used in safety checks.
    </div>
  );
}

function RecordView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { patients, granted, me, accessLog, mar, prescriptions, closeRecord, recordDose, presence } = useStore();
  const [tab, setTab] = useState<Tab>("Summary");
  const [prescribing, setPrescribing] = useState(false);

  const p = patients.find((x) => x.id === id);
  if (!p || !me) return <Card>Patient not found.</Card>;

  const method = granted[p.id];
  if (!method) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <h2 className="text-2xl font-semibold">Record locked</h2>
        <p className="mt-2">This record opens only after the patient’s fingerprint is confirmed at this visit.</p>
        <div className="mt-6"><LinkButton href={`/access?patient=${p.id}`}>Verify patient</LinkButton></div>
      </Card>
    );
  }

  const close = () => { closeRecord(p.id); router.push("/dashboard"); };
  const header = (
    <Card className="mb-4">
      <div className="flex flex-wrap items-start gap-5">
        <Avatar first={p.firstName} last={p.lastName} size={72} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold">{p.firstName} {p.lastName}</h1>
            <Badge tone={method === "break-glass" ? "danger" : "brand"}>Opened by {METHOD_LABEL[method]}</Badge>
            {p.ward && <Badge tone="amber">{p.ward.name}, bed {p.ward.bed}</Badge>}
            {p.pregnant && <Badge tone="amber">Pregnant</Badge>}
          </div>
          <p className="mt-1 text-sm text-quiet">
            {p.id} · NIN {maskNin(p.nin)} · {p.sex === "F" ? "Female" : "Male"}, {age(p.dob)} years · {p.lga} LGA · Insurance: {p.insurance}
          </p>
          <p className="text-sm text-quiet">Blood group {p.bloodGroup} · Genotype {p.genotype} · Next of kin: {p.nextOfKin}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/messages?patient=${p.id}`} className="rounded-lg border border-line bg-card px-4 py-2 text-sm font-semibold text-ink hover:bg-paper">Message a colleague</Link>
          <Button variant="secondary" onClick={close}>Close record</Button>
        </div>
      </div>
      <div className={`mt-4 rounded-lg px-4 py-3 text-sm font-semibold ${p.allergies.length ? "bg-danger-soft text-danger" : "bg-brand-soft text-brand"}`}>
        {p.allergies.length
          ? `Allergies: ${p.allergies.map((a) => `${a.substance} (${a.reaction.toLowerCase()}, ${a.severity})`).join("; ")}`
          : "No known allergies"}
      </div>
    </Card>
  );

  const active = p.medications.filter((m) => m.status === "active");

  if (method === "break-glass") {
    return (
      <>
        <div className="mb-4 rounded-xl bg-danger p-4 text-sm text-white">
          <p className="font-semibold">Emergency summary · break-glass access</p>
          <p>Logged, sent to the medical director for review within 24 hours, and visible to the patient. Full history is hidden.</p>
        </div>
        {header}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle>Current medicines</CardTitle>
            <ul className="space-y-2 text-sm">
              {active.map((m) => (
                <li key={m.id}><b className="text-ink">{drugLabel(m.drugId)}</b> · {m.dose}, {m.frequency.toLowerCase()}{m.restricted && <> <Badge>Sensitive</Badge></>}</li>
              ))}
              {active.length === 0 && <li className="text-quiet">None recorded</li>}
            </ul>
          </Card>
          <Card>
            <CardTitle>Conditions</CardTitle>
            <ul className="space-y-2 text-sm">
              {p.conditions.map((c, i) => <li key={i}>{c.restricted ? <i className="text-quiet">Sensitive condition, details withheld</i> : c.name}</li>)}
              {p.conditions.length === 0 && <li className="text-quiet">None recorded</li>}
            </ul>
          </Card>
        </div>
      </>
    );
  }

  const seeRestricted = canSeeRestricted(me, p);
  const lastVitals = p.encounters.find((e) => e.vitals && (!e.restricted || seeRestricted))?.vitals;
  const myDoses = mar.filter((d) => d.patientId === p.id);
  const pendingRx = prescriptions.filter((r) => r.patientId === p.id && r.status === "pending");

  return (
    <>
      {header}
      {me.role === "doctor" && !prescribing && (
        <div className="mb-4"><Button onClick={() => setPrescribing(true)}>New prescription</Button></div>
      )}
      {prescribing && <div className="mb-4"><PrescribePanel patient={p} onDone={() => setPrescribing(false)} /></div>}

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap px-4 py-2 text-sm font-semibold ${tab === t ? "border-b-2 border-brand text-brand" : "text-quiet hover:text-ink"}`}>{t}</button>
        ))}
      </div>

      {tab === "Summary" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardTitle>Conditions</CardTitle>
            <ul className="space-y-2 text-sm">
              {p.conditions.map((c, i) => <li key={i}>{c.restricted && !seeRestricted ? <Restricted what="condition" /> : c.name}</li>)}
              {p.conditions.length === 0 && <li className="text-quiet">None recorded</li>}
            </ul>
          </Card>
          <Card>
            <CardTitle>Current medicines</CardTitle>
            <ul className="space-y-2 text-sm">
              {active.map((m) => m.restricted && !seeRestricted
                ? <li key={m.id}><Restricted what="medicine" /></li>
                : <li key={m.id}><b className="text-ink">{drugLabel(m.drugId)}</b><br /><span className="text-quiet">{m.dose}, {m.frequency.toLowerCase()} · {staffById(m.prescriberId)?.name}</span></li>)}
              {active.length === 0 && <li className="text-quiet">None</li>}
            </ul>
          </Card>
          <Card>
            <CardTitle>Latest vitals</CardTitle>
            {lastVitals ? (
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-quiet">Blood pressure</dt><dd className="font-semibold text-ink">{lastVitals.bp}</dd>
                <dt className="text-quiet">Pulse</dt><dd className="font-semibold text-ink">{lastVitals.pulse}/min</dd>
                <dt className="text-quiet">Temperature</dt><dd className="font-semibold text-ink">{lastVitals.temp} °C</dd>
                <dt className="text-quiet">SpO₂</dt><dd className="font-semibold text-ink">{lastVitals.spo2}%</dd>
                <dt className="text-quiet">Weight</dt><dd className="font-semibold text-ink">{lastVitals.weight} kg</dd>
              </dl>
            ) : <p className="text-sm text-quiet">None recorded</p>}
          </Card>
          {me.role === "nurse" && myDoses.length > 0 && (
            <Card className="lg:col-span-3">
              <CardTitle>Today’s medication round</CardTitle>
              <ul className="divide-y divide-line text-sm">
                {myDoses.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                    <span><b className="text-ink">{d.time}</b> · {drugById(d.drugId).name} · {d.dose}</span>
                    {d.status === "due" ? (
                      <span className="flex gap-2">
                        <Button onClick={() => recordDose(d.id, "given")}>Given</Button>
                        <Button variant="secondary" onClick={() => recordDose(d.id, "refused")}>Refused</Button>
                        <Button variant="secondary" onClick={() => recordDose(d.id, "missed")}>Missed</Button>
                      </span>
                    ) : <Badge tone={d.status === "given" ? "brand" : "amber"}>{d.status}</Badge>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {tab === "Medicines" && (
        <Card>
          {pendingRx.length > 0 && (
            <div className="mb-4 rounded-lg bg-amber-soft p-3 text-sm text-[#6d4a0c]">
              Waiting at the pharmacy: {pendingRx.map((r) => `${r.id} (${r.items.map((i) => drugLabel(i.drugId)).join(", ")}) prescribed by ${staffById(r.prescriberId)?.name}`).join("; ")}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-quiet">
                <tr><th className="py-2 pr-4">Medicine</th><th className="pr-4">Prescribed by</th><th className="pr-4">Dose</th><th className="pr-4">Started</th><th className="pr-4">Status</th><th className="pr-4">Refill due</th><th className="pr-4">Adherence</th><th className="pr-4">Batch</th><th>Facility</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {p.medications.map((m) => m.restricted && !seeRestricted ? (
                  <tr key={m.id}><td colSpan={9} className="py-2"><Restricted what="medicine" /></td></tr>
                ) : (
                  <tr key={m.id}>
                    <td className="py-2 pr-4 font-semibold text-ink">{drugLabel(m.drugId)}</td>
                    <td className="pr-4"><span className="flex items-center gap-2 whitespace-nowrap"><PresenceDot status={presence[m.prescriberId] ?? "offline"} ring={false} />{staffById(m.prescriberId)?.name ?? "–"}</span></td>
                    <td className="pr-4">{m.dose}, {m.frequency.toLowerCase()}</td>
                    <td className="pr-4">{fmtDate(m.startDate)}</td>
                    <td className="pr-4"><Badge tone={m.status === "active" ? "brand" : "neutral"}>{m.status}</Badge></td>
                    <td className="pr-4">{m.refillDue ? fmtDate(m.refillDue) : "–"}</td>
                    <td className="pr-4">{m.adherence != null ? <span className={m.adherence < 80 ? "font-semibold text-danger" : ""}>{m.adherence}%</span> : "–"}</td>
                    <td className="pr-4 font-mono text-xs">{m.batch ?? "–"}</td>
                    <td>{facilityName(m.facilityId)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "Visits" && (
        <div className="space-y-3">
          {p.encounters.map((e) => e.restricted && !seeRestricted ? <Restricted key={e.id} what="visit" /> : (
            <Card key={e.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">{fmtDate(e.date)} · {e.type} · {facilityName(e.facilityId)}</p>
                <Badge>ICD-11 {e.icd}</Badge>
              </div>
              <p className="mt-2 text-sm"><b className="text-ink">Complaint:</b> {e.complaint}</p>
              <p className="text-sm"><b className="text-ink">Diagnosis:</b> {e.diagnosis}</p>
              <p className="mt-1 text-sm">{e.notes}</p>
              <p className="mt-2 text-xs text-quiet">{staffById(e.staffId)?.name}</p>
            </Card>
          ))}
          {p.encounters.length === 0 && <Card>No visits yet.</Card>}
        </div>
      )}

      {tab === "Lab results" && (
        <Card>
          <ul className="divide-y divide-line text-sm">
            {p.labs.map((l) => (
              <li key={l.id} className="flex items-center justify-between py-2">
                <span>{fmtDate(l.date)} · <b className="text-ink">{l.test}</b></span>
                <span className="flex items-center gap-2">{l.value}{l.flag && <Badge tone={l.flag === "critical" ? "danger" : "amber"}>{l.flag}</Badge>}</span>
              </li>
            ))}
            {p.labs.length === 0 && <li className="py-2 text-quiet">No results.</li>}
          </ul>
        </Card>
      )}

      {tab === "Who opened this record" && (
        <Card>
          <p className="mb-3 text-sm">The patient sees this same list in the KwaraHealth+ app and by USSD.</p>
          <ul className="divide-y divide-line text-sm">
            {accessLog.filter((a) => a.patientId === p.id).map((a) => {
              const s = staffById(a.staffId);
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>{fmtDateTime(a.time)} · <b className="text-ink">{s?.name}</b>, {s?.title} · {facilityName(s?.facilityId ?? "")}</span>
                  <Badge tone={a.method === "break-glass" ? "danger" : "neutral"}>{METHOD_LABEL[a.method]}</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}

export default function PatientPage() {
  return (
    <AppShell roles={["doctor", "nurse"]}>
      <RecordView />
    </AppShell>
  );
}
