"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { staff } from "@/lib/data";
import { facilityName } from "@/lib/clinical";
import { useStore } from "@/lib/store";
import { FingerprintScanner } from "@/components/FingerprintScanner";
import { Badge } from "@/components/ui";

const ROLE_TONE = { doctor: "brand", nurse: "brand", pharmacist: "amber", ministry: "neutral", billing: "amber" } as const;
const ROLE_BADGE = { doctor: "Doctor", nurse: "Nurse", pharmacist: "Pharmacist", ministry: "Ministry", billing: "KW-IRS desk" } as const;

export default function SignIn() {
  const { signIn, me, ready } = useStore();
  const router = useRouter();
  const [chosen, setChosen] = useState<string | null>(null);

  useEffect(() => {
    if (ready && me) router.replace("/dashboard");
  }, [ready, me, router]);

  const person = staff.find((s) => s.id === chosen);

  return (
    <div className="grid min-h-screen md:grid-cols-[1fr_1.1fr]">
      <section className="flex flex-col justify-between bg-ink p-8 text-[#c5d6d0] md:p-14">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber">Kwara State Ministry of Health</p>
          <h1 className="mt-6 text-5xl font-bold text-paper md:text-6xl">KwaraHealth+</h1>
          <p className="mt-4 max-w-md text-lg">One NIN-linked, fingerprint-secured health record for every Kwara resident.</p>
        </div>
        <div className="mt-10 max-w-md space-y-2 text-sm">
          <p className="font-semibold text-paper">Prototype</p>
          <p>Everything here uses fictional patients and staff. The fingerprint scanner, NIMC check and SMS codes are simulated. Data stays in this browser.</p>
        </div>
      </section>

      <section className="flex items-center justify-center p-6 md:p-14">
        <div className="w-full max-w-lg">
          {!person ? (
            <>
              <h2 className="text-2xl font-semibold">Staff sign-in</h2>
              <p className="mt-1 text-quiet">Choose a demo account, then sign in with a fingerprint.</p>
              <div className="mt-6 space-y-3">
                {staff.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setChosen(s.id)}
                    className="flex w-full items-center justify-between gap-4 rounded-xl border border-line bg-card p-4 text-left transition hover:border-brand hover:shadow-sm"
                  >
                    <div>
                      <p className="font-semibold text-ink">{s.name}</p>
                      <p className="text-sm text-quiet">{s.title} · {facilityName(s.facilityId)}</p>
                    </div>
                    <Badge tone={ROLE_TONE[s.role]}>{ROLE_BADGE[s.role]}</Badge>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-line bg-card p-8 text-center">
              <p className="text-sm text-quiet">Signing in as</p>
              <p className="text-xl font-semibold text-ink">{person.name}</p>
              <p className="mb-8 text-sm text-quiet">{person.licence}</p>
              <FingerprintScanner
                label="Place your finger on the scanner"
                onMatch={() => { signIn(person.id); router.push("/dashboard"); }}
              />
              <button onClick={() => setChosen(null)} className="mt-6 text-sm font-semibold text-brand underline">Choose another account</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
