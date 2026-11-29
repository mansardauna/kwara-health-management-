"use client";

import { useMemo, useState } from "react";
import { drugs } from "@/lib/data";
import { checkDrug, drugById, drugLabel, stockQty, type SafetyAlert } from "@/lib/clinical";
import { useStore } from "@/lib/store";
import type { Patient, PrescriptionItem } from "@/lib/types";
import { Badge, Button, Card, Field, inputCls } from "./ui";

const FREQ: Record<string, number> = {
  "Once daily": 1,
  "Twice daily": 2,
  "Three times daily": 3,
  "Every 6 hours": 4,
  "At night": 1,
};

export function AlertList({ alerts }: { alerts: SafetyAlert[] }) {
  if (!alerts.length) return null;
  return (
    <ul className="space-y-2">
      {alerts.map((a, i) => (
        <li key={i} className={`rounded-lg border p-3 text-sm ${a.level === "moderate" ? "border-amber/50 bg-amber-soft text-[#6d4a0c]" : "border-danger/40 bg-danger-soft text-danger"}`}>
          <p className="font-semibold">{a.level === "block" ? "Stop: " : a.level === "major" ? "Major: " : "Caution: "}{a.title}</p>
          <p>{a.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function PrescribePanel({ patient, onDone }: { patient: Patient; onDone: () => void }) {
  const { prescribe, stock, me } = useStore();
  const [items, setItems] = useState<PrescriptionItem[]>([]);
  const [drugId, setDrugId] = useState(drugs[0].id);
  const [dose, setDose] = useState(drugs[0].strength);
  const [freq, setFreq] = useState("Twice daily");
  const [days, setDays] = useState(5);
  const [override, setOverride] = useState("");
  const [sentId, setSentId] = useState<string | null>(null);

  const facility = me?.facilityId ?? "gh-ilorin";
  const inStock = (id: string) => stockQty(stock.find((s) => s.facilityId === facility && s.drugId === id));

  const draftAlerts = useMemo(() => checkDrug(patient, drugId, items.map((i) => i.drugId)), [patient, drugId, items]);
  const allAlerts = useMemo(
    () => items.flatMap((it, idx) => checkDrug(patient, it.drugId, items.filter((_, j) => j < idx).map((x) => x.drugId))),
    [patient, items],
  );
  const needsOverride = allAlerts.some((a) => a.level === "block" || a.level === "major");
  const qty = (FREQ[freq] ?? 1) * days;

  const add = () => {
    setItems((xs) => [...xs, { drugId, dose, frequency: freq, durationDays: days, quantity: qty }]);
  };

  if (sentId) {
    return (
      <Card className="border-brand">
        <p className="text-lg font-semibold text-ink">Prescription {sentId} sent to the pharmacy</p>
        <p className="mt-1 text-sm">The pharmacist will confirm the patient by fingerprint before dispensing. Sign in as the pharmacist to see it in the queue.</p>
        <Button className="mt-4" variant="secondary" onClick={onDone}>Close</Button>
      </Card>
    );
  }

  return (
    <Card className="border-brand">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold">New e-prescription</h3>
        <button onClick={onDone} className="text-sm font-semibold text-quiet hover:text-ink">Cancel</button>
      </div>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1.3fr_0.8fr]">
        <Field label="Medicine (Kwara Essential Medicines List)">
          <select className={inputCls} value={drugId} onChange={(e) => { setDrugId(e.target.value); setDose(drugById(e.target.value).strength); }}>
            {drugs.map((d) => {
              const q = inStock(d.id);
              return <option key={d.id} value={d.id}>{d.name} {d.strength} {d.form}{q === 0 ? " · out of stock" : ` · ${q.toLocaleString()} in stock`}</option>;
            })}
          </select>
        </Field>
        <Field label="Dose">
          <input className={inputCls} value={dose} onChange={(e) => setDose(e.target.value)} />
        </Field>
        <Field label="Frequency">
          <select className={inputCls} value={freq} onChange={(e) => setFreq(e.target.value)}>
            {Object.keys(FREQ).map((f) => <option key={f}>{f}</option>)}
          </select>
        </Field>
        <Field label="Days">
          <input type="number" min={1} max={90} className={inputCls} value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value)))} />
        </Field>
      </div>

      <div className="mt-4 space-y-3">
        {draftAlerts.length > 0 ? <AlertList alerts={draftAlerts} /> : <p className="text-sm text-brand">No allergy, interaction or pregnancy problems found for {drugById(drugId).name}.</p>}
        {drugById(drugId).controlled && <p className="text-sm text-[#7a520f]">Controlled drug: the pharmacist will need a second sign-off.</p>}
        <Button variant="secondary" onClick={add}>Add to prescription ({qty} {drugById(drugId).form}s)</Button>
      </div>

      {items.length > 0 && (
        <div className="mt-6 border-t border-line pt-4">
          <p className="mb-2 text-sm font-semibold text-ink">On this prescription</p>
          <ul className="space-y-2">
            {items.map((it, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
                <span><b className="text-ink">{drugLabel(it.drugId)}</b> · {it.dose}, {it.frequency.toLowerCase()} for {it.durationDays} days · qty {it.quantity}</span>
                <button className="text-quiet hover:text-danger" onClick={() => setItems((xs) => xs.filter((_, j) => j !== i))}>Remove</button>
              </li>
            ))}
          </ul>
          {needsOverride && (
            <div className="mt-4 space-y-2">
              <Badge tone="danger">Safety override needed</Badge>
              <Field label="Reason for prescribing despite the warnings (recorded against your licence)">
                <textarea className={inputCls} rows={2} value={override} onChange={(e) => setOverride(e.target.value)} />
              </Field>
            </div>
          )}
          <Button className="mt-4" disabled={needsOverride && override.trim().length < 10}
            onClick={() => setSentId(prescribe(patient.id, items, needsOverride ? override : undefined))}>
            Sign and send to pharmacy
          </Button>
        </div>
      )}
    </Card>
  );
}
