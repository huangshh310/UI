"use client";

import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { resolveDecisionCopy } from "./permission-request.logic.js";
import type { PermissionDecision } from "./permission-request.types.js";

function ResultStatusIcon({ kind }: { kind: "allowed" | "denied" | "expired" }) {
  if (kind === "allowed") return <CheckCircle2 aria-hidden="true" className="size-4" />;
  if (kind === "denied") return <XCircle aria-hidden="true" className="size-4" />;
  return <Clock aria-hidden="true" className="size-4" />;
}

export function PermissionResultView(props: {
  decision: PermissionDecision;
  agentName: string;
  action: string;
  duration: number;
  now: number;
  onReset: () => void;
}) {
  const { decision, agentName, action, duration, now, onReset } = props;
  const copy = resolveDecisionCopy(decision, agentName, duration, now);

  return (
    <div data-slot="permission-request-card">
      <output data-slot="permission-request-result" data-kind={copy.kind}>
        <span
          data-slot="permission-request-result-icon"
          className="grid size-4 shrink-0 place-items-center"
        >
          <ResultStatusIcon kind={copy.kind} />
        </span>
        <span className="grid min-w-0 flex-1">
          <span
            className="truncate font-medium"
            style={{ color: "var(--pr-strong)" }}
            title={`${copy.head} · ${action}`}
          >
            {copy.head}
            <span className="font-normal" style={{ color: "var(--pr-muted)" }}>
              {" · "}
              <span dir="auto">{action}</span>
            </span>
          </span>
          <span className="truncate text-[12px] leading-4" style={{ color: "var(--pr-muted)" }}>
            {copy.note}
          </span>
        </span>
        <button type="button" data-slot="permission-request-ghost" onClick={onReset}>
          {copy.button}
        </button>
        {copy.drainFraction !== null && (
          <span data-slot="permission-request-drain" aria-hidden="true">
            <span style={{ transform: `scaleX(${copy.drainFraction.toFixed(4)})` }} />
          </span>
        )}
      </output>
    </div>
  );
}
