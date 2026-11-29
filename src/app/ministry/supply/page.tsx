"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card, CardTitle, PageHeader, inputCls } from "@/components/ui";
import { useStore } from "@/lib/store";
import { facilities } from "@/lib/data";
import { daysOfStock, drugLabel, facilityName, fmtDate, stockQty } from "@/lib/clinical";

const TRACER = ["al", "amox500", "metf500", "oxy10", "fes200"];

function cellTone(days: number) {
  if (days === 0) return "bg-danger text-white";
  if (days < 14) return "bg-danger-soft text-danger";
  if (days < 30) return "bg-amber-soft text-[#7a520f]";
  return "bg-brand-soft text-brand";
}

function Supply() {
  const { stock, patients } = useStore();
  const [batch, setBatch] = useState("");
  const [searched, setSearched] = useState("");
  const sites = facilities.filter((f) => f.type !== "Ministry");

  const q = searched.trim().toUpperCase();
  const holding = q ? stock.filter((l) => l.batches.some((b) => b.batch === q && b.qty > 0)) : [];
  const received = q ? patients.flatMap((p) => p.medications.filter((m) => m.batch === q).map((m) => ({ p, m }))) : [];

  return (
    <>
      <PageHeader title="Drug supply and recalls" subtitle="Days of stock left for tracer medicines at each facility, from real consumption." />
      <Card className="mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-quiet">
              <tr><th className="py-2 pr-4">Facility</th>{TRACER.map((d) => <th key={d} className="px-2 text-center">{drugLabel(d)}</th>)}</tr>
            </thead>
            <tbody>
              {sites.map((f) => (
                <tr key={f.id} className="border-t border-line">
                  <td className="py-2 pr-4"><b className="text-ink">{f.name}</b><br /><span className="text-xs text-quiet">{f.type} · {f.lga}</span></td>
                  {TRACER.map((d) => {
                    const line = stock.find((s) => s.facilityId === f.id && s.drugId === d);
                    if (!line) return <td key={d} className="px-2 text-center text-quiet">–</td>;
                    const days = daysOfStock(line);
                    return (
                      <td key={d} className="px-2 py-2 text-center">
                        <span className={`inline-block min-w-20 rounded-lg px-2 py-1 text-xs font-semibold ${cellTone(days)}`} title={`${stockQty(line)} units`}>
                          {days === 0 ? "Out" : `${days} days`}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-quiet">Red: out or under 14 days. Amber: under 30 days. Green: 30 days or more. Move stock from green to red cells before ordering more.</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Batch recall search</CardTitle>
          <p className="mb-3 text-sm">Enter a batch number from a NAFDAC recall to find every facility holding it and every patient who received it.</p>
          <div className="flex gap-2">
            <input className={inputCls} placeholder="e.g. AMX-2502 or AML-2407" value={batch} onChange={(e) => setBatch(e.target.value)} />
            <Button onClick={() => setSearched(batch)}>Search</Button>
          </div>
          {q && (
            <div className="mt-4 space-y-3 text-sm">
              <p className="font-semibold text-ink">{holding.length} facilit{holding.length === 1 ? "y" : "ies"} holding {q}</p>
              <ul className="space-y-1">
                {holding.map((l) => <li key={l.facilityId}>{facilityName(l.facilityId)}: {l.batches.find((b) => b.batch === q)!.qty} units of {drugLabel(l.drugId)}</li>)}
              </ul>
              <p className="font-semibold text-ink">{received.length} patient{received.length === 1 ? "" : "s"} received {q}</p>
              <ul className="space-y-1">
                {received.map(({ p, m }) => <li key={m.id}>{p.id} · {p.lga} · from {fmtDate(m.startDate)} · contact by SMS</li>)}
              </ul>
              {(holding.length > 0 || received.length > 0) && <Button variant="danger">Issue recall notice</Button>}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Leakage flags</CardTitle>
          <p className="mb-3 text-sm">Stock that left a facility with no prescription, patient fingerprint or approved transfer.</p>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start justify-between gap-3 rounded-xl border border-line bg-white p-3">
              <span><b className="text-ink">PHC Kaiama · Metformin 500 mg</b><br />2,400 tablets issued in 14 days; 310 matched to patients.</span>
              <Badge tone="danger">Investigate</Badge>
            </li>
            <li className="flex items-start justify-between gap-3 rounded-xl border border-line bg-white p-3">
              <span><b className="text-ink">PHC Oke-Oyi · Artemether-lumefantrine</b><br />Stock fell to zero with 64 doses unaccounted for.</span>
              <Badge tone="amber">Review</Badge>
            </li>
          </ul>
          <p className="mt-3 text-xs text-quiet">Illustrative flags for the demo.</p>
        </Card>
      </div>
    </>
  );
}

export default function SupplyPage() {
  return <AppShell roles={["ministry"]}><Supply /></AppShell>;
}
