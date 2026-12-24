"use client";

import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, ChevronDown, Clock3, RotateCw, Sparkles } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import type { FleetAction } from "../agent-fleet/index.js";
import { resolveInboxMeta, type MissionInboxItem } from "./mission-control.a-model.js";
import type {
  MissionControlAgent,
  MissionControlLabels,
  MissionControlSurface,
} from "./mission-control.types.js";
import {
  MISSION_BTN_PRIMARY,
  MISSION_BTN_SECONDARY,
  MISSION_FOCUS_RING,
  missionInboxCardClass,
  missionPanelClass,
  missionTrayClass,
} from "./mission-control.variants.js";

function handleEscapeCollapse(
  event: KeyboardEvent<HTMLButtonElement>,
  expanded: boolean,
  onCollapse: () => void,
) {
  if (event.key !== "Escape" || !expanded) return;
  event.preventDefault();
  onCollapse();
}

interface InboxCardActionsProps {
  agent: MissionControlAgent;
  labels: MissionControlLabels;
  onResolve: (agent: MissionControlAgent, action: FleetAction) => void;
  onCollapse: () => void;
}

function InboxCardActions({ agent, labels, onResolve, onCollapse }: InboxCardActionsProps) {
  const run = (action: FleetAction) => {
    onResolve(agent, action);
    onCollapse();
  };
  const onEsc = (e: KeyboardEvent<HTMLButtonElement>) => handleEscapeCollapse(e, true, onCollapse);
  const actions: { action: FleetAction; label: string; primary: boolean }[] =
    agent.status === "waiting"
      ? [
          { action: "reject", label: labels.reject, primary: false },
          { action: "approve", label: labels.approve, primary: true },
        ]
      : [{ action: "retry", label: labels.retryAction, primary: true }];

  return (
    <div data-slot="mission-inbox-expanded" className="mt-2.5 border-t border-border/60 pt-2.5">
      <p className="m-0 text-[11px] leading-4 text-muted-foreground">{agent.task}</p>
      {agent.model ? (
        <p className="m-0 mt-1 text-[11px] text-muted-foreground/80">{agent.model}</p>
      ) : null}
      <div className="mt-2.5 flex items-center justify-end gap-1.5">
        {actions.map((item) => (
          <button
            key={item.action}
            type="button"
            className={item.primary ? MISSION_BTN_PRIMARY : MISSION_BTN_SECONDARY}
            onKeyDown={onEsc}
            onClick={() => run(item.action)}
          >
            {item.action === "approve" ? <Check aria-hidden="true" className="size-3.5" /> : null}
            {item.action === "retry" ? <RotateCw aria-hidden="true" className="size-3" /> : null}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface InboxCardSummaryProps {
  item: MissionInboxItem;
  clockNow: number;
  expanded: boolean;
  labels: MissionControlLabels;
}

function InboxCardSummary({ item, clockNow, expanded, labels }: InboxCardSummaryProps) {
  const { agent, leadId, leadName } = item;
  const { isFailed, headline, statusText } = resolveInboxMeta(agent, clockNow, labels);
  const StatusIcon = isFailed ? AlertCircle : Clock3;

  return (
    <>
      <div className="flex w-full items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <span className="truncate">{agent.name}</span>
            {leadId !== agent.id ? (
              <span className="truncate text-[11px] font-normal text-muted-foreground">
                · {leadName}
              </span>
            ) : null}
          </div>
          <p className="m-0 mt-0.5 line-clamp-2 text-xs leading-4 text-card-foreground/90">
            {headline}
          </p>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            expanded && "rotate-180",
          )}
        />
      </div>
      <div
        className={cn(
          "inline-flex items-center gap-1 text-[11px] font-medium tabular-nums",
          isFailed ? "text-destructive" : "text-warning",
        )}
      >
        <StatusIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{statusText}</span>
      </div>
    </>
  );
}

interface InboxCardProps {
  item: MissionInboxItem;
  clockNow: number;
  expanded: boolean;
  highlighted: boolean;
  dimmed: boolean;
  labels: MissionControlLabels;
  onToggle: () => void;
  onCollapse: () => void;
  onHoverAgent: (agentId: string | null) => void;
  onResolve: (agent: MissionControlAgent, action: FleetAction) => void;
}

function InboxCard(props: InboxCardProps) {
  const { item, clockNow, expanded, highlighted, dimmed, labels } = props;
  const { agent } = item;

  return (
    <article
      data-slot="mission-inbox-card"
      data-agent-id={agent.id}
      data-highlighted={highlighted ? "true" : undefined}
      className={missionInboxCardClass(highlighted, dimmed)}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={props.onToggle}
        onKeyDown={(event) => handleEscapeCollapse(event, expanded, props.onCollapse)}
        onMouseEnter={() => props.onHoverAgent(agent.id)}
        onMouseLeave={() => props.onHoverAgent(null)}
        onFocus={() => props.onHoverAgent(agent.id)}
        onBlur={() => props.onHoverAgent(null)}
        className={cn(
          "m-0 flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-md border-0 bg-transparent p-0 text-left",
          MISSION_FOCUS_RING,
        )}
      >
        <InboxCardSummary item={item} clockNow={clockNow} expanded={expanded} labels={labels} />
      </button>
      {expanded ? (
        <InboxCardActions
          agent={agent}
          labels={labels}
          onResolve={props.onResolve}
          onCollapse={props.onCollapse}
        />
      ) : null}
    </article>
  );
}

interface InboxHeaderProps {
  title: string;
  count: number;
}

function InboxHeader({ title, count }: InboxHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
      <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground">
        <Sparkles aria-hidden="true" className="size-3.5 text-warning" />
        {title}
      </span>
      <span
        data-slot="mission-inbox-count"
        className="inline-flex min-w-5 items-center justify-center rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums"
      >
        {count}
      </span>
    </div>
  );
}

export interface MissionNeedsInboxProps {
  items: readonly MissionInboxItem[];
  clockNow: number;
  surface: MissionControlSurface;
  hoveredAgentId: string | null;
  labels: MissionControlLabels;
  onHoverAgent: (agentId: string | null) => void;
  onResolve: (agent: MissionControlAgent, action: FleetAction) => void;
}

function isInboxHighlighted(item: MissionInboxItem, hoveredAgentId: string | null): boolean {
  return (
    hoveredAgentId !== null && (item.agent.id === hoveredAgentId || item.leadId === hoveredAgentId)
  );
}

interface InboxEmptyProps {
  label: string;
}

function InboxEmpty({ label }: InboxEmptyProps) {
  return (
    <div
      data-slot="mission-inbox-empty"
      className="flex flex-1 flex-col items-center justify-center gap-1.5 py-8 text-center text-xs text-muted-foreground"
    >
      <Check aria-hidden="true" className="size-4 text-success" />
      <span>{label}</span>
    </div>
  );
}

export function MissionNeedsInbox(props: MissionNeedsInboxProps) {
  const { items, clockNow, surface, hoveredAgentId, labels, onHoverAgent, onResolve } = props;
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const activeExpanded =
    expandedId && items.some((i) => i.agent.id === expandedId) ? expandedId : null;

  return (
    <aside
      aria-label={labels.inboxTitle}
      data-slot="mission-inbox"
      className={missionTrayClass(surface, "min-h-[304px]")}
    >
      <InboxHeader title={labels.inboxTitle} count={items.length} />
      <div className={missionPanelClass(surface, "min-h-[260px] gap-2 p-2.5")}>
        {items.length === 0 ? (
          <InboxEmpty label={labels.inboxEmpty} />
        ) : (
          items.map((item) => {
            const highlighted = isInboxHighlighted(item, hoveredAgentId);
            const expanded = activeExpanded === item.agent.id;
            return (
              <InboxCard
                key={item.agent.id}
                item={item}
                clockNow={clockNow}
                expanded={expanded}
                highlighted={highlighted}
                dimmed={hoveredAgentId !== null && !highlighted}
                labels={labels}
                onToggle={() => setExpandedId(expanded ? null : item.agent.id)}
                onCollapse={() => setExpandedId(null)}
                onHoverAgent={onHoverAgent}
                onResolve={onResolve}
              />
            );
          })
        )}
      </div>
    </aside>
  );
}
