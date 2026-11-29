"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as seed from "./data";
import * as ops from "./ops";
import type {
  AccessEvent, AccessMethod, AppNotification, AutomationRule, Invoice, MarDose, Message, NimcRecord,
  NotificationKind, Patient, PayChannel, Presence, Prescription, PrescriptionItem, QueueEntry, Requisition,
  Staff, StockLine, Task,
} from "./types";

const KEY = "kwarahealth-demo-v2";

interface State {
  sessionStaffId: string | null;
  /** patients whose record this session has opened, and how */
  granted: Record<string, AccessMethod>;
  patients: Patient[];
  prescriptions: Prescription[];
  stock: StockLine[];
  accessLog: AccessEvent[];
  mar: MarDose[];
  queue: QueueEntry[];
  requisitions: Requisition[];
  presence: Record<string, Presence>;
  messages: Message[];
  notifications: AppNotification[];
  tasks: Task[];
  invoices: Invoice[];
  rules: AutomationRule[];
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

function initial(): State {
  return {
    sessionStaffId: null,
    granted: {},
    patients: clone(seed.patients),
    prescriptions: clone(seed.prescriptions),
    stock: clone(seed.stock),
    accessLog: clone(seed.accessLog),
    mar: clone(seed.mar),
    queue: clone(seed.queue),
    requisitions: [],
    presence: clone(ops.seedPresence),
    messages: clone(ops.seedMessages),
    notifications: clone(ops.seedNotifications),
    tasks: clone(ops.seedTasks),
    invoices: ops.seedInvoices(),
    rules: clone(ops.seedRules),
  };
}

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
const now = () => new Date().toISOString();
const staffName = (id: string) => seed.staff.find((s) => s.id === id)?.name ?? id;
const patientName = (s: State, id: string) => {
  const p = s.patients.find((x) => x.id === id);
  return p ? `${p.firstName} ${p.lastName}` : id;
};
const staffWithRole = (role: Staff["role"], facilityId?: string) =>
  seed.staff.filter((x) => x.role === role && (!facilityId || x.facilityId === facilityId)).map((x) => x.id);

// ---------- pure helpers used inside setState ----------
function notify(s: State, to: string[], kind: NotificationKind, title: string, body: string, href?: string): State {
  const fresh = to.map((t) => ({ id: uid("N"), to: t, time: now(), kind, title, body, href, read: false }));
  return { ...s, notifications: [...fresh, ...s.notifications] };
}
function ruleOn(s: State, id: string) {
  return s.rules.find((r) => r.id === id)?.enabled ?? false;
}
function ranRule(s: State, id: string, times = 1): State {
  return { ...s, rules: s.rules.map((r) => (r.id === id ? { ...r, runs: r.runs + times, lastRun: now() } : r)) };
}
function addTaskTo(s: State, t: Omit<Task, "id" | "createdAt" | "status">): State {
  const exists = s.tasks.some((x) => x.status === "open" && x.title === t.title && x.assignee === t.assignee);
  if (exists) return s;
  const task: Task = { ...t, id: uid("T"), createdAt: now(), status: "open" };
  let next = { ...s, tasks: [task, ...s.tasks] };
  const from = t.createdBy === "system" ? "Automation" : staffName(t.createdBy);
  next = notify(next, [t.assignee], "task", `New task from ${from}`, t.title, "/tasks");
  return next;
}
function daysLeft(line: StockLine) {
  const q = line.batches.reduce((a, b) => a + b.qty, 0);
  return line.avgDaily ? Math.floor(q / line.avgDaily) : Infinity;
}

function useStoreValue() {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const me: Staff | undefined = seed.staff.find((s) => s.id === state.sessionStaffId);

  const signIn = useCallback((staffId: string) => setState((s) => ({
    ...s, sessionStaffId: staffId, granted: {}, presence: { ...s.presence, [staffId]: "online" },
  })), []);
  const signOut = useCallback(() => setState((s) => ({
    ...s, sessionStaffId: null, granted: {}, presence: s.sessionStaffId ? { ...s.presence, [s.sessionStaffId]: "offline" } : s.presence,
  })), []);
  const resetDemo = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch {}
    setState(initial());
  }, []);
  const setPresence = useCallback((p: Presence) => setState((s) => (s.sessionStaffId ? { ...s, presence: { ...s.presence, [s.sessionStaffId]: p } } : s)), []);

  const grantAccess = useCallback((patientId: string, method: AccessMethod, reason?: string) => {
    setState((s) => {
      let next: State = {
        ...s,
        granted: { ...s.granted, [patientId]: method },
        accessLog: [{ id: uid("A"), time: now(), staffId: s.sessionStaffId!, patientId, method, reason }, ...s.accessLog],
      };
      if (method === "break-glass" && ruleOn(next, "break-glass")) {
        const who = staffName(s.sessionStaffId!);
        next = notify(next, staffWithRole("ministry"), "access", "Break-glass access used", `${who} opened ${patientId} in an emergency`, "/ministry/audit");
        next = addTaskTo(next, { title: `Review break-glass access to ${patientId}`, detail: `${who}. Reason: ${reason ?? "not given"}. Review within 24 hours.`, assignee: "s-moh", createdBy: "system", rule: "break-glass", patientId, priority: "high", due: now().slice(0, 10) });
        next = ranRule(next, "break-glass");
      }
      return next;
    });
  }, []);

  const closeRecord = useCallback((patientId: string) => {
    setState((s) => {
      const granted = { ...s.granted };
      delete granted[patientId];
      return { ...s, granted };
    });
  }, []);

  const prescribe = useCallback((patientId: string, items: PrescriptionItem[], overrideReason?: string) => {
    const id = `RX-${Math.floor(5600 + Math.random() * 3000)}`;
    setState((s) => {
      const doc = s.sessionStaffId!;
      const facilityId = seed.staff.find((x) => x.id === doc)?.facilityId ?? "gh-ilorin";
      const patient = s.patients.find((p) => p.id === patientId)!;
      const bill = ops.priceBill(patient, items, true);
      const invoice: Invoice = { id: `INV-${Math.floor(3400 + Math.random() * 5000)}`, patientId, facilityId, createdAt: now(), rxId: id, ...bill };
      let next: State = {
        ...s,
        prescriptions: [{ id, patientId, prescriberId: doc, facilityId, createdAt: now(), items, status: "pending", overrideReason }, ...s.prescriptions],
        queue: s.queue.map((q) => (q.patientId === patientId ? { ...q, seen: true } : q)),
        invoices: [invoice, ...s.invoices],
      };
      const name = patientName(s, patientId);
      next = notify(next, staffWithRole("pharmacist", facilityId), "rx", `New prescription ${id}`, `${name} · ${items.length} item${items.length > 1 ? "s" : ""} · ${staffName(doc)}`, "/dashboard");
      if (invoice.patientPays > 0) {
        next = notify(next, staffWithRole("billing", facilityId), "payment", "New bill to collect", `${name} · ${ops.naira(invoice.patientPays)} · ${id}`, "/dashboard");
      }
      return ranRule(next, "new-rx");
    });
    return id;
  }, []);

  const collectPayment = useCallback((invoiceId: string, channel: PayChannel) => {
    const ref = ops.kwirsRef();
    setState((s) => {
      const inv = s.invoices.find((i) => i.id === invoiceId);
      if (!inv || inv.status !== "unpaid") return s;
      let next: State = {
        ...s,
        invoices: s.invoices.map((i) => (i.id === invoiceId ? { ...i, status: "paid", payment: { ref, channel, at: now(), by: s.sessionStaffId! } } : i)),
      };
      if (ruleOn(next, "payment-notify") && inv.rxId) {
        next = notify(next, staffWithRole("pharmacist", inv.facilityId), "payment", `${inv.rxId} paid, ready to dispense`, `${patientName(s, inv.patientId)} paid ${ops.naira(inv.patientPays)} · ${ref}`, "/dashboard");
        next = ranRule(next, "payment-notify");
      }
      return next;
    });
    return ref;
  }, []);

  const dispense = useCallback((rxId: string, batches: Record<string, string>) => {
    setState((s) => {
      const rx = s.prescriptions.find((p) => p.id === rxId);
      if (!rx) return s;
      const stock = s.stock.map((line) => {
        if (line.facilityId !== rx.facilityId) return line;
        const item = rx.items.find((i) => i.drugId === line.drugId);
        if (!item) return line;
        let remaining = item.quantity;
        const chosen = batches[line.drugId];
        const ordered = [...line.batches].sort((a, b) => (a.batch === chosen ? -1 : b.batch === chosen ? 1 : a.expiry.localeCompare(b.expiry)));
        const newBatches = ordered.map((bt) => {
          const take = Math.min(bt.qty, remaining);
          remaining -= take;
          return { ...bt, qty: bt.qty - take };
        });
        return { ...line, batches: newBatches };
      });
      const today = now().slice(0, 10);
      const patients = s.patients.map((p) => {
        if (p.id !== rx.patientId) return p;
        const existing = new Set(p.medications.filter((m) => m.status === "active").map((m) => m.drugId));
        const added = rx.items
          .filter((i) => !existing.has(i.drugId))
          .map((i) => ({
            id: uid("M"), drugId: i.drugId, dose: i.dose, frequency: i.frequency, startDate: today,
            status: "active" as const, prescriberId: rx.prescriberId, facilityId: rx.facilityId,
            batch: batches[i.drugId],
            refillDue: new Date(Date.now() + i.durationDays * 86400000).toISOString().slice(0, 10),
          }));
        const refreshed = p.medications.map((m) =>
          rx.items.some((i) => i.drugId === m.drugId) && m.status === "active"
            ? { ...m, batch: batches[m.drugId] ?? m.batch, prescriberId: rx.prescriberId, refillDue: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) }
            : m,
        );
        return { ...p, medications: [...added, ...refreshed] };
      });
      let next: State = {
        ...s,
        stock,
        patients,
        prescriptions: s.prescriptions.map((p) =>
          p.id === rxId ? { ...p, status: "dispensed", dispensedBy: s.sessionStaffId!, dispensedAt: now(), batches } : p,
        ),
      };
      next = notify(next, [rx.prescriberId], "dispense", `${rxId} dispensed`, `${patientName(s, rx.patientId)} collected their medicine from ${staffName(s.sessionStaffId!)}`, `/access?patient=${rx.patientId}`);

      if (ruleOn(next, "insurance-claim")) {
        const inv = next.invoices.find((i) => i.rxId === rxId);
        if (inv && inv.covered > 0 && !inv.claim) {
          next = { ...next, invoices: next.invoices.map((i) => (i.id === inv.id ? { ...i, claim: "submitted" } : i)) };
          next = ranRule(next, "insurance-claim");
        }
      }
      if (ruleOn(next, "low-stock")) {
        for (const item of rx.items) {
          const line = next.stock.find((l) => l.facilityId === rx.facilityId && l.drugId === item.drugId);
          if (line && daysLeft(line) < 14) {
            const d = seed.drugs.find((x) => x.id === item.drugId)!;
            const before = next.tasks.length;
            next = addTaskTo(next, { title: `Requisition ${d.name} ${d.strength}: ${daysLeft(line)} days of stock left`, assignee: s.sessionStaffId!, createdBy: "system", rule: "low-stock", priority: "high", due: today });
            if (next.tasks.length > before) next = ranRule(next, "low-stock");
          }
        }
      }
      return next;
    });
  }, []);

  const recordDose = useCallback((doseId: string, status: MarDose["status"]) => {
    setState((s) => {
      const dose = s.mar.find((d) => d.id === doseId);
      let next: State = { ...s, mar: s.mar.map((d) => (d.id === doseId ? { ...d, status, by: s.sessionStaffId!, at: now() } : d)) };
      if (dose && (status === "refused" || status === "missed") && ruleOn(next, "dose-missed")) {
        const d = seed.drugs.find((x) => x.id === dose.drugId)!;
        next = notify(next, ["s-doc"], "dose", `Dose ${status}`, `${patientName(s, dose.patientId)} · ${d.name} ${dose.dose} at ${dose.time}`, `/access?patient=${dose.patientId}`);
        next = ranRule(next, "dose-missed");
      }
      return next;
    });
  }, []);

  const enrol = useCallback((rec: NimcRecord, extra: { bloodGroup: string; genotype: string; nextOfKin: string; insurance: Patient["insurance"] }) => {
    const id = `KH-${Math.floor(102100 + Math.random() * 800)}`;
    setState((s) => ({
      ...s,
      patients: [
        ...s.patients,
        {
          id, nin: rec.nin, firstName: rec.firstName, lastName: rec.lastName, sex: rec.sex, dob: rec.dob, phone: rec.phone,
          lga: rec.lga, bloodGroup: extra.bloodGroup, genotype: extra.genotype, nextOfKin: extra.nextOfKin, insurance: extra.insurance,
          allergies: [], conditions: [], encounters: [], medications: [], labs: [],
          enrolledAt: now().slice(0, 10), facilityId: "gh-ilorin",
        },
      ],
    }));
    return id;
  }, []);

  const reviewAccess = useCallback((eventId: string) => {
    setState((s) => {
      const ev = s.accessLog.find((a) => a.id === eventId);
      return {
        ...s,
        accessLog: s.accessLog.map((a) => (a.id === eventId ? { ...a, reviewed: true } : a)),
        tasks: s.tasks.map((t) => (ev && t.rule === "break-glass" && t.patientId === ev.patientId && t.status === "open" ? { ...t, status: "done", doneAt: now() } : t)),
      };
    });
  }, []);

  const requisition = useCallback((facilityId: string, drugId: string, qty: number) => {
    setState((s) => {
      const d = seed.drugs.find((x) => x.id === drugId)!;
      return {
        ...s,
        requisitions: [{ id: uid("REQ"), facilityId, drugId, qty, createdAt: now(), status: "submitted" }, ...s.requisitions],
        tasks: s.tasks.map((t) => (t.status === "open" && t.rule === "low-stock" && t.title.includes(d.name) ? { ...t, status: "done", doneAt: now() } : t)),
      };
    });
  }, []);

  // ---------- messages ----------
  const sendMessage = useCallback((to: string, text: string, patientId?: string) => {
    setState((s) => {
      const from = s.sessionStaffId!;
      let next: State = { ...s, messages: [...s.messages, { id: uid("MSG"), from, to, text, time: now(), patientId, read: false }] };
      next = notify(next, [to], "message", staffName(from), text.length > 70 ? text.slice(0, 70) + "…" : text, `/messages?with=${from}`);
      return next;
    });
    // Demo only: colleagues who are online send a short acknowledgement so the thread feels live.
    setTimeout(() => {
      setState((s) => {
        if (s.presence[to] === "offline") return s;
        const from = s.sessionStaffId;
        if (!from) return s;
        const reply = s.presence[to] === "busy" ? "In clinic right now. I’ll reply properly within the hour." : "Seen, thanks. I’ll take care of it.";
        return { ...s, messages: [...s.messages, { id: uid("MSG"), from: to, to: from, text: reply, time: now(), patientId, read: false, auto: true }] };
      });
    }, 2500);
  }, []);
  const markThreadRead = useCallback((other: string) => {
    setState((s) => {
      const meId = s.sessionStaffId;
      if (!s.messages.some((m) => m.from === other && m.to === meId && !m.read)) return s;
      return { ...s, messages: s.messages.map((m) => (m.from === other && m.to === meId ? { ...m, read: true } : m)) };
    });
  }, []);

  // ---------- notifications ----------
  const readNotification = useCallback((id: string) => setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })), []);
  const readAllNotifications = useCallback(() => setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.to === s.sessionStaffId ? { ...n, read: true } : n)) })), []);

  // ---------- tasks ----------
  const addTask = useCallback((t: { title: string; assignee: string; patientId?: string; priority: Task["priority"]; detail?: string; due?: string }) => {
    setState((s) => addTaskTo(s, { ...t, createdBy: s.sessionStaffId! }));
  }, []);
  const toggleTask = useCallback((id: string) => {
    setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: t.status === "open" ? "done" : "open", doneAt: t.status === "open" ? now() : undefined } : t)) }));
  }, []);

  // ---------- automation rules ----------
  const toggleRule = useCallback((id: string) => setState((s) => ({ ...s, rules: s.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)) })), []);
  const runRule = useCallback((id: string) => {
    setState((s) => {
      let summary = "Ran with nothing new to do.";
      if (!ruleOn(s, id)) return s;
      let next = s;
      const today = now().slice(0, 10);
      if (id === "refill-reminder") {
        const overdue = s.patients.flatMap((p) => p.medications.filter((m) => m.status === "active" && !m.restricted && m.refillDue && m.refillDue < today).map((m) => ({ p, m })));
        for (const { p, m } of overdue) {
          const days = Math.round((Date.parse(today) - Date.parse(m.refillDue!)) / 86400000);
          if (days > 14) {
            const d = seed.drugs.find((x) => x.id === m.drugId)!;
            next = addTaskTo(next, { title: `Call ${p.firstName} ${p.lastName}: ${d.name.toLowerCase()} refill ${days} days overdue`, assignee: "s-nurse", createdBy: "system", rule: id, patientId: p.id, priority: "normal", due: today });
          }
        }
        summary = `${overdue.length} SMS reminder${overdue.length === 1 ? "" : "s"} sent.`;
        next = ranRule(next, id, Math.max(1, overdue.length));
      } else if (id === "critical-result") {
        const crit = s.patients.flatMap((p) => p.labs.filter((l) => l.flag === "critical").map((l) => ({ p, l })));
        for (const { p, l } of crit) {
          next = addTaskTo(next, { title: `Review critical ${l.test} ${l.value}: ${p.firstName} ${p.lastName}`, assignee: "s-doc", createdBy: "system", rule: id, patientId: p.id, priority: "high", due: today });
        }
        summary = `${crit.length} critical result${crit.length === 1 ? "" : "s"} checked; doctors notified.`;
        next = ranRule(next, id);
      } else if (id === "low-stock") {
        const low = s.stock.filter((l) => l.facilityId === "gh-ilorin" && daysLeft(l) < 14);
        for (const l of low) {
          const d = seed.drugs.find((x) => x.id === l.drugId)!;
          next = addTaskTo(next, { title: `Requisition ${d.name} ${d.strength}: ${daysLeft(l)} days of stock left`, assignee: "s-pharm", createdBy: "system", rule: id, priority: "high", due: today });
        }
        summary = `${low.length} low-stock line${low.length === 1 ? "" : "s"} found at General Hospital Ilorin.`;
        next = ranRule(next, id);
      } else if (id === "insurance-claim") {
        const pending = s.invoices.filter((i) => i.covered > 0 && !i.claim && i.status !== "unpaid");
        next = { ...next, invoices: next.invoices.map((i) => (pending.some((p) => p.id === i.id) ? { ...i, claim: "submitted" } : i)) };
        summary = `${pending.length} claim${pending.length === 1 ? "" : "s"} submitted.`;
        next = ranRule(next, id, Math.max(1, pending.length));
      } else {
        next = ranRule(next, id);
      }
      const name = s.rules.find((r) => r.id === id)?.name ?? id;
      return notify(next, [s.sessionStaffId!], "system", `${name} ran`, summary, "/ministry/automations");
    });
  }, []);

  return {
    ...state, ready, me,
    signIn, signOut, resetDemo, setPresence, grantAccess, closeRecord, prescribe, collectPayment, dispense, recordDose,
    enrol, reviewAccess, requisition, sendMessage, markThreadRead, readNotification, readAllNotifications,
    addTask, toggleTask, toggleRule, runRule,
  };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const value = useStoreValue();
  const memo = useMemo(() => value, [value]);
  return <Ctx.Provider value={memo}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}
