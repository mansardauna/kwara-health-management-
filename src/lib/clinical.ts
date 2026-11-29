import { drugs, interactions, facilities, staff } from "./data";
import type { Drug, Patient, StockLine } from "./types";

export const drugById = (id: string): Drug => drugs.find((d) => d.id === id)!;
export const drugLabel = (id: string) => {
  const d = drugById(id);
  return d ? `${d.name} ${d.strength}` : id;
};
export const facilityName = (id: string) => facilities.find((f) => f.id === id)?.name ?? id;
export const staffById = (id: string) => staff.find((s) => s.id === id);

export const TODAY = new Date("2026-11-29T12:00:00");

export function age(dob: string) {
  const d = new Date(dob);
  let a = TODAY.getFullYear() - d.getFullYear();
  const m = TODAY.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && TODAY.getDate() < d.getDate())) a--;
  return a;
}

export function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function maskNin(nin: string) {
  return `${nin.slice(0, 3)}••••${nin.slice(-3)}`;
}
export function maskPhone(p: string) {
  return `${p.slice(0, 4)}•••${p.slice(-4)}`;
}

export type SafetyAlert = {
  level: "block" | "major" | "moderate";
  title: string;
  detail: string;
};

/** Checks one drug against the patient's allergies, active medicines, pregnancy, age and the other drugs being prescribed. */
export function checkDrug(patient: Patient, drugId: string, otherNewDrugIds: string[] = []): SafetyAlert[] {
  const drug = drugById(drugId);
  const alerts: SafetyAlert[] = [];
  if (!drug) return alerts;

  for (const al of patient.allergies) {
    if ((al.group && al.group === drug.group) || al.substance.toLowerCase() === drug.name.toLowerCase()) {
      alerts.push({
        level: "block",
        title: `Allergy: ${al.substance}`,
        detail: `${drug.name} is in the same group. Recorded reaction: ${al.reaction} (${al.severity}).`,
      });
    }
  }

  const active = patient.medications.filter((m) => m.status === "active");
  if (active.some((m) => m.drugId === drugId)) {
    alerts.push({ level: "moderate", title: "Duplicate therapy", detail: `${drug.name} is already an active medicine.` });
  }

  const compare = [...active.map((m) => ({ id: m.drugId, restricted: m.restricted })), ...otherNewDrugIds.map((id) => ({ id, restricted: false }))];
  for (const other of compare) {
    const hit = interactions.find((x) => (x.a === drugId && x.b === other.id) || (x.b === drugId && x.a === other.id));
    if (hit) {
      alerts.push({
        level: hit.severity,
        title: `Interaction with ${other.restricted ? "a restricted medicine" : drugById(other.id).name}`,
        detail: hit.note,
      });
    }
  }

  if (patient.pregnant && drug.avoidInPregnancy) {
    alerts.push({ level: "major", title: "Pregnancy", detail: `${drug.name} should be avoided in pregnancy.` });
  }
  if (drug.avoidUnder18 && age(patient.dob) < 18) {
    alerts.push({ level: "moderate", title: "Age", detail: `${drug.name} is generally avoided under 18 years.` });
  }
  return alerts;
}

export function stockQty(line?: StockLine) {
  return line ? line.batches.reduce((s, b) => s + b.qty, 0) : 0;
}
export function daysOfStock(line?: StockLine) {
  if (!line || line.avgDaily === 0) return Infinity;
  return Math.floor(stockQty(line) / line.avgDaily);
}
export function nearExpiry(expiry: string, days = 90) {
  return daysBetween(TODAY, new Date(expiry)) <= days;
}
