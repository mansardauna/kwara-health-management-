"use client";

import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card, CardTitle, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import { facilityName, fmtDateTime, staffById } from "@/lib/clinical";

const METHOD = { fingerprint: "Fingerprint", "photo-otp": "Photo + SMS code", "break-glass": "Break-glass" } as const;

function Audit() {
  const { accessLog, reviewAccess } = useStore();
  const breakGlass = accessLog.filter((a) => a.method === "break-glass");

  return (
    <>
      <PageHeader title="Access audit" subtitle="Every time a record is opened, by whom, where and how. Patient identities are shown as Health IDs only." />
      <Card className="mb-6">
        <CardTitle>Break-glass reviews</CardTitle>
        <ul className="space-y-3 text-sm">
          {breakGlass.map((a) => {
            const s = staffById(a.staffId);
            return (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-white p-3">
                <div>
                  <p className="font-semibold text-ink">{fmtDateTime(a.time)} · {s?.name} ({s?.licence}) · {facilityName(s?.facilityId ?? "")}</p>
                  <p>Patient {a.patientId}. Reason: {a.reason}</p>
                </div>
                {a.reviewed ? <Badge tone="brand">Reviewed</Badge> : <Button variant="secondary" onClick={() => reviewAccess(a.id)}>Mark justified</Button>}
              </li>
            );
          })}
          {breakGlass.length === 0 && <li className="text-quiet">None</li>}
        </ul>
      </Card>

      <Card>
        <CardTitle>All access</CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-quiet"><tr><th className="py-2 pr-4">Time</th><th className="pr-4">Staff</th><th className="pr-4">Facility</th><th className="pr-4">Patient</th><th>Method</th></tr></thead>
            <tbody className="divide-y divide-line">
              {accessLog.map((a) => {
                const s = staffById(a.staffId);
                return (
                  <tr key={a.id}>
                    <td className="py-2 pr-4">{fmtDateTime(a.time)}</td>
                    <td className="pr-4"><b className="text-ink">{s?.name}</b><br /><span className="text-xs text-quiet">{s?.title}</span></td>
                    <td className="pr-4">{facilityName(s?.facilityId ?? "")}</td>
                    <td className="pr-4 font-mono text-xs">{a.patientId}</td>
                    <td><Badge tone={a.method === "break-glass" ? "danger" : a.method === "photo-otp" ? "amber" : "neutral"}>{METHOD[a.method]}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export default function AuditPage() {
  return <AppShell roles={["ministry"]}><Audit /></AppShell>;
}
