"use client";

import type { Presence } from "@/lib/types";

export const PRESENCE_LABEL: Record<Presence, string> = { online: "Online", busy: "In clinic", offline: "Offline" };
const COLOR: Record<Presence, string> = { online: "#2e9e6a", busy: "#e3a33b", offline: "#9aa39f" };

export function PresenceDot({ status, size = 10, ring = true }: { status: Presence; size?: number; ring?: boolean }) {
  return (
    <span
      title={PRESENCE_LABEL[status]}
      aria-label={PRESENCE_LABEL[status]}
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: COLOR[status], boxShadow: ring ? "0 0 0 2px #fcfbf7" : undefined }}
    />
  );
}
