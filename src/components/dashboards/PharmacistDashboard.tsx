"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { age, checkDrug, daysOfStock, drugById, drugLabel, fmtDateTime, nearExpiry, staffById, stockQty } from "@/lib/clinical";
import { FingerprintScanner } from "@/components/FingerprintScanner";
import { AlertList } from "@/components/PrescribePanel";
import { Badge, Button, Card, CardTitle, PageHeader, Stat } from "@/components/ui";
import { PresenceDot, PRESENCE_LABEL } from "@/components/Presence";
import { naira } from "@/lib/ops";
import Link from "next/link";

export function PharmacistDashboard() {
  const { prescriptions, patients, stock, me, dispense, invoices, presence } = useStore();
  const facility = me!.facilityId;
  const pending = prescriptions.filter((r) => r.status === "pending" && r.facilityId === facility);
  const done = prescriptions.filter((r) => r.status === "dispensed" && r.facilityId === facility);
  const [selected, setSelected] = useState<string | null>(pending[0]?.id ?? null);
  const [confirmed, setConfirmed] = useState(false);
  const [batches, setBatches] = useState<Record<string, string>>({});
  const [justDone, setJustDone] = useState<string | null>(null);

  const myStock = stock.filter((s) => s.facilityId === facility);
  const low = myStock.filter((s) => daysOfStock(s) < 14);
  const expiring = myStock.flatMap((s) => s.batches.filter((b) => b.qty > 0 && nearExpiry(b.expiry)));

  const rx = pending.find((r) => r.id === selected);
  const patient = patients.find((p) => p.id === rx?.patientId);
  const lineFor = (drugId: string) => myStock.find((s) => s.drugId === drugId);

  const defaultBatches = useMemo(() => {
    const out: Record<string, string> = {};
    rx?.items.forEach((i) => {
      const b = [...(lineFor(i.drugId)?.batches ?? [])].filter((x) => x.qty > 0).sort((a, z) => a.expiry.localeCompare(z.expiry))[0];
      if (b) out[i.drugId] = b.batch;
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rx?.id, stock]);
  const chosen = { ...defaultBatches, ...batches };

  const billFor = (rxId: string) => invoices.find((i) => i.rxId === rxId);
  const bill = rx ? billFor(rx.id) : undefined;
  const unpaid = bill?.status === "unpaid";
  const prescriber = rx ? staffById(rx.prescriberId) : undefined;
  const shortItems = rx?.items.filter((i) => stockQty(lineFor(i.drugId)) < i.quantity) ?? [];

  const pick = (id: string) => { setSelected(id); setConfirmed(false); setBatches({}); setJustDone(null); };

  return (
    <>
      <PageHeader title="Prescription queue" subtitle="General Hospital Ilorin pharmacy" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Waiting to dispense" value={pending.length} tone="amber" />
        <Stat label="Dispensed today" value={done.length} tone="brand" />
        <Stat label="Lines under 14 days’ stock" value={low.length} tone={low.length ? "danger" : "neutral"} />
        <Stat label="Batches expiring in 90 days" value={expiring.length} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Card>
          <CardTitle>Waiting</CardTitle>
          <ul className="space-y-2">
            {pending.map((r) => {
              const p = patients.find((x) => x.id === r.patientId)!;
              return (
                <li key={r.id}>
                  <button onClick={() => pick(r.id)} className={`w-full rounded-xl border p-3 text-left text-sm ${r.id === selected ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand"}`}>
                    <p className="font-semibold text-ink">{p.firstName} {p.lastName} · {r.id}</p>
                    <p className="text-quiet">{r.items.length} item{r.items.length > 1 ? "s" : ""} · {staffById(r.prescriberId)?.name} · {fmtDateTime(r.createdAt)}</p>
                    <span className="mt-1 flex flex-wrap gap-1">
                      {(() => { const b = billFor(r.id); return b ? <Badge tone={b.status === "unpaid" ? "amber" : "brand"}>{b.status === "unpaid" ? `Awaiting ${naira(b.patientPays)}` : b.status === "paid" ? "Paid" : "Covered"}</Badge> : null; })()}
                      {r.overrideReason && <Badge tone="danger">Prescriber overrode a warning</Badge>}
                    </span>
                  </button>
                </li>
              );
            })}
            {pending.length === 0 && <li className="text-sm text-quiet">Queue is clear. New e-prescriptions from doctors appear here.</li>}
          </ul>
          {done.length > 0 && (
            <>
              <p className="mb-2 mt-6 text-sm font-semibold text-ink">Dispensed</p>
              <ul className="space-y-1 text-sm text-quiet">
                {done.slice(0, 5).map((r) => <li key={r.id}>{r.id} · {patients.find((p) => p.id === r.patientId)?.firstName} · {r.dispensedAt ? fmtDateTime(r.dispensedAt) : ""}</li>)}
              </ul>
            </>
          )}
        </Card>

        <Card>
          {justDone && (
            <div className="rounded-xl bg-brand-soft p-4 text-brand">
              <p className="font-semibold">{justDone} dispensed</p>
              <p className="text-sm">Stock updated, batch numbers saved to the patient’s medication history, refill reminder scheduled.</p>
            </div>
          )}
          {!justDone && rx && patient && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl font-semibold">{patient.firstName} {patient.lastName}</h3>
                  <p className="text-sm text-quiet">{patient.id} · {patient.sex}, {age(patient.dob)} yrs · {patient.insurance}{patient.pregnant ? " · Pregnant" : ""}</p>
                </div>
                <Badge>{rx.id}</Badge>
              </div>
              <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-semibold ${patient.allergies.length ? "bg-danger-soft text-danger" : "bg-brand-soft text-brand"}`}>
                {patient.allergies.length ? `Allergies: ${patient.allergies.map((a) => a.substance).join(", ")}` : "No known allergies"}
              </p>
              {prescriber && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <PresenceDot status={presence[prescriber.id] ?? "offline"} ring={false} />
                    Prescribed by <b className="text-ink">{prescriber.name}</b> ({prescriber.licence}) · {PRESENCE_LABEL[presence[prescriber.id] ?? "offline"]}
                  </span>
                  <Link href={`/messages?with=${prescriber.id}&patient=${patient.id}`} className="font-semibold text-brand underline">Message</Link>
                </div>
              )}
              {bill && (
                <p className={`mt-2 rounded-lg px-3 py-2 text-sm ${unpaid ? "bg-amber-soft text-[#6d4a0c]" : "bg-brand-soft text-brand"}`}>
                  {unpaid
                    ? `Awaiting payment of ${naira(bill.patientPays)} at the KW-IRS desk (${bill.id}). You’ll be notified when it’s paid.`
                    : bill.status === "paid"
                      ? `Paid ${naira(bill.patientPays)} · ${bill.payment?.ref}${bill.covered ? ` · ${naira(bill.covered)} covered by ${bill.coveredBy}` : ""}`
                      : `Fully covered by ${bill.coveredBy}. Nothing to pay.`}
                </p>
              )}
              {rx.overrideReason && <p className="mt-2 text-sm"><b className="text-ink">Prescriber’s override reason:</b> {rx.overrideReason}</p>}

              <ul className="mt-4 space-y-3">
                {rx.items.map((i) => {
                  const line = lineFor(i.drugId);
                  const others = rx.items.filter((x) => x.drugId !== i.drugId).map((x) => x.drugId);
                  const alerts = checkDrug({ ...patient, medications: patient.medications.filter((m) => m.drugId !== i.drugId) }, i.drugId, others);
                  const avail = stockQty(line);
                  return (
                    <li key={i.drugId} className="rounded-xl border border-line bg-white p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p><b className="text-ink">{drugLabel(i.drugId)}</b> · {i.dose}, {i.frequency.toLowerCase()} × {i.durationDays} days · <b>qty {i.quantity}</b></p>
                        <Badge tone={avail >= i.quantity ? "brand" : "danger"}>{avail.toLocaleString()} in stock</Badge>
                      </div>
                      {drugById(i.drugId).controlled && <p className="mt-1 text-[#7a520f]">Controlled drug: second pharmacist sign-off required.</p>}
                      {line && (
                        <label className="mt-2 flex items-center gap-2">
                          <span className="text-quiet">Batch</span>
                          <select className="rounded-lg border border-line bg-white px-2 py-1" value={chosen[i.drugId] ?? ""} onChange={(e) => setBatches((b) => ({ ...b, [i.drugId]: e.target.value }))}>
                            {line.batches.filter((b) => b.qty > 0).map((b) => (
                              <option key={b.batch} value={b.batch}>{b.batch} · exp {b.expiry} · {b.qty} left{nearExpiry(b.expiry) ? " · expiring soon" : ""}</option>
                            ))}
                          </select>
                        </label>
                      )}
                      {alerts.length > 0 && <div className="mt-2"><AlertList alerts={alerts} /></div>}
                    </li>
                  );
                })}
              </ul>

              {shortItems.length > 0 ? (
                <p className="mt-4 rounded-lg bg-danger-soft p-3 text-sm text-danger">Not enough stock for {shortItems.map((i) => drugById(i.drugId).name).join(", ")}. Raise a requisition from Stock and expiry, or refer the patient to a nearby facility with stock.</p>
              ) : (
                <div className="mt-6 grid items-center gap-6 border-t border-line pt-6 md:grid-cols-2">
                  {!confirmed ? (
                    <FingerprintScanner compact label="Patient confirms collection" onMatch={() => setConfirmed(true)} />
                  ) : (
                    <p className="rounded-xl bg-brand-soft p-4 text-center font-semibold text-brand">Patient confirmed by fingerprint</p>
                  )}
                  <div className="space-y-2 text-sm">
                    <p>Dispensing records the batch, updates stock and starts refill tracking. It cannot be dispensed twice.</p>
                    {unpaid && <p className="font-semibold text-[#9a6a14]">Dispensing unlocks once the bill is paid.</p>}
                    <Button disabled={!confirmed || unpaid} onClick={() => { dispense(rx.id, chosen); setJustDone(rx.id); setSelected(null); }}>Dispense and counsel</Button>
                  </div>
                </div>
              )}
            </>
          )}
          {!justDone && !rx && <p className="text-quiet">Select a prescription from the queue.</p>}
        </Card>
      </div>
    </>
  );
}
