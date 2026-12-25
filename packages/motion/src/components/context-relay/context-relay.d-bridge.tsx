"use client";

import { useId } from "react";
import type { RelayBridgeState, RelayViewContext } from "./context-relay.types.js";
import { CTXR_CLS, ctxrBridgePillClass } from "./context-relay.variants.js";

interface RelayBridgeSvgProps {
  gradId: string;
  strokeColor: string;
  active: boolean;
  showBeam: boolean;
}

function RelayBridgeSvg({ gradId, strokeColor, active, showBeam }: RelayBridgeSvgProps) {
  return (
    <svg
      aria-hidden="true"
      width={88}
      height={28}
      viewBox="0 0 88 28"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={0} y1={14} x2={88} y2={14}>
          <stop offset="0%" stopColor="var(--ui-palette-blue)" stopOpacity={0.35} />
          <stop offset="50%" stopColor="var(--ui-signal)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--ui-palette-cyan)" stopOpacity={0.45} />
        </linearGradient>
      </defs>
      <path
        d="M 0 14 H 88"
        fill="none"
        stroke={strokeColor}
        strokeWidth={active ? 1.6 : 1.25}
        strokeLinecap="round"
      />
      {showBeam ? (
        <path
          data-slot="ctxr-bridge-beam"
          d="M 0 14 H 88"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      ) : null}
      <circle cx={0} cy={14} r={3} fill="var(--ui-card)" stroke={strokeColor} strokeWidth={1.5} />
      <circle cx={88} cy={14} r={3} fill="var(--ui-card)" stroke={strokeColor} strokeWidth={1.5} />
    </svg>
  );
}

export interface RelayHandoffBridgeProps {
  bridge: RelayBridgeState;
  ctx: RelayViewContext;
}

export function RelayHandoffBridge({ bridge, ctx }: RelayHandoffBridgeProps) {
  const uid = useId();
  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `${safeId}-bridge-grad`;
  const strokeColor = bridge.active ? "var(--ui-signal)" : "var(--ui-border-strong)";
  const showBeam = bridge.active && bridge.pulsing && !ctx.reducedMotion;

  return (
    <div
      data-slot="ctxr-bridge"
      data-active={bridge.active ? "true" : "false"}
      data-pulsing={bridge.pulsing ? "true" : "false"}
      className={CTXR_CLS.bridgeWrap}
    >
      <RelayBridgeSvg
        gradId={gradId}
        strokeColor={strokeColor}
        active={bridge.active}
        showBeam={showBeam}
      />
      <span data-slot="ctxr-bridge-pill" className={ctxrBridgePillClass(bridge.active)}>
        {ctx.labels.handoffPill}
      </span>
    </div>
  );
}
