"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PRESENCE_LABEL, PresenceDot } from "@/components/Presence";
import { Badge, Button, Card, inputCls } from "@/components/ui";
import { staff } from "@/lib/data";
import { facilityName, fmtDateTime, staffById } from "@/lib/clinical";
import { useStore } from "@/lib/store";

function Messages() {
  const { me, messages, presence, sendMessage, markThreadRead, patients } = useStore();
  const params = useSearchParams();
  const others = staff.filter((s) => s.id !== me!.id);
  const [withId, setWithId] = useState(params.get("with") ?? others.find((o) => o.role === "doctor")?.id ?? others[0].id);
  const [text, setText] = useState("");
  const [patientId, setPatientId] = useState(params.get("patient") ?? "");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = params.get("with");
    if (w) setWithId(w);
    const p = params.get("patient");
    if (p) setPatientId(p);
  }, [params]);

  const thread = useMemo(
    () => messages.filter((m) => (m.from === me!.id && m.to === withId) || (m.from === withId && m.to === me!.id)).sort((a, b) => a.time.localeCompare(b.time)),
    [messages, me, withId],
  );
  useEffect(() => { markThreadRead(withId); endRef.current?.scrollIntoView({ block: "end" }); }, [withId, thread.length, markThreadRead]);

  const lastWith = (id: string) => messages.filter((m) => (m.from === id && m.to === me!.id) || (m.from === me!.id && m.to === id)).sort((a, b) => b.time.localeCompare(a.time))[0];
  const unreadFrom = (id: string) => messages.filter((m) => m.from === id && m.to === me!.id && !m.read).length;
  const doctors = others.filter((o) => o.role === "doctor");
  const rest = others.filter((o) => o.role !== "doctor");
  const other = staffById(withId)!;
  const clinical = me!.role === "doctor" || me!.role === "nurse";
  const pname = (id?: string) => { const p = patients.find((x) => x.id === id); return p ? `${p.firstName} ${p.lastName} · ${p.id}` : id; };

  const Person = ({ id }: { id: string }) => {
    const s = staffById(id)!;
    const last = lastWith(id);
    const unread = unreadFrom(id);
    return (
      <button onClick={() => setWithId(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${withId === id ? "bg-brand-soft" : "hover:bg-paper"}`}>
        <span className="relative">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-sm font-semibold text-paper">{s.name.replace(/^(Dr\.|Pharm\.)\s/, "").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
          <span className="absolute -bottom-0.5 -right-0.5"><PresenceDot status={presence[id] ?? "offline"} /></span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink">{s.name}</span>
            {unread > 0 && <span className="rounded-full bg-danger px-2 text-xs font-bold text-white">{unread}</span>}
          </span>
          <span className="block truncate text-xs text-quiet">{last ? last.text : s.title}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="grid h-[calc(100vh-180px)] min-h-[560px] gap-4 lg:grid-cols-[320px_1fr]">
      <Card className="overflow-y-auto p-3">
        <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-widest text-quiet">Doctors · {doctors.filter((d) => presence[d.id] !== "offline").length} on duty</p>
        {doctors.map((d) => <Person key={d.id} id={d.id} />)}
        <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-widest text-quiet">Colleagues</p>
        {rest.map((d) => <Person key={d.id} id={d.id} />)}
      </Card>

      <Card className="flex min-h-0 flex-col p-0">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <div>
            <p className="font-semibold text-ink">{other.name}</p>
            <p className="flex items-center gap-2 text-xs text-quiet"><PresenceDot status={presence[other.id] ?? "offline"} ring={false} /> {PRESENCE_LABEL[presence[other.id] ?? "offline"]} · {other.title} · {facilityName(other.facilityId)}</p>
          </div>
          <Badge>{other.licence}</Badge>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {thread.map((m) => {
            const mineMsg = m.from === me!.id;
            return (
              <div key={m.id} className={`flex ${mineMsg ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${mineMsg ? "bg-brand text-white" : "border border-line bg-white text-ink"}`}>
                  {m.patientId && (
                    <p className={`mb-1 text-xs font-semibold ${mineMsg ? "text-[#cfe6dd]" : "text-brand"}`}>
                      Patient: {clinical ? <Link className="underline" href={`/access?patient=${m.patientId}`}>{pname(m.patientId)}</Link> : m.patientId}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  <p className={`mt-1 text-[11px] ${mineMsg ? "text-[#cfe6dd]" : "text-quiet"}`}>{fmtDateTime(m.time)}{m.auto ? " · automatic reply (demo)" : ""}</p>
                </div>
              </div>
            );
          })}
          {thread.length === 0 && <p className="py-10 text-center text-sm text-quiet">No messages with {other.name} yet.</p>}
          <div ref={endRef} />
        </div>

        <div className="border-t border-line p-4">
          {clinical && (
            <select className={`${inputCls} mb-2 max-w-sm`} value={patientId} onChange={(e) => setPatientId(e.target.value)} aria-label="Tag a patient">
              <option value="">No patient tagged</option>
              {patients.map((p) => <option key={p.id} value={p.id}>About: {p.firstName} {p.lastName} ({p.id})</option>)}
            </select>
          )}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; sendMessage(withId, text.trim(), patientId || undefined); setText(""); }}>
            <textarea className={`${inputCls} min-h-[44px] flex-1 resize-none`} rows={1} placeholder={`Message ${other.name}`} value={text} onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); (e.currentTarget.form as HTMLFormElement).requestSubmit(); } }} />
            <Button type="submit" disabled={!text.trim()}>Send</Button>
          </form>
          <p className="mt-2 text-xs text-quiet">Messages stay inside KwaraHealth+ and are kept with the audit log. Don’t send patient details by SMS or WhatsApp.</p>
        </div>
      </Card>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <Messages />
      </Suspense>
    </AppShell>
  );
}
