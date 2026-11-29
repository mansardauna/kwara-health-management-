// Prices, billing rules and seed data for messages, tasks, notifications and automation.
// All amounts and records are illustrative demo values.
import { drugs, patients, prescriptions } from "./data";
import type {
  AppNotification, AutomationRule, Invoice, Message, Patient, Presence, PrescriptionItem, Task,
} from "./types";

export const CONSULTATION_FEE = 2500;
export const INSURANCE_SHARE = 0.9;

/** Naira per unit (tablet, capsule, vial). */
export const UNIT_PRICE: Record<string, number> = {
  amlo5: 25, lisi10: 40, metf500: 20, al: 45, amox500: 50, cipro500: 60, para500: 10, ibu400: 15,
  warf5: 30, folic5: 5, hu500: 250, fes200: 8, tld: 90, ctx960: 25, ceft1g: 1500, oxy10: 600, tram50: 60,
};

export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

/** Builds a bill for a prescription, applying free programmes and insurance cover. */
export function priceBill(patient: Patient, items: PrescriptionItem[], withConsultation: boolean) {
  const lines: { label: string; amount: number; free: boolean }[] = [];
  if (withConsultation) lines.push({ label: "Consultation", amount: CONSULTATION_FEE, free: false });
  for (const it of items) {
    const d = drugs.find((x) => x.id === it.drugId)!;
    const free = !!d.programme || !!patient.pregnant;
    lines.push({ label: `${d.name} ${d.strength} × ${it.quantity}`, amount: (UNIT_PRICE[d.id] ?? 0) * it.quantity, free });
  }
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const freeAmount = lines.filter((l) => l.free).reduce((s, l) => s + l.amount, 0);
  const insured = patient.insurance !== "None";
  const insuredAmount = insured ? (total - freeAmount) * INSURANCE_SHARE : 0;
  const covered = Math.round(freeAmount + insuredAmount);
  const by = [freeAmount > 0 ? (patient.pregnant ? "Free maternal care" : "Free programme") : null, insuredAmount > 0 ? patient.insurance : null].filter(Boolean).join(" + ");
  const patientPays = Math.max(0, total - covered);
  return {
    items: lines.map(({ label, amount }) => ({ label, amount })),
    total, covered, coveredBy: by || undefined, patientPays,
    status: (patientPays === 0 ? "covered" : "unpaid") as Invoice["status"],
  };
}

export function kwirsRef() {
  return `KWIRS-${new Date().getFullYear()}-${Math.floor(10000000 + Math.random() * 89999999)}`;
}

const pt = (id: string) => patients.find((p) => p.id === id)!;

export function seedInvoices(): Invoice[] {
  const fromRx = prescriptions.map((rx, i) => {
    const b = priceBill(pt(rx.patientId), rx.items, true);
    return { id: `INV-${3301 + i}`, patientId: rx.patientId, facilityId: rx.facilityId, createdAt: rx.createdAt, rxId: rx.id, ...b };
  });
  const samuel = priceBill(pt("KH-102011"), [], true);
  const bisola = priceBill(pt("KH-100231"), [], true);
  return [
    ...fromRx,
    { id: "INV-3299", patientId: "KH-102011", facilityId: "gh-ilorin", createdAt: "2026-11-29T09:40:00", ...samuel, items: [...samuel.items, { label: "Malaria rapid test", amount: 500 }], total: samuel.total + 500, patientPays: samuel.patientPays + 500 },
    { id: "INV-3291", patientId: "KH-100231", facilityId: "gh-ilorin", createdAt: "2026-11-02T10:05:00", ...bisola, status: "paid", claim: "approved", payment: { ref: "KWIRS-2026-40718263", channel: "USSD", at: "2026-11-02T10:12:00", by: "s-rev" } },
  ];
}

export const seedPresence: Record<string, Presence> = {
  "s-doc": "online", "s-cons": "busy", "s-hiv": "online", "s-nurse": "online", "s-pharm": "online", "s-moh": "offline", "s-rev": "online",
};

export const seedMessages: Message[] = [
  { id: "msg1", from: "s-nurse", to: "s-doc", time: "2026-11-29T07:52:00", text: "Emmanuel in bed 12: SpO₂ 92% on room air, early warning score 5. Can you review him before the ward round?", patientId: "KH-101602", read: true },
  { id: "msg2", from: "s-doc", to: "s-nurse", time: "2026-11-29T07:55:00", text: "On my way. Start oxygen at 2 L/min and repeat obs in 30 minutes.", patientId: "KH-101602", read: true },
  { id: "msg3", from: "s-cons", to: "s-doc", time: "2026-11-29T09:10:00", text: "Tunde’s Hb is 5.8. Please arrange a transfusion today and call me if he desaturates.", patientId: "KH-101094", read: false },
  { id: "msg4", from: "s-pharm", to: "s-doc", time: "2026-11-29T08:58:00", text: "Musa Ibrahim’s metformin adherence is 72%. I’ll counsel him at collection. Happy for me to suggest a pill organiser?", patientId: "KH-100547", read: false },
  { id: "msg5", from: "s-rev", to: "s-pharm", time: "2026-11-29T09:45:00", text: "Samuel Adeniyi is uninsured. Please send him back to the KW-IRS desk if anything new is prescribed.", patientId: "KH-102011", read: false },
];

export const seedTasks: Task[] = [
  { id: "t1", title: "Review critical Hb 5.8 g/dL: Tunde Olawale", detail: "Critical result from the lab. Escalates to the consultant if not done in 30 minutes.", assignee: "s-doc", createdBy: "system", rule: "critical-result", patientId: "KH-101094", priority: "high", due: "2026-11-29", status: "open", createdAt: "2026-11-29T06:40:00" },
  { id: "t2", title: "Arrange blood transfusion for Tunde Olawale", assignee: "s-doc", createdBy: "s-cons", patientId: "KH-101094", priority: "high", due: "2026-11-29", status: "open", createdAt: "2026-11-29T09:10:00" },
  { id: "t3", title: "Call Zainab Abubakar: amlodipine refill 17 days overdue", detail: "SMS reminders sent on 15 and 22 Nov with no response.", assignee: "s-nurse", createdBy: "system", rule: "refill-reminder", patientId: "KH-101845", priority: "normal", due: "2026-11-30", status: "open", createdAt: "2026-11-29T06:00:00" },
  { id: "t4", title: "Requisition Artemether-lumefantrine 80/480 mg: 4 days of stock left", assignee: "s-pharm", createdBy: "system", rule: "low-stock", priority: "high", due: "2026-11-29", status: "open", createdAt: "2026-11-29T06:00:00" },
  { id: "t5", title: "Review break-glass access to KH-101094", detail: "Dr. Aisha Bello, 28 Nov 23:14. Must be reviewed within 24 hours.", assignee: "s-moh", createdBy: "system", rule: "break-glass", patientId: "KH-101094", priority: "high", due: "2026-11-29", status: "open", createdAt: "2026-11-28T23:14:00" },
  { id: "t6", title: "Reconcile yesterday’s KW-IRS remittance", assignee: "s-rev", createdBy: "s-moh", priority: "normal", due: "2026-11-29", status: "open", createdAt: "2026-11-29T07:00:00" },
];

export const seedNotifications: AppNotification[] = [
  { id: "n1", to: "s-doc", time: "2026-11-29T06:40:00", kind: "lab", title: "Critical result", body: "Tunde Olawale: Hb 5.8 g/dL", href: "/access?patient=KH-101094", read: false },
  { id: "n2", to: "s-doc", time: "2026-11-29T09:10:00", kind: "message", title: "Dr. Chinedu Eze", body: "Tunde’s Hb is 5.8. Please arrange a transfusion…", href: "/messages?with=s-cons", read: false },
  { id: "n3", to: "s-doc", time: "2026-11-29T09:10:00", kind: "task", title: "New task from Dr. Chinedu Eze", body: "Arrange blood transfusion for Tunde Olawale", href: "/tasks", read: false },
  { id: "n4", to: "s-pharm", time: "2026-11-29T08:52:00", kind: "rx", title: "New prescription RX-5521", body: "Musa Ibrahim · 2 items · Dr. Aisha Bello", href: "/dashboard", read: false },
  { id: "n5", to: "s-pharm", time: "2026-11-29T07:58:00", kind: "rx", title: "New prescription RX-5518", body: "Emmanuel Okafor · Ceftriaxone · Dr. Aisha Bello", href: "/dashboard", read: true },
  { id: "n6", to: "s-moh", time: "2026-11-28T23:14:00", kind: "access", title: "Break-glass access used", body: "Dr. Aisha Bello opened KH-101094 in an emergency", href: "/ministry/audit", read: false },
  { id: "n7", to: "s-moh", time: "2026-11-29T06:00:00", kind: "system", title: "Outbreak alert shared with NCDC", body: "Cholera, Patigi: 46 cases in W47", href: "/dashboard", read: false },
  { id: "n8", to: "s-nurse", time: "2026-11-29T06:00:00", kind: "task", title: "New task", body: "Call Zainab Abubakar: refill 17 days overdue", href: "/tasks", read: false },
  { id: "n9", to: "s-rev", time: "2026-11-29T09:40:00", kind: "payment", title: "New bill", body: "Samuel Adeniyi · consultation and malaria test", href: "/dashboard", read: false },
];

export const seedRules: AutomationRule[] = [
  { id: "refill-reminder", name: "Refill reminders", trigger: "A refill is more than 3 days overdue", action: "SMS the patient. Over 14 days: create a call task for the nurse.", enabled: true, runs: 214, lastRun: "2026-11-29T06:00:00" },
  { id: "critical-result", name: "Critical result escalation", trigger: "A lab result is flagged critical", action: "Notify the doctor and create a task. Escalate to the consultant after 30 minutes.", enabled: true, runs: 37, lastRun: "2026-11-29T06:40:00" },
  { id: "low-stock", name: "Low-stock reorder", trigger: "A medicine drops below 14 days of stock", action: "Create a requisition task for the pharmacist.", enabled: true, runs: 58, lastRun: "2026-11-29T06:00:00" },
  { id: "new-rx", name: "Prescription to pharmacy and billing", trigger: "A doctor signs a prescription", action: "Queue it at the pharmacy and raise a bill with insurance applied.", enabled: true, runs: 1488, lastRun: "2026-11-29T08:52:00" },
  { id: "payment-notify", name: "Payment confirmation", trigger: "A patient pays at the KW-IRS desk", action: "Tell the pharmacy it can dispense and SMS the receipt.", enabled: true, runs: 389, lastRun: "2026-11-28T16:20:00" },
  { id: "insurance-claim", name: "Automatic insurance claims", trigger: "A covered prescription is dispensed", action: "Submit the claim to KWSHIA or NHIA.", enabled: true, runs: 402, lastRun: "2026-11-28T16:22:00" },
  { id: "dose-missed", name: "Missed dose alert", trigger: "A ward dose is refused or missed", action: "Notify the doctor in charge.", enabled: true, runs: 21, lastRun: "2026-11-28T18:05:00" },
  { id: "break-glass", name: "Break-glass review", trigger: "Emergency break-glass access is used", action: "Alert the Ministry and create a 24-hour review task.", enabled: true, runs: 6, lastRun: "2026-11-28T23:14:00" },
  { id: "appointment-reminder", name: "Appointment reminders", trigger: "An appointment is 24 hours away", action: "Send an SMS and USSD reminder to the patient.", enabled: true, runs: 1290, lastRun: "2026-11-29T07:00:00" },
  { id: "outbreak", name: "Outbreak alerting", trigger: "Weekly cases of a priority disease cross the threshold", action: "Alert the LGA health team and share with NCDC.", enabled: true, runs: 3, lastRun: "2026-11-29T06:00:00" },
];
