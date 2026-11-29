"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { lgaStats, weeklyCases } from "@/lib/data";
import { drugLabel, facilityName } from "@/lib/clinical";
import { Badge, Card, CardTitle, PageHeader, Stat } from "@/components/ui";
import { naira } from "@/lib/ops";

const CHOLERA_THRESHOLD = 20;

function CholeraChart() {
  const W = 560, H = 220, L = 40, B = 190, T = 30;
  const max = Math.max(...weeklyCases.map((w) => w.cholera), CHOLERA_THRESHOLD) * 1.15;
  const bw = (W - L - 20) / weeklyCases.length;
  const y = (v: number) => B - (v / max) * (B - T);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weekly cholera cases, Patigi LGA, against the alert threshold">
      <line x1={L} x2={W - 10} y1={B} y2={B} stroke="#ddd8cc" />
      <line x1={L} x2={W - 10} y1={y(CHOLERA_THRESHOLD)} y2={y(CHOLERA_THRESHOLD)} stroke="#b3412e" strokeDasharray="5 4" />
      <text x={L + 4} y={y(CHOLERA_THRESHOLD) - 6} textAnchor="start" fontSize="11" fill="#b3412e">Alert threshold: {CHOLERA_THRESHOLD} cases</text>
      {weeklyCases.map((w, i) => {
        const x = L + i * bw + bw * 0.2;
        const over = w.cholera >= CHOLERA_THRESHOLD;
        return (
          <g key={w.week}>
            <rect x={x} y={y(w.cholera)} width={bw * 0.6} height={B - y(w.cholera)} rx="3" fill={over ? "#b3412e" : "#9aa39f"}><title>{`${w.week}: ${w.cholera} cases`}</title></rect>
            <text x={x + bw * 0.3} y={y(w.cholera) - 5} textAnchor="middle" fontSize="11" fill="#12302b" fontWeight={over ? 700 : 400}>{w.cholera}</text>
            <text x={x + bw * 0.3} y={B + 16} textAnchor="middle" fontSize="11" fill="#6b7672">{w.week}</text>
          </g>
        );
      })}
    </svg>
  );
}

function MalariaChart() {
  const W = 560, H = 220, L = 50, B = 190, T = 30;
  const vals = weeklyCases.map((w) => w.malaria);
  const min = 3000, max = 5000;
  const x = (i: number) => L + (i * (W - L - 30)) / (vals.length - 1);
  const y = (v: number) => B - ((v - min) / (max - min)) * (B - T);
  const d = vals.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weekly malaria cases statewide, falling since week 42">
      {[3000, 4000, 5000].map((t) => (
        <g key={t}><line x1={L} x2={W - 20} y1={y(t)} y2={y(t)} stroke="#ece9e0" /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#6b7672">{t.toLocaleString()}</text></g>
      ))}
      <path d={d} fill="none" stroke="#1f6f5c" strokeWidth="2.5" />
      {weeklyCases.map((w, i) => (
        <g key={w.week}>
          <circle cx={x(i)} cy={y(w.malaria)} r="4" fill="#1f6f5c"><title>{`${w.week}: ${w.malaria.toLocaleString()} cases`}</title></circle>
          <text x={x(i)} y={B + 16} textAnchor="middle" fontSize="11" fill="#6b7672">{w.week}</text>
        </g>
      ))}
      <text x={x(vals.length - 1)} y={y(vals.at(-1)!) - 10} textAnchor="end" fontSize="11" fontWeight="700" fill="#12302b">{vals.at(-1)!.toLocaleString()}</text>
    </svg>
  );
}

export function MinistryDashboard() {
  const { stock, accessLog, prescriptions, invoices } = useStore();
  const collected = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.patientPays, 0);
  const claimed = invoices.filter((i) => i.claim).reduce((s, i) => s + i.covered, 0);
  const owed = invoices.filter((i) => i.status === "unpaid").reduce((s, i) => s + i.patientPays, 0);
  const enrolled = lgaStats.reduce((s, r) => s + r.enrolled, 0);
  const live = lgaStats.reduce((s, r) => s + r.facilitiesLive, 0);
  const total = lgaStats.reduce((s, r) => s + r.facilitiesTotal, 0);
  const eRx = Math.round(lgaStats.reduce((s, r) => s + r.eRx, 0) / lgaStats.length);
  const stockOuts = stock.filter((l) => l.batches.reduce((s, b) => s + b.qty, 0) === 0);
  const unreviewed = accessLog.filter((a) => a.method === "break-glass" && !a.reviewed);
  const latest = weeklyCases.at(-1)!;
  const firstOver = weeklyCases.find((w) => w.cholera >= CHOLERA_THRESHOLD);
  const weeksOver = weeklyCases.filter((w) => w.cholera >= CHOLERA_THRESHOLD).length;

  return (
    <>
      <PageHeader title="Statewide overview" subtitle="All 16 LGAs · anonymised data only · week 47, 2026" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Residents enrolled" value={enrolled.toLocaleString()} hint="NIN-verified with fingerprint" />
        <Stat label="Facilities live" value={`${live} / ${total}`} tone="brand" />
        <Stat label="E-prescribing rate" value={`${eRx}%`} hint={`${prescriptions.length} e-prescriptions today at GH Ilorin`} />
        <Stat label="Facility stock-outs now" value={stockOuts.length} tone="danger" hint="Tracer medicines at zero" />
      </div>

      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-quiet">Revenue via KW-IRS · General Hospital Ilorin desk</p>
            <p className="mt-1 text-sm">Patient payments go straight to the Kwara State Internal Revenue Service collection account, with a KW-IRS reference for every receipt.</p>
          </div>
          <div className="flex gap-8">
            <div><p className="text-sm text-quiet">Collected</p><p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-brand">{naira(collected)}</p></div>
            <div><p className="text-sm text-quiet">Awaiting payment</p><p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#9a6a14]">{naira(owed)}</p></div>
            <div><p className="text-sm text-quiet">Insurance claims filed</p><p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">{naira(claimed)}</p></div>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="border-danger/40 bg-danger-soft">
          <p className="text-xs font-semibold uppercase tracking-widest text-danger">Outbreak alert</p>
          <p className="mt-2 text-lg font-semibold text-danger">Cholera, Patigi LGA</p>
          <p className="text-sm text-danger">{latest.cholera} cases in {latest.week}, over the threshold of {CHOLERA_THRESHOLD} for {weeksOver} weeks running. Shared with NCDC.</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-widest text-quiet">Stock-outs</p>
          <ul className="mt-2 space-y-1 text-sm">
            {stockOuts.map((l) => <li key={l.facilityId + l.drugId}><b className="text-ink">{facilityName(l.facilityId)}</b>: {drugLabel(l.drugId)}</li>)}
            {stockOuts.length === 0 && <li className="text-quiet">None</li>}
          </ul>
          <Link href="/ministry/supply" className="mt-2 inline-block text-sm font-semibold text-brand underline">Open drug supply</Link>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-widest text-quiet">Privacy</p>
          <p className="mt-2 text-lg font-semibold text-ink">{unreviewed.length} break-glass access{unreviewed.length === 1 ? "" : "es"} awaiting review</p>
          <Link href="/ministry/audit" className="mt-2 inline-block text-sm font-semibold text-brand underline">Open access audit</Link>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Cholera in Patigi crossed the alert threshold in {firstOver?.week}</CardTitle>
          <CholeraChart />
        </Card>
        <Card>
          <CardTitle>Malaria cases statewide are falling</CardTitle>
          <MalariaChart />
        </Card>
      </div>

      <Card>
        <CardTitle>By LGA</CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-quiet"><tr><th className="py-2 pr-4">LGA</th><th className="pr-4 text-right">Enrolled</th><th className="pr-4 text-right">Facilities live</th><th className="pr-4 text-right">E-prescribing</th><th className="text-right">Stock-outs</th></tr></thead>
            <tbody className="divide-y divide-line">
              {lgaStats.map((r) => (
                <tr key={r.lga}>
                  <td className="py-2 pr-4 font-semibold text-ink">{r.lga}</td>
                  <td className="pr-4 text-right tabular-nums">{r.enrolled.toLocaleString()}</td>
                  <td className="pr-4 text-right tabular-nums">{r.facilitiesLive} / {r.facilitiesTotal}</td>
                  <td className="pr-4 text-right tabular-nums"><span className={r.eRx < 70 ? "font-semibold text-[#9a6a14]" : ""}>{r.eRx}%</span></td>
                  <td className="text-right">{r.stockOuts > 2 ? <Badge tone="danger">{r.stockOuts}</Badge> : r.stockOuts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-quiet">LGA figures are illustrative demo values.</p>
      </Card>
    </>
  );
}
