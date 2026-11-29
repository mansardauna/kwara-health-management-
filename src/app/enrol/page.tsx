"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { FingerprintScanner } from "@/components/FingerprintScanner";
import { Avatar, Badge, Button, Card, Field, PageHeader, inputCls } from "@/components/ui";
import { nimcRegistry } from "@/lib/data";
import { age, fmtDate } from "@/lib/clinical";
import { useStore } from "@/lib/store";
import type { NimcRecord, Patient } from "@/lib/types";

const FINGERS = ["Right index", "Left index", "Right thumb (backup)"];

function Enrol() {
  const { patients, enrol, grantAccess } = useStore();
  const router = useRouter();
  const [nin, setNin] = useState("");
  const [checking, setChecking] = useState(false);
  const [rec, setRec] = useState<NimcRecord | null>(null);
  const [error, setError] = useState("");
  const [existing, setExisting] = useState<Patient | null>(null);
  const [extra, setExtra] = useState({ bloodGroup: "O+", genotype: "AA", nextOfKin: "", insurance: "KWSHIA" as Patient["insurance"] });
  const [captured, setCaptured] = useState(0);
  const [consent, setConsent] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);

  const verify = () => {
    setError(""); setRec(null); setExisting(null);
    if (!/^\d{11}$/.test(nin)) { setError("A NIN has 11 digits."); return; }
    const already = patients.find((p) => p.nin === nin);
    if (already) { setExisting(already); return; }
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      const r = nimcRegistry.find((x) => x.nin === nin);
      if (r) setRec(r);
      else setError("NIMC returned no match. Check the number with the patient, or issue a provisional Kwara Health ID and refer them to a NIMC enrolment centre.");
    }, 1100);
  };

  if (newId) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <p className="text-sm text-quiet">Record created</p>
        <h2 className="mt-1 text-3xl font-semibold">{newId}</h2>
        <p className="mt-2">Kwara Health ID issued to {rec?.firstName} {rec?.lastName}. The NIN is stored encrypted against this ID. A health card QR and SMS confirmation have been sent.</p>
        <Button className="mt-6" onClick={() => { grantAccess(newId, "fingerprint"); router.push(`/patients/${newId}`); }}>Open the new record</Button>
      </Card>
    );
  }

  return (
    <>
      <PageHeader title="Enrol a patient" subtitle="Verify the NIN with NIMC, capture fingerprints, record consent." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold">1. Verify the NIN</h3>
          <div className="mt-3 flex gap-2">
            <input className={inputCls} inputMode="numeric" maxLength={11} placeholder="11-digit NIN or vNIN" value={nin} onChange={(e) => setNin(e.target.value.replace(/\D/g, ""))} />
            <Button onClick={verify} disabled={checking}>{checking ? "Checking…" : "Verify with NIMC"}</Button>
          </div>
          <p className="mt-2 text-xs text-quiet">Demo NINs not yet enrolled: {nimcRegistry.map((r) => r.nin).join(", ")}</p>
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
          {existing && (
            <p className="mt-3 rounded-lg bg-amber-soft p-3 text-sm text-[#6d4a0c]">
              This NIN already has a record ({existing.id}). <Link className="font-semibold underline" href={`/access?patient=${existing.id}`}>Verify and open it</Link> instead of creating a duplicate.
            </p>
          )}
          {rec && (
            <div className="mt-5 flex items-center gap-4 rounded-xl border border-line bg-white p-4">
              <Avatar first={rec.firstName} last={rec.lastName} size={64} />
              <div className="text-sm">
                <p className="text-lg font-semibold text-ink">{rec.firstName} {rec.lastName} <Badge tone="brand">NIMC verified</Badge></p>
                <p>{rec.sex === "F" ? "Female" : "Male"} · born {fmtDate(rec.dob)} ({age(rec.dob)} yrs)</p>
                <p>{rec.lga} LGA · phone on file</p>
              </div>
            </div>
          )}
        </Card>

        {rec && (
          <Card>
            <h3 className="text-lg font-semibold">2. Health details</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label="Blood group">
                <select className={inputCls} value={extra.bloodGroup} onChange={(e) => setExtra({ ...extra, bloodGroup: e.target.value })}>
                  {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-", "Unknown"].map((x) => <option key={x}>{x}</option>)}
                </select>
              </Field>
              <Field label="Genotype">
                <select className={inputCls} value={extra.genotype} onChange={(e) => setExtra({ ...extra, genotype: e.target.value })}>
                  {["AA", "AS", "AC", "SS", "SC", "Unknown"].map((x) => <option key={x}>{x}</option>)}
                </select>
              </Field>
              <Field label="Insurance">
                <select className={inputCls} value={extra.insurance} onChange={(e) => setExtra({ ...extra, insurance: e.target.value as Patient["insurance"] })}>
                  <option>KWSHIA</option><option>NHIA</option><option>None</option>
                </select>
              </Field>
              <Field label="Next of kin and phone">
                <input className={inputCls} value={extra.nextOfKin} onChange={(e) => setExtra({ ...extra, nextOfKin: e.target.value })} />
              </Field>
            </div>

            <h3 className="mt-6 text-lg font-semibold">3. Capture fingerprints</h3>
            {captured < FINGERS.length ? (
              <div className="mt-3">
                <FingerprintScanner key={captured} compact allowFailDemo={false} label={`${FINGERS[captured]} finger`} onMatch={() => setCaptured((c) => c + 1)} />
                <p className="mt-2 text-center text-xs text-quiet">{captured} of {FINGERS.length} captured. Only encrypted templates are stored, never images.</p>
              </div>
            ) : <p className="mt-3 rounded-lg bg-brand-soft p-3 text-sm font-semibold text-brand">3 fingerprints captured and checked for duplicates</p>}

            <label className="mt-6 flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>The patient was told, in a language they understand, how their record and fingerprints are used and protected, and agreed.</span>
            </label>
            <Button className="mt-4" disabled={captured < FINGERS.length || !consent || extra.nextOfKin.trim().length < 3}
              onClick={() => setNewId(enrol(rec, extra))}>
              Create health record
            </Button>
          </Card>
        )}
      </div>
    </>
  );
}

export default function EnrolPage() {
  return <AppShell roles={["doctor", "nurse"]}><Enrol /></AppShell>;
}
