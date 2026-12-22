"use client";

import { cn } from "@matt-ui/utils";
import {
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  FileText,
  RefreshCw,
  Settings2,
  User,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import { useId } from "react";
import type { NodeSummary } from "./token-flow.model.js";
import type { TokenFlowLabels, TokenFlowUnit, TokenLink } from "./token-flow.types.js";
import { tflNodeCard } from "./token-flow.variants.js";

export function UnitToggle({
  unit,
  labels,
  onChange,
}: {
  unit: TokenFlowUnit;
  labels: Pick<TokenFlowLabels, "unitGroup" | "unitTokens" | "unitCost">;
  onChange: (next: TokenFlowUnit) => void;
}) {
  const name = useId();
  const opts: { value: TokenFlowUnit; label: string }[] = [
    { value: "tokens", label: labels.unitTokens },
    { value: "cost", label: labels.unitCost },
  ];
  return (
    <fieldset
      data-slot="token-flow-unit-toggle"
      className="m-0 inline-flex items-center rounded-lg border-0 bg-muted p-0.5 group-data-[surface=classic]/tfl:ring-1 group-data-[surface=classic]/tfl:ring-border"
    >
      <legend className="sr-only">{labels.unitGroup}</legend>
      {opts.map((opt) => {
        const active = unit === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              "relative cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-card text-card-foreground shadow-2xs"
                : "text-muted-foreground hover:text-card-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={active}
              onChange={() => onChange(opt.value)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            {opt.label}
          </label>
        );
      })}
    </fieldset>
  );
}

function resolveFlowIcon(node: NodeSummary) {
  if (node.tone === "delivered") return <CheckCircle2 size={13} />;
  if (node.tone === "retried") return <RefreshCw size={13} />;
  if (node.tone === "wasted") return <XCircle size={13} />;
  if (node.kind === "system") return <Settings2 size={13} />;
  if (node.kind === "user") return <User size={13} />;
  if (node.kind === "tool") return <Wrench size={13} />;
  if (node.kind === "file") return <FileText size={13} />;
  if (node.kind === "memory") return <Brain size={13} />;
  if (node.kind === "agent") return <Bot size={13} />;
  return <Cpu size={13} />;
}

function FlowNodeGlyph({ node }: { node: NodeSummary }) {
  return (
    <span
      aria-hidden="true"
      style={{
        color: node.color,
        backgroundColor: `color-mix(in oklab, ${node.color} 11%, var(--ui-card))`,
      }}
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg ring-1 ring-border/75"
    >
      {resolveFlowIcon(node)}
    </span>
  );
}

function NodeShareMeter({
  node,
  labels,
}: {
  node: NodeSummary;
  labels: Pick<TokenFlowLabels, "pricePerThousand">;
}) {
  return (
    <span className="mt-1 flex items-center gap-2">
      <span
        aria-hidden="true"
        className="flex h-1 flex-1 gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        {node.slices ? (
          node.slices.map((s, idx) => (
            <span
              key={idx}
              style={{ width: `${s.pct}%`, backgroundColor: s.color }}
              className="block h-full rounded-full"
            />
          ))
        ) : (
          <span
            style={{ width: `${Math.max(5, node.share)}%`, backgroundColor: node.color }}
            className="block h-full rounded-full"
          />
        )}
      </span>
      <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
        {node.price !== undefined ? labels.pricePerThousand(node.price) : `${node.share}%`}
      </span>
    </span>
  );
}

export function FlowNodeCard(props: {
  node: NodeSummary;
  unit: TokenFlowUnit;
  classicAccent: boolean;
  selected: boolean;
  dimmed: boolean;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: Pick<TokenFlowLabels, "pricePerThousand">;
  onSelect: () => void;
}) {
  const { node, unit, classicAccent, selected, dimmed, formatValue, labels, onSelect } = props;
  const primary =
    unit === "tokens" ? formatValue(node.tokens, "tokens") : formatValue(node.cost, "cost");
  const secondary =
    unit === "tokens" ? formatValue(node.cost, "cost") : formatValue(node.tokens, "tokens");

  return (
    <button
      type="button"
      data-slot="token-flow-node"
      data-tf-node={node.id}
      aria-pressed={selected}
      onClick={onSelect}
      style={classicAccent ? { borderLeft: `3px solid ${node.color}` } : undefined}
      className={cn(
        tflNodeCard,
        "relative z-[1]",
        selected && "ring-2 ring-trail-strong",
        dimmed && "opacity-35",
      )}
    >
      <span className="flex items-center gap-2">
        <FlowNodeGlyph node={node} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-card-foreground">{node.label}</span>
          <span className="truncate text-[11px] text-muted-foreground tabular-nums">
            {primary} · {secondary}
          </span>
        </span>
      </span>
      <NodeShareMeter node={node} labels={labels} />
    </button>
  );
}

function FlowLinkList({
  title,
  items,
  nameMap,
  pickId,
  formatValue,
}: {
  title: string;
  items: readonly TokenLink[];
  nameMap: Map<string, string>;
  pickId: (l: TokenLink) => string;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-lg bg-muted/50 p-2">
      <p className="m-0 mb-1 text-[10.5px] font-semibold text-muted-foreground">{title}</p>
      {items.slice(0, 4).map((l) => {
        const peer = pickId(l);
        return (
          <p
            key={`${l.from}-${l.to}`}
            className="m-0 flex justify-between text-[11.5px] tabular-nums"
          >
            <span className="truncate">{nameMap.get(peer) ?? peer}</span>
            <span>{formatValue(l.tokens, "tokens")}</span>
          </p>
        );
      })}
    </div>
  );
}

function FlowDetailHeader({
  node,
  formatValue,
  labels,
  onClose,
}: {
  node: NodeSummary;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="m-0 font-semibold text-card-foreground">
          {labels.nodeDetailTitle(node.label)}
        </p>
        <p className="m-0 text-[11.5px] text-muted-foreground tabular-nums">
          {formatValue(node.tokens, "tokens")} {labels.tokensSuffix} ·{" "}
          {formatValue(node.cost, "cost")} · {labels.nodeShare(node.share)}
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
  );
}

export function FlowNodeDetail({
  node,
  links,
  nameMap,
  formatValue,
  labels,
  onClose,
}: {
  node: NodeSummary;
  links: readonly TokenLink[];
  nameMap: Map<string, string>;
  formatValue: (value: number, unit: TokenFlowUnit) => string;
  labels: TokenFlowLabels;
  onClose: () => void;
}) {
  return (
    <div
      data-slot="token-flow-detail"
      className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs"
    >
      <FlowDetailHeader node={node} formatValue={formatValue} labels={labels} onClose={onClose} />
      <div className="mt-2.5 grid grid-cols-1 gap-2 @min-[28rem]/tfl:grid-cols-2">
        <FlowLinkList
          items={links.filter((l) => l.to === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.from}
          title={labels.inboundHeading}
          formatValue={formatValue}
        />
        <FlowLinkList
          items={links.filter((l) => l.from === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.to}
          title={labels.outboundHeading}
          formatValue={formatValue}
        />
      </div>
    </div>
  );
}
