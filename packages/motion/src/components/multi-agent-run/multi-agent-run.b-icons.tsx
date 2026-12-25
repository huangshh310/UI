"use client";

import { Activity, CheckCircle2, Clock3, Coins, Layers } from "lucide-react";
import type { ReactNode } from "react";
import { resolveAgentColor, resolveAgentMark } from "./multi-agent-run.a-model.js";
import type {
  MultiAgentBadgeMark,
  MultiAgentIdentity,
  MultiAgentStatIcon,
  MultiAgentSubagentState,
} from "./multi-agent-run.types.js";
import { MAR_CLS } from "./multi-agent-run.variants.js";

const BADGE_GLYPH_RENDERERS: Record<MultiAgentBadgeMark, (color: string) => ReactNode> = {
  prism: (color) => (
    <path d="M8 2.5L13 11.5H3L8 2.5Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
  ),
  grid: (color) => (
    <>
      <rect x="3.2" y="3.2" width="3.8" height="3.8" rx="0.9" fill={color} />
      <rect x="9" y="3.2" width="3.8" height="3.8" rx="0.9" fill={color} fillOpacity="0.45" />
      <rect x="3.2" y="9" width="3.8" height="3.8" rx="0.9" fill={color} fillOpacity="0.45" />
      <rect x="9" y="9" width="3.8" height="3.8" rx="0.9" fill={color} />
    </>
  ),
  orbit: (color) => (
    <>
      <circle cx="8" cy="8" r="2.2" fill={color} />
      <ellipse
        cx="8"
        cy="8"
        rx="5.5"
        ry="2.6"
        transform="rotate(-32 8 8)"
        stroke={color}
        strokeWidth="1.35"
      />
    </>
  ),
  spark: (color) => (
    <path d="M8 2.4L9.5 6.5L13.6 8L9.5 9.5L8 13.6L6.5 9.5L2.4 8L6.5 6.5L8 2.4Z" fill={color} />
  ),
  compass: (color) => (
    <>
      <circle cx="8" cy="8" r="5.2" stroke={color} strokeWidth="1.4" />
      <path d="M10.4 5.6L9 9L5.6 10.4L7 7L10.4 5.6Z" fill={color} />
    </>
  ),
  hex: (color) => (
    <path
      d="M8 2.6L12.6 5.3V10.7L8 13.4L3.4 10.7V5.3L8 2.6Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  ),
  layers: (color) => (
    <>
      <path d="M3 6.2L8 3.6L13 6.2L8 8.8L3 6.2Z" fill={color} />
      <path d="M3.5 9.8L8 12.2L12.5 9.8" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  pulse: (color) => (
    <path
      d="M2.5 8H5.1L6.7 4.4L9.3 11.6L10.9 8H13.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export function AgentBadgeAvatar({
  agent,
  size,
  muted = false,
}: {
  agent: MultiAgentIdentity;
  size: "lead" | "sub";
  muted?: boolean;
}) {
  const mark = resolveAgentMark(agent);
  const color = resolveAgentColor(agent);
  const iconPx = size === "lead" ? 13 : 11;
  const cls = size === "lead" ? MAR_CLS.leadAvatar : MAR_CLS.subAvatar;

  return (
    <span
      data-slot={size === "lead" ? "mar-lead-avatar" : "mar-sub-avatar"}
      aria-hidden="true"
      className={muted ? `${cls} opacity-50` : cls}
    >
      <svg width={iconPx} height={iconPx} viewBox="0 0 16 16" fill="none">
        {BADGE_GLYPH_RENDERERS[mark](color)}
      </svg>
    </span>
  );
}

export function RunSpinnerIcon({
  size = 12,
  tone = "info",
}: {
  size?: number;
  tone?: "info" | "muted";
}) {
  const stroke = tone === "info" ? "var(--ui-info)" : "var(--ui-muted-foreground)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="8" cy="8" r="6" stroke={stroke} strokeOpacity="0.22" strokeWidth="1.7" />
      <path
        data-slot="mar-spinner"
        d="M8 2A6 6 0 0 1 14 8"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StatusStaticSvg({ slot, children }: { slot: string; children: ReactNode }) {
  return (
    <svg
      data-slot={slot}
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      {children}
    </svg>
  );
}

export function SubagentStatusIcon({ state }: { state: MultiAgentSubagentState }) {
  if (state === "working") {
    return (
      <span
        data-slot="mar-status-working"
        className="inline-flex size-4 shrink-0 items-center justify-center"
        aria-hidden="true"
      >
        <RunSpinnerIcon size={15} tone="info" />
      </span>
    );
  }
  if (state === "queued") {
    return (
      <StatusStaticSvg slot="mar-status-queued">
        <circle
          cx="8"
          cy="8"
          r="5.75"
          stroke="var(--ui-border-strong)"
          strokeWidth="1.4"
          strokeDasharray="2.4 2.4"
          strokeLinecap="round"
        />
      </StatusStaticSvg>
    );
  }
  if (state === "stopped") {
    return (
      <StatusStaticSvg slot="mar-status-stopped">
        <circle cx="8" cy="8" r="7.5" fill="var(--ui-secondary)" />
        <rect x="5.4" y="5.4" width="5.2" height="5.2" rx="1.2" fill="var(--ui-muted-foreground)" />
      </StatusStaticSvg>
    );
  }
  return (
    <StatusStaticSvg slot="mar-status-done">
      <circle cx="8" cy="8" r="7.5" fill="var(--ui-secondary)" />
      <path
        d="M5.1 8.2L7.1 10.2L11 6.1"
        stroke="var(--ui-muted-foreground)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </StatusStaticSvg>
  );
}

const STAT_ICON_MAP = {
  clock: Clock3,
  check: CheckCircle2,
  tokens: Coins,
  layers: Layers,
  activity: Activity,
} as const;

export function RunStatGlyph({ icon }: { icon?: MultiAgentStatIcon }) {
  const Icon = icon ? STAT_ICON_MAP[icon] : Activity;
  return <Icon size={11} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />;
}
