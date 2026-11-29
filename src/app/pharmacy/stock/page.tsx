"use client";

import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import { daysOfStock, drugLabel, fmtDateTime, nearExpiry, stockQty } from "@/lib/clinical";

function Stock() {
  const { stock, me, requisition, requisitions } = useStore();
  const lines = stock
    .filter((s) => s.facilityId === me!.facilityId)
    .sort((a, b) => daysOfStock(a) - daysOfStock(b));
  const requested = new Set(requisitions.filter((r) => r.facilityId === me!.facilityId).map((r) => r.drugId));

  return (
    <>
      <PageHeader title="Stock and expiry" subtitle="Updated automatically with every dispense. Sorted by days of stock left." />
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-quiet">
              <tr><th className="py-2 pr-4">Medicine</th><th className="pr-4 text-right">In stock</th><th className="pr-4 text-right">Used per day</th><th className="pr-4 text-right">Days left</th><th className="pr-4">Batches</th><th></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {lines.map((l) => {
                const days = daysOfStock(l);
                const qty = stockQty(l);
                return (
                  <tr key={l.drugId}>
                    <td className="py-3 pr-4 font-semibold text-ink">{drugLabel(l.drugId)}</td>
                    <td className="pr-4 text-right tabular-nums">{qty.toLocaleString()}</td>
                    <td className="pr-4 text-right tabular-nums">{l.avgDaily}</td>
                    <td className="pr-4 text-right">
                      <Badge tone={days < 7 ? "danger" : days < 14 ? "amber" : "brand"}>{days === Infinity ? "–" : `${days} days`}</Badge>
                    </td>
                    <td className="pr-4">
                      <div className="flex flex-wrap gap-1">
                        {l.batches.filter((b) => b.qty > 0).map((b) => (
                          <span key={b.batch} className={`rounded px-2 py-0.5 font-mono text-xs ${nearExpiry(b.expiry) ? "bg-amber-soft text-[#7a520f]" : "bg-paper"}`}>
                            {b.batch} · {b.qty} · exp {b.expiry}{nearExpiry(b.expiry) ? " (soon)" : ""}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="text-right">
                      {days < 30 && (
                        <Button variant="secondary" disabled={requested.has(l.drugId)} onClick={() => requisition(l.facilityId, l.drugId, l.avgDaily * 60)}>
                          {requested.has(l.drugId) ? "Requested" : `Request ${(l.avgDaily * 60).toLocaleString()}`}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      {requisitions.length > 0 && (
        <Card className="mt-6">
          <h3 className="mb-2 text-lg font-semibold">Requisitions to the Central Medical Store</h3>
          <ul className="space-y-1 text-sm">
            {requisitions.map((r) => <li key={r.id}>{fmtDateTime(r.createdAt)} · {drugLabel(r.drugId)} · {r.qty.toLocaleString()} · <Badge tone="amber">{r.status}</Badge></li>)}
          </ul>
        </Card>
      )}
    </>
  );
}

export default function StockPage() {
  return <AppShell roles={["pharmacist"]}><Stock /></AppShell>;
}
