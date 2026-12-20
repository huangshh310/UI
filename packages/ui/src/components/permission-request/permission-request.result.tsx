"use client";

import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { resolveDecisionCopy } from "./permission-request.logic.js";
import type { PermissionDecision, PermissionRequestLabels } from "./permission-request.types.js";

function ResultStatusIcon({ kind }: { kind: "allowed" | "denied" | "expired" }) {
  if (kind === "allowed") return <CheckCircle2 aria-hidden="true" className="size-4" />;
  if (kind === "denied") return <XCircle aria-hidden="true" className="size-4" />;
  return <Clock aria-hidden="true" className="size-4" />;
}

interface PermissionResultViewProps {
  decision: PermissionDecision;
  agentName: string;
  action: string;
  duration: number;
  now: number;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  formatDate?: (timestamp: number) => string;
  onReset?: () => void;
}

export function PermissionResultView(props: PermissionResultViewProps) {
  const { decision, agentName, action, duration, now, disabled, labels, formatDate, onReset } =
    props;
  const copy = resolveDecisionCopy(decision, agentName, duration, now, labels, formatDate);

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
        {onReset && (
          <button
            type="button"
            disabled={disabled}
            data-slot="permission-request-ghost"
            onClick={onReset}
          >
            {copy.button}
          </button>
        )}
        {copy.drainFraction !== null && (
          <span data-slot="permission-request-drain" aria-hidden="true">
            <span style={{ transform: `scaleX(${copy.drainFraction.toFixed(4)})` }} />
          </span>
        )}
      </output>
    </div>
  );
}
