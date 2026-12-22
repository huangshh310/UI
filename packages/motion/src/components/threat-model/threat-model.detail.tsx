"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, Check, X } from "lucide-react";
import type {
  ThreatBoundary,
  ThreatFlow,
  ThreatModelLabels,
  ThreatNode,
  ThreatRisk,
} from "./threat-model.types.js";
import { tmDetailCard } from "./threat-model.variants.js";

function findBoundaryLabel(
  nodeId: string,
  boundaries: readonly ThreatBoundary[],
  fallback: string,
): string {
  return boundaries.find((b) => b.nodes.includes(nodeId))?.label ?? fallback;
}

function formatFlowMeta(
  flow: ThreatFlow,
  fromZone: string,
  toZone: string,
  labels: ThreatModelLabels,
): string {
  const enc = flow.encrypted === false ? labels.plaintext : labels.encrypted;
  const pii =
    flow.data === "pii" ? (flow.redacted ? labels.piiRedacted : labels.piiRaw) : labels.regularData;
  return labels.flowMeta(flow.label, fromZone, toZone, enc, pii);
}

function RiskCallout(props: {
  flow: ThreatFlow;
  risk: ThreatRisk;
  resolved: boolean;
  labels: ThreatModelLabels;
  onResolve?: (flowId: string, flow: ThreatFlow) => void;
}) {
  const { flow, risk, resolved, labels, onResolve } = props;
  const tone = resolved
    ? "bg-success/10 text-success ring-success/25"
    : risk.level === "high"
      ? "bg-destructive/10 text-destructive ring-destructive/25"
      : "bg-warning/10 text-warning ring-warning/25";

  return (
    <div
      className={cn(
        "mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ring-1",
        tone,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="m-0 flex items-center gap-1.5 font-semibold">
          {resolved ? (
            <Check size={13} aria-hidden="true" />
          ) : (
            <AlertTriangle size={13} aria-hidden="true" />
          )}
          <span>{resolved ? labels.resolvedPrefix(risk.title) : risk.title}</span>
        </p>
        {risk.fix && !resolved && (
          <p className="m-0 mt-0.5 text-[11.5px] text-muted-foreground">{risk.fix}</p>
        )}
      </div>
      {!resolved && onResolve && (
        <button
          type="button"
          onClick={() => onResolve(flow.id, flow)}
          className="m-0 shrink-0 cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-xs font-medium text-card-foreground ring-1 ring-border shadow-2xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.resolveAction}
        </button>
      )}
    </div>
  );
}

export function NodeDetailPanel(props: {
  node: ThreatNode;
  boundaries: readonly ThreatBoundary[];
  flows: readonly ThreatFlow[];
  nodeMap: Map<string, ThreatNode>;
  labels: ThreatModelLabels;
  onOpenFlow: (flowId: string) => void;
  onClose: () => void;
}) {
  const { node, boundaries, flows, nodeMap, labels, onOpenFlow, onClose } = props;
  const related = flows.filter((f) => f.from === node.id || f.to === node.id);
  const receivesPii = flows.some((f) => f.to === node.id && f.data === "pii");
  const boundary = findBoundaryLabel(node.id, boundaries, labels.externalBoundary);

  return (
    <div data-slot="threat-model-detail" className={tmDetailCard}>
      <div className="flex items-start justify-between gap-2 group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:pb-2">
        <div>
          <p className="m-0 text-xs font-semibold text-card-foreground">{node.name}</p>
          <p className="m-0 text-[11.5px] text-muted-foreground">
            {labels.nodeBoundaryMeta(boundary, receivesPii)}
          </p>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X size={13} />
        </button>
      </div>
      <div className="mt-2.5 flex flex-col gap-1.5 group-data-[surface=classic]/tm:rounded-xl group-data-[surface=classic]/tm:bg-card group-data-[surface=classic]/tm:p-2 group-data-[surface=classic]/tm:ring-1 group-data-[surface=classic]/tm:ring-border/75">
        {related.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onOpenFlow(f.id)}
            className="m-0 flex cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-muted/50 px-2.5 py-1.5 text-start text-xs text-card-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="truncate font-medium">
              {nodeMap.get(f.from)?.name ?? f.from} → {nodeMap.get(f.to)?.name ?? f.to}
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground">{f.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FlowDetailPanel(props: {
  flow: ThreatFlow;
  boundaries: readonly ThreatBoundary[];
  nodeMap: Map<string, ThreatNode>;
  resolved: boolean;
  labels: ThreatModelLabels;
  onResolve?: (flowId: string, flow: ThreatFlow) => void;
  onClose: () => void;
}) {
  const { flow, boundaries, nodeMap, resolved, labels, onResolve, onClose } = props;
  const fromName = nodeMap.get(flow.from)?.name ?? flow.from;
  const toName = nodeMap.get(flow.to)?.name ?? flow.to;
  const meta = formatFlowMeta(
    flow,
    findBoundaryLabel(flow.from, boundaries, labels.externalBoundary),
    findBoundaryLabel(flow.to, boundaries, labels.externalBoundary),
    labels,
  );

  return (
    <div data-slot="threat-model-detail" className={tmDetailCard}>
      <div className="flex items-start justify-between gap-2 group-data-[surface=classic]/tm:px-1.5 group-data-[surface=classic]/tm:pb-2">
        <div>
          <p dir="ltr" className="m-0 text-xs font-semibold text-card-foreground">
            {fromName} → {toName}
          </p>
          <p className="m-0 text-[11.5px] text-muted-foreground">{meta}</p>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X size={13} />
        </button>
      </div>
      {flow.risk && (
        <RiskCallout
          flow={flow}
          risk={flow.risk}
          resolved={resolved}
          labels={labels}
          onResolve={onResolve}
        />
      )}
    </div>
  );
}
