"use client";

import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { useId } from "react";
import { formatFlowCost, formatFlowTokens, type NodeSummary } from "./token-flow.model.js";
import type { TokenFlowUnit, TokenLink } from "./token-flow.types.js";
import { tflNodeCard } from "./token-flow.variants.js";

export function UnitToggle({
  unit,
  onChange,
}: {
  unit: TokenFlowUnit;
  onChange: (next: TokenFlowUnit) => void;
}) {
  const name = useId();
  const opts: { value: TokenFlowUnit; label: string }[] = [
    { value: "tokens", label: "Tokens" },
    { value: "cost", label: "$" },
  ];
  return (
    <fieldset className="m-0 inline-flex items-center rounded-lg bg-muted p-0.5 border-0 group-data-[surface=classic]/tfl:ring-1 group-data-[surface=classic]/tfl:ring-border">
      <legend className="sr-only">计量单位</legend>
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

export function FlowNodeCard(props: {
  node: NodeSummary;
  unit: TokenFlowUnit;
  classicAccent: boolean;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
}) {
  const { node, unit, classicAccent, selected, dimmed, onSelect } = props;
  const primary = unit === "tokens" ? formatFlowTokens(node.tokens) : formatFlowCost(node.cost);
  const secondary = unit === "tokens" ? formatFlowCost(node.cost) : formatFlowTokens(node.tokens);

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      style={classicAccent ? { borderLeft: `3px solid ${node.color}` } : undefined}
      className={cn(tflNodeCard, selected && "ring-2 ring-trail-strong", dimmed && "opacity-35")}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="truncate font-semibold text-card-foreground">{node.label}</span>
        <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">
          {node.share}%
        </span>
      </span>
      <span className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums">
        <span>
          {primary} · {secondary}
        </span>
        {node.price !== undefined && <span>${(node.price / 1000).toFixed(4)}/1K</span>}
      </span>
      <span
        aria-hidden="true"
        className="mt-0.5 block h-1 w-full overflow-hidden rounded-full bg-muted"
      >
        <span
          style={{ width: `${Math.max(4, node.share)}%`, backgroundColor: node.color }}
          className="block h-full rounded-full"
        />
      </span>
    </button>
  );
}

function FlowLinkList({
  title,
  items,
  nameMap,
  pickId,
}: {
  title: string;
  items: readonly TokenLink[];
  nameMap: Map<string, string>;
  pickId: (l: TokenLink) => string;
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
            <span>{formatFlowTokens(l.tokens)}</span>
          </p>
        );
      })}
    </div>
  );
}

export function FlowNodeDetail({
  node,
  links,
  nameMap,
  onClose,
}: {
  node: NodeSummary;
  links: readonly TokenLink[];
  nameMap: Map<string, string>;
  onClose: () => void;
}) {
  return (
    <div className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="m-0 font-semibold text-card-foreground">{node.label} 详情</p>
          <p className="m-0 text-[11.5px] text-muted-foreground tabular-nums">
            {formatFlowTokens(node.tokens)} tokens · {formatFlowCost(node.cost)} · 占比 {node.share}
            %
          </p>
        </div>
        <button
          type="button"
          aria-label="关闭节点详情"
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      <div className="mt-2.5 grid grid-cols-1 gap-2 @min-[28rem]/tfl:grid-cols-2">
        <FlowLinkList
          items={links.filter((l) => l.to === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.from}
          title="来源"
        />
        <FlowLinkList
          items={links.filter((l) => l.from === node.id)}
          nameMap={nameMap}
          pickId={(l) => l.to}
          title="去向"
        />
      </div>
    </div>
  );
}
