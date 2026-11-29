"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "scanning" | "matched" | "failed";

export function FingerprintScanner({
  label = "Place finger on the scanner",
  onMatch,
  onFail,
  allowFailDemo = true,
  compact = false,
}: {
  label?: string;
  onMatch: () => void;
  onFail?: () => void;
  allowFailDemo?: boolean;
  compact?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [simulateFail, setSimulateFail] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const scan = () => {
    if (phase === "scanning") return;
    setPhase("scanning");
    timer.current = setTimeout(() => {
      if (simulateFail) {
        setPhase("failed");
        onFail?.();
      } else {
        setPhase("matched");
        timer.current = setTimeout(onMatch, 650);
      }
    }, 1400);
  };

  const size = compact ? 120 : 160;
  const ring =
    phase === "matched" ? "border-brand bg-brand-soft" :
    phase === "failed" ? "border-danger bg-danger-soft" :
    phase === "scanning" ? "border-amber bg-amber-soft" : "border-line bg-white hover:border-brand";
  const stroke = phase === "matched" ? "#1f6f5c" : phase === "failed" ? "#b3412e" : "#12302b";

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={scan}
        aria-label="Fingerprint scanner: click to place finger"
        className={`relative flex items-center justify-center overflow-hidden rounded-full border-4 transition ${ring}`}
        style={{ width: size, height: size }}
      >
        <svg width={size * 0.55} height={size * 0.65} viewBox="0 0 60 72" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" opacity={phase === "idle" ? 0.75 : 1}>
          <path d="M8 30c0-12 10-22 22-22s22 10 22 22" />
          <path d="M14 34c0-9 7-16 16-16s16 7 16 16c0 8-1 16-4 24" />
          <path d="M20 36c0-6 4-10 10-10s10 4 10 10c0 10-2 19-6 27" />
          <path d="M26 38c0-3 2-5 4-5s4 2 4 5c0 12-3 22-8 30" />
          <path d="M8 40c0 6 1 12 3 17" />
          <path d="M14 46c0 6 2 12 5 18" />
          <path d="M20 48c0 5 1 10 4 16" />
        </svg>
        {phase === "scanning" && <div className="scanline absolute left-2 right-2 top-1/2 h-1 rounded bg-amber shadow-[0_0_12px_#e3a33b]" />}
        {phase === "matched" && (
          <div className="pop absolute inset-0 flex items-center justify-center bg-brand/85 text-white">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12l5 5L20 7" /></svg>
          </div>
        )}
      </button>
      <p className="text-center text-sm font-semibold text-ink" aria-live="polite">
        {phase === "idle" && label}
        {phase === "scanning" && "Reading fingerprint…"}
        {phase === "matched" && "Match confirmed"}
        {phase === "failed" && "No match. Try another finger or use the fallback."}
      </p>
      {phase === "failed" && (
        <button type="button" className="text-sm font-semibold text-brand underline" onClick={() => setPhase("idle")}>Scan again</button>
      )}
      {allowFailDemo && phase === "idle" && (
        <label className="flex items-center gap-2 text-xs text-quiet">
          <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} />
          Demo: simulate a failed match
        </label>
      )}
    </div>
  );
}
