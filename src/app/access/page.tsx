"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FingerprintScanner } from "@/components/FingerprintScanner";
import { Avatar, Badge, Button, Card, Field, PageHeader, inputCls } from "@/components/ui";
import { useStore } from "@/lib/store";
import { age, maskNin, maskPhone } from "@/lib/clinical";
import { OTP_DEMO } from "@/lib/data";
import type { Patient } from "@/lib/types";

type Mode = "search" | "verify" | "fallback" | "breakglass";

function AccessFlow() {
  const { patients, grantAccess } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const pre = patients.find((p) => p.id === params.get("patient"));

  const [mode, setMode] = useState<Mode>(pre ? "verify" : "search");
  const [patient, setPatient] = useState<Patient | undefined>(pre);
  const [q, setQ] = useState("");
  const [oneToMany, setOneToMany] = useState(false);
  const [atScanner, setAtScanner] = useState(patients[0]?.id ?? "");
  const [photoOk, setPhotoOk] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [bgReason, setBgReason] = useState("");
  const [bgType, setBgType] = useState("Unconscious or unresponsive");

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    return patients.filter((p) =>
      p.nin.includes(t) || p.id.toLowerCase().includes(t) || p.phone.includes(t) ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(t),
    ).slice(0, 6);
  }, [q, patients]);

  const open = (p: Patient, method: "fingerprint" | "photo-otp" | "break-glass", reason?: string) => {
    grantAccess(p.id, method, reason);
    router.push(`/patients/${p.id}`);
  };

  return (
    <>
      <PageHeader title="Open a patient record" subtitle="The record opens only when the patient’s fingerprint confirms they are present." />

      {mode === "search" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="text-lg font-semibold">1. Identify the patient</h3>
            <p className="mb-4 text-sm text-quiet">Search by NIN, Kwara Health ID, phone number or name.</p>
            <input className={inputCls} placeholder="e.g. 20481736592, KH-100231 or Bisola" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
            <div className="mt-4 space-y-2">
              {results.map((p) => (
                <button key={p.id} onClick={() => { setPatient(p); setMode("verify"); }} className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-3 text-left hover:border-brand">
                  <Avatar first={p.firstName} last={p.lastName} size={40} />
                  <div className="flex-1">
                    <p className="font-semibold text-ink">{p.firstName} {p.lastName}</p>
                    <p className="text-xs text-quiet">{p.id} · NIN {maskNin(p.nin)} · {p.sex}, {age(p.dob)} yrs · {p.lga}</p>
                  </div>
                </button>
              ))}
              {q.trim().length >= 2 && results.length === 0 && (
                <p className="text-sm text-quiet">No one found. <Link className="font-semibold text-brand underline" href="/enrol">Enrol a new patient</Link></p>
              )}
            </div>
            <p className="mt-4 text-xs text-quiet">Try: <b>Bisola</b> (allergy and interaction checks), <b>Hauwa</b> (restricted HIV record) or <b>Fatima</b> (pregnancy).</p>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold">No card or number?</h3>
            <p className="mb-4 text-sm text-quiet">Search the whole state register by fingerprint alone (1:N match).</p>
            {!oneToMany ? (
              <Button variant="secondary" onClick={() => setOneToMany(true)}>Scan without an ID</Button>
            ) : (
              <div className="space-y-4">
                <Field label="Demo: who is at the scanner?">
                  <select className={inputCls} value={atScanner} onChange={(e) => setAtScanner(e.target.value)}>
                    {patients.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                  </select>
                </Field>
                <FingerprintScanner
                  compact
                  label="Patient places finger"
                  onMatch={() => { const p = patients.find((x) => x.id === atScanner)!; setPatient(p); open(p, "fingerprint"); }}
                />
              </div>
            )}
            <hr className="my-6 border-line" />
            <h3 className="text-lg font-semibold text-danger">Emergency</h3>
            <p className="mb-3 text-sm text-quiet">Patient cannot give consent and cannot be identified by fingerprint.</p>
            <Button variant="danger" onClick={() => { setMode("breakglass"); }}>Break-glass access</Button>
          </Card>
        </div>
      )}

      {mode !== "search" && patient && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card>
            <div className="flex items-center gap-4">
              <Avatar first={patient.firstName} last={patient.lastName} size={72} />
              <div>
                <p className="text-xl font-semibold text-ink">{patient.firstName} {patient.lastName}</p>
                <p className="text-sm text-quiet">{patient.id} · {patient.sex}, {age(patient.dob)} years · {patient.lga}</p>
                <p className="text-sm text-quiet">NIN {maskNin(patient.nin)} <Badge tone="brand">NIMC verified</Badge></p>
              </div>
            </div>
            <p className="mt-4 text-sm">The photo shown is from the patient’s NIMC record. Check it matches the person in front of you.</p>
            <button className="mt-4 text-sm font-semibold text-brand underline" onClick={() => { setPatient(undefined); setMode("search"); }}>Choose a different patient</button>
          </Card>

          <Card>
            {mode === "verify" && (
              <>
                <h3 className="mb-6 text-lg font-semibold">2. Confirm the patient is present</h3>
                <FingerprintScanner label="Ask the patient to place their finger" onMatch={() => open(patient, "fingerprint")} onFail={() => setMode("fallback")} />
                <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
                  <Button variant="ghost" onClick={() => setMode("fallback")}>Fingerprint won’t read</Button>
                  <Button variant="ghost" className="text-danger hover:bg-danger-soft" onClick={() => setMode("breakglass")}>Emergency: break-glass</Button>
                </div>
              </>
            )}

            {mode === "fallback" && (
              <div className="space-y-5">
                <h3 className="text-lg font-semibold">Fallback check</h3>
                <label className="flex items-start gap-3 rounded-xl border border-line bg-white p-4">
                  <input type="checkbox" className="mt-1" checked={photoOk} onChange={(e) => setPhotoOk(e.target.checked)} />
                  <span className="text-sm"><b className="text-ink">The NIMC photo matches the patient.</b><br />You confirm this under your licence. It is recorded in the access log.</span>
                </label>
                <div className="rounded-xl border border-line bg-white p-4">
                  <p className="text-sm font-semibold text-ink">One-time code to the patient’s phone</p>
                  {!otpSent ? (
                    <Button className="mt-3" variant="secondary" disabled={!photoOk} onClick={() => setOtpSent(true)}>Send code to {maskPhone(patient.phone)}</Button>
                  ) : (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-quiet">Sent by SMS. Demo code: <b>{OTP_DEMO}</b></p>
                      <input className={inputCls} inputMode="numeric" maxLength={4} placeholder="4-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} />
                      {otp.length === 4 && otp !== OTP_DEMO && <p className="text-sm text-danger">That code is wrong.</p>}
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button disabled={!photoOk || otp !== OTP_DEMO} onClick={() => open(patient, "photo-otp")}>Open record</Button>
                  <Button variant="secondary" onClick={() => setMode("verify")}>Back to scanner</Button>
                </div>
              </div>
            )}

            {mode === "breakglass" && <BreakGlass reason={bgReason} setReason={setBgReason} type={bgType} setType={setBgType} onConfirm={() => open(patient, "break-glass", `${bgType}: ${bgReason}`)} onCancel={() => setMode("verify")} />}
          </Card>
        </div>
      )}

      {mode === "breakglass" && !patient && (
        <Card className="max-w-2xl">
          <Field label="Demo: which patient is this?">
            <select className={inputCls} value={atScanner} onChange={(e) => setAtScanner(e.target.value)}>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.id})</option>)}
            </select>
          </Field>
          <div className="mt-6">
            <BreakGlass reason={bgReason} setReason={setBgReason} type={bgType} setType={setBgType}
              onConfirm={() => open(patients.find((p) => p.id === atScanner)!, "break-glass", `${bgType}: ${bgReason}`)}
              onCancel={() => setMode("search")} />
          </div>
        </Card>
      )}
    </>
  );
}

function BreakGlass({ reason, setReason, type, setType, onConfirm, onCancel }: {
  reason: string; setReason: (s: string) => void; type: string; setType: (s: string) => void; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
        <p className="font-semibold">Break-glass emergency access</p>
        <p className="mt-1">You will see an emergency summary only: allergies, current medicines, conditions, blood group and genotype. Your medical director is alerted now and must review this access within 24 hours. The patient will see it in their access log.</p>
      </div>
      <Field label="Why can’t the patient consent?">
        <select className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
          <option>Unconscious or unresponsive</option>
          <option>Confused or unable to communicate</option>
          <option>Child with no guardian present</option>
          <option>Fingerprint impossible (injury)</option>
        </select>
      </Field>
      <Field label="Clinical reason (required)">
        <textarea className={inputCls} rows={3} placeholder="e.g. Brought in after road accident, needs urgent treatment" value={reason} onChange={(e) => setReason(e.target.value)} />
      </Field>
      <div className="flex gap-3">
        <Button variant="danger" disabled={reason.trim().length < 10} onClick={onConfirm}>Open emergency summary</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}

export default function AccessPage() {
  return (
    <AppShell roles={["doctor", "nurse"]}>
      <Suspense fallback={null}>
        <AccessFlow />
      </Suspense>
    </AppShell>
  );
}
