"use client";

import { BarChart3, Code2, FlaskConical, Search } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { effortLevelBars } from "./reasoning-summary.model.js";
import type { ReasonKindConfig, ReasonModelEffort } from "./reasoning-summary.types.js";

const TWINKLE_DELAYS = [0, 120, 240, 120, 240, 360, 240, 360, 480];

export function ReasoningPixelMark({
  seed,
  color,
  busy,
}: {
  seed: string;
  color?: string;
  busy?: boolean;
}) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bits = Array.from({ length: 9 }, (_, i) => ((h >> (i + 1)) & 1) === 1);
  bits[4] = true;
  return (
    <span
      data-slot="reasoning-summary-mark"
      data-busy={busy ? "true" : undefined}
      style={color ? ({ "--rs-blue": color } as CSSProperties) : undefined}
      aria-hidden="true"
    >
      {bits.map((on, i) => (
        <i
          key={i}
          data-on={on ? "true" : undefined}
          style={busy && on ? { animationDelay: `${TWINKLE_DELAYS[i]}ms` } : undefined}
        />
      ))}
    </span>
  );
}

export function KindGlyph({ kindKey, config }: { kindKey: string; config: ReasonKindConfig }) {
  if (config.icon) return <>{config.icon}</>;
  if (kindKey === "search") return <Search className="size-[13px]" aria-hidden="true" />;
  if (kindKey === "analyze") return <BarChart3 className="size-[13px]" aria-hidden="true" />;
  if (kindKey === "code") return <Code2 className="size-[13px]" aria-hidden="true" />;
  if (kindKey === "test") return <FlaskConical className="size-[13px]" aria-hidden="true" />;
  return (
    <span
      className="inline-block size-2 rounded-[2px]"
      style={{ background: config.color }}
      aria-hidden="true"
    />
  );
}

export function EffortMeter({ effort, color }: { effort?: ReasonModelEffort; color: string }) {
  const lit = effortLevelBars(effort);
  const heights = [4.5, 6, 7.5, 9];
  return (
    <span
      data-slot="reasoning-summary-effort"
      style={{ "--rs-k": color } as CSSProperties}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <i key={i} data-on={i < lit ? "true" : undefined} style={{ height: `${h}px` }} />
      ))}
    </span>
  );
}

export function BadgeGlyph({ name, icon }: { name: string; icon?: ReactNode }) {
  if (icon) return <span data-slot="reasoning-summary-badge-icon">{icon}</span>;
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span data-slot="reasoning-summary-badge-icon" aria-hidden="true">
      {initial}
    </span>
  );
}
