"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { fmtDateTime, maskPhone, staffById } from "@/lib/clinical";
import { naira } from "@/lib/ops";
import type { PayChannel } from "@/lib/types";
import { Badge, Button, Card, CardTitle, PageHeader, Stat } from "@/components/ui";

const CHANNELS: { id: PayChannel; hint: string }[] = [
  { id: "Card", hint: "Debit card on the desk terminal" },
  { id: "Bank transfer", hint: "Transfer to the KW-IRS collection account" },
  { id: "USSD", hint: "Patient dials the bank’s USSD code with the KW-IRS reference" },
  { id: "POS", hint: "POS agent at the hospital gate" },
];

type Tab = "unpaid" | "paid" | "covered";

export function BillingDashboard() {
  const { invoices, patients, prescriptions, collectPayment } = useStore();
  const [tab, setTab] = useState<Tab>("unpaid");
  const [selected, setSelected] = useState<string | null>(invoices.find((i) => i.status === "unpaid")?.id ?? null);
  const [channel, setChannel] = useState<PayChannel>("Card");
  const [processing, setProcessing] = useState(false);

  const list = invoices.filter((i) => i.status === tab);
  const inv = invoices.find((i) => i.id === selected);
  const patient = patients.find((p) => p.id === inv?.patientId);
  const rx = prescriptions.find((r) => r.id === inv?.rxId);
  const today = new Date().toISOString().slice(0, 10);
  const collectedToday = invoices.filter((i) => i.payment && i.payment.at.slice(0, 10) === today).reduce((s, i) => s + i.patientPays, 0);
  const claims = invoices.filter((i) => i.claim);
  const pname = (id: string) => { const p = patients.find((x) => x.id === id); return p ? `${p.firstName} ${p.lastName}` : id; };

  const pay = () => {
    if (!inv) return;
    setProcessing(true);
    setTimeout(() => { collectPayment(inv.id, channel); setProcessing(false); }, 1200);
  };

  return (
    <>
      <PageHeader title="KW-IRS payment desk" subtitle="General Hospital Ilorin · bills are raised automatically when a doctor prescribes" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Bills waiting" value={invoices.filter((i) => i.status === "unpaid").length} tone="amber" />
        <Stat label="Collected today" value={naira(collectedToday)} tone="brand" hint="Remitted to KW-IRS at close of day" />
        <Stat label="Insurance claims filed" value={claims.length} hint={`${naira(claims.reduce((s, i) => s + i.covered, 0))} to KWSHIA and NHIA`} />
        <Stat label="Free programme bills" value={invoices.filter((i) => i.status === "covered").length} hint="HIV, malaria and maternal care" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <div className="mb-4 flex gap-2">
            {([["unpaid", "Waiting"], ["paid", "Paid"], ["covered", "Fully covered"]] as [Tab, string][]).map(([t, l]) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === t ? "bg-brand text-white" : "text-ink hover:bg-paper"}`}>{l}</button>
            ))}
          </div>
          <ul className="space-y-2">
            {list.map((i) => (
              <li key={i.id}>
                <button onClick={() => setSelected(i.id)} className={`w-full rounded-xl border p-3 text-left text-sm ${i.id === selected ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-ink">{pname(i.patientId)}</p>
                    <p className="font-semibold text-ink">{naira(i.patientPays)}</p>
                  </div>
                  <p className="text-quiet">{i.id}{i.rxId ? ` · ${i.rxId}` : ""} · {fmtDateTime(i.createdAt)}</p>
                  {i.coveredBy && <p className="text-xs text-brand">{naira(i.covered)} covered by {i.coveredBy}</p>}
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="py-6 text-center text-sm text-quiet">Nothing here.</li>}
          </ul>
        </Card>

        <Card>
          {!inv || !patient ? <p className="text-quiet">Select a bill.</p> : (
            <>
              <CardTitle action={<Badge tone={inv.status === "unpaid" ? "amber" : "brand"}>{inv.status === "unpaid" ? "Awaiting payment" : inv.status === "paid" ? "Paid" : "Fully covered"}</Badge>}>
                {patient.firstName} {patient.lastName}
              </CardTitle>
              <p className="-mt-2 mb-4 text-sm text-quiet">{patient.id} · Insurance: {patient.insurance}{patient.pregnant ? " · Pregnant (free maternal care)" : ""}{rx ? ` · ${rx.id} by ${staffById(rx.prescriberId)?.name}` : ""}</p>

              <table className="w-full text-sm">
                <tbody className="divide-y divide-line">
                  {inv.items.map((l, k) => (
                    <tr key={k}><td className="py-2">{l.label}</td><td className="py-2 text-right tabular-nums">{naira(l.amount)}</td></tr>
                  ))}
                  <tr><td className="py-2 font-semibold text-ink">Total</td><td className="py-2 text-right font-semibold tabular-nums text-ink">{naira(inv.total)}</td></tr>
                  {inv.covered > 0 && <tr><td className="py-2 text-brand">Covered by {inv.coveredBy}</td><td className="py-2 text-right tabular-nums text-brand">− {naira(inv.covered)}</td></tr>}
                  <tr><td className="py-3 text-lg font-semibold text-ink">Patient pays</td><td className="py-3 text-right text-lg font-semibold tabular-nums text-ink">{naira(inv.patientPays)}</td></tr>
                </tbody>
              </table>
              {inv.claim && <p className="mt-1 text-xs text-quiet">Insurance claim {inv.claim} automatically.</p>}

              {inv.status === "unpaid" && (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-ink">Payment channel</p>
                  <div className="grid grid-cols-2 gap-2">
                    {CHANNELS.map((c) => (
                      <button key={c.id} onClick={() => setChannel(c.id)} className={`rounded-xl border p-3 text-left text-sm ${channel === c.id ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-brand"}`}>
                        <span className="block font-semibold text-ink">{c.id}</span>
                        <span className="text-xs text-quiet">{c.hint}</span>
                      </button>
                    ))}
                  </div>
                  <Button className="mt-4 w-full py-3" disabled={processing} onClick={pay}>
                    {processing ? "Confirming with KW-IRS…" : `Collect ${naira(inv.patientPays)} by ${channel}`}
                  </Button>
                  <p className="mt-2 text-xs text-quiet">Simulated. A live system would post to the KW-IRS collection platform and wait for its confirmation.</p>
                </div>
              )}

              {inv.payment && (
                <div className="mt-5 rounded-xl border border-brand/40 bg-brand-soft p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand">Kwara State Internal Revenue Service · receipt</p>
                  <p className="mt-2 font-mono text-lg font-semibold text-ink">{inv.payment.ref}</p>
                  <dl className="mt-2 grid grid-cols-2 gap-1">
                    <dt className="text-quiet">Amount</dt><dd className="font-semibold text-ink">{naira(inv.patientPays)}</dd>
                    <dt className="text-quiet">Channel</dt><dd>{inv.payment.channel}</dd>
                    <dt className="text-quiet">Paid</dt><dd>{fmtDateTime(inv.payment.at)}</dd>
                    <dt className="text-quiet">Collected by</dt><dd>{staffById(inv.payment.by)?.name}</dd>
                  </dl>
                  <p className="mt-3 text-brand">Receipt sent by SMS to {maskPhone(patient.phone)}.{inv.rxId ? " Pharmacy notified that the prescription can be dispensed." : ""}</p>
                </div>
              )}
              {inv.status === "covered" && <p className="mt-5 rounded-xl bg-brand-soft p-4 text-sm text-brand">Nothing to pay. The pharmacy can dispense straight away.</p>}
            </>
          )}
        </Card>
      </div>
    </>
  );
}
