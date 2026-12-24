import { cn } from "@matt-ui/utils";
import { Plus } from "lucide-react";
import {
  buildFlowAriaLabel,
  buildNavAriaLabel,
  sanitizeAutomationRuns,
} from "./automation-sidebar.a-model.js";
import {
  AutomationAgentMark,
  AutomationAppGlyph,
  AutomationNavGlyph,
} from "./automation-sidebar.b-icons.js";
import type {
  AutomationFlowsGroup,
  AutomationNavItem,
  AutomationSidebarLabels,
  AutomationWorkflowItem,
} from "./automation-sidebar.types.js";
import {
  automationAppTileClass,
  automationBadgeClass,
  automationFlowRowClass,
  automationIconBtnClass,
  automationNavRowClass,
  automationRunPillClass,
} from "./automation-sidebar.variants.js";

function NavItemMeta({ item }: { item: AutomationNavItem }) {
  if (item.badge !== undefined) {
    return <span className={automationBadgeClass()}>{item.badge}</span>;
  }
  if (item.meta !== undefined) {
    return (
      <span className="shrink-0 pr-1 text-xs leading-4 text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

function NavLiveDot({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 flex size-[7px]">
      {!reducedMotion ? (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-palette-blue/70" />
      ) : null}
      <span className="relative inline-flex size-[7px] rounded-full bg-palette-blue ring-2 ring-sidebar" />
    </span>
  );
}

interface PrimaryNavRowProps {
  item: AutomationNavItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelect: () => void;
}

function PrimaryNavRow(p: PrimaryNavRowProps) {
  return (
    <button
      type="button"
      aria-current={p.active ? "page" : undefined}
      aria-label={buildNavAriaLabel(p.item, p.labels)}
      title={p.item.label}
      onClick={p.onSelect}
      className={automationNavRowClass(p.active, p.collapsed)}
    >
      <span
        className={cn(
          "relative inline-flex size-4 shrink-0 items-center justify-center",
          p.active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        <AutomationNavGlyph icon={p.item.icon} />
        {p.item.live ? <NavLiveDot reducedMotion={p.reducedMotion} /> : null}
      </span>
      {!p.collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{p.item.label}</span>
          <NavItemMeta item={p.item} />
        </>
      ) : null}
    </button>
  );
}

export interface AutomationPrimaryNavProps {
  navId: string;
  items: readonly AutomationNavItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelectNav: (item: AutomationNavItem) => void;
}

export function AutomationPrimaryNav(p: AutomationPrimaryNavProps) {
  if (p.items.length === 0) return null;
  return (
    <nav aria-label={`${p.labels.primaryNavLabel} ${p.navId}`} className="flex flex-col gap-[1px]">
      {p.items.map((item) => (
        <PrimaryNavRow
          key={item.id}
          item={item}
          active={p.currentId === item.id}
          collapsed={p.collapsed}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onSelect={() => p.onSelectNav(item)}
        />
      ))}
    </nav>
  );
}

function FlowLeadingTiles({
  flow,
  busy,
  collapsed,
  reducedMotion,
}: {
  flow: AutomationWorkflowItem;
  busy: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
}) {
  if (flow.agent) {
    return (
      <span className={cn("inline-flex shrink-0 items-center", !collapsed && "w-8")}>
        <span className={cn(automationAppTileClass(0, collapsed), flow.paused && "opacity-50")}>
          <AutomationAgentMark
            pattern={flow.markPattern}
            busy={busy && !flow.paused}
            reducedMotion={reducedMotion}
          />
        </span>
      </span>
    );
  }
  const visibleApps = (flow.apps ?? []).slice(0, 2);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center",
        !collapsed && "w-8",
        flow.paused && "opacity-50",
      )}
    >
      {visibleApps.map((app, idx) => (
        <span key={app.id} className={automationAppTileClass(idx, collapsed)}>
          <AutomationAppGlyph tone={app.tone} icon={app.icon} />
        </span>
      ))}
    </span>
  );
}

function FlowRunStrip({
  flow,
  runs,
  reducedMotion,
  labels,
}: {
  flow: AutomationWorkflowItem;
  runs: ReturnType<typeof sanitizeAutomationRuns>;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
}) {
  if (flow.paused) {
    return (
      <span aria-hidden="true" className="shrink-0 pr-0.5 text-xs text-muted-foreground">
        {labels.pausedLabel}
      </span>
    );
  }
  if (runs.length === 0) return null;
  return (
    <span
      aria-hidden="true"
      data-run-strip=""
      className="flex h-5 shrink-0 items-center gap-[2px] pr-0.5"
    >
      {runs.map((status, idx) => (
        <span
          key={`${flow.id}-run-${idx}`}
          data-run-status={status}
          className={automationRunPillClass(status, reducedMotion)}
        />
      ))}
    </span>
  );
}

interface PinnedFlowRowProps {
  flow: AutomationWorkflowItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelect: () => void;
}

function PinnedFlowRow(p: PinnedFlowRowProps) {
  const runs = sanitizeAutomationRuns(p.flow.runs);
  const busy = runs.includes("running");
  return (
    <button
      type="button"
      data-kind="flow"
      data-paused={p.flow.paused ? "true" : undefined}
      aria-current={p.active ? "page" : undefined}
      aria-label={buildFlowAriaLabel(p.flow, runs, p.labels)}
      title={p.flow.label}
      onClick={p.onSelect}
      className={automationFlowRowClass(p.active, p.collapsed)}
    >
      <FlowLeadingTiles
        flow={p.flow}
        busy={busy}
        collapsed={p.collapsed}
        reducedMotion={p.reducedMotion}
      />
      {!p.collapsed ? (
        <>
          <span className={cn("min-w-0 flex-1 truncate", p.flow.paused && "opacity-50")}>
            {p.flow.label}
          </span>
          <FlowRunStrip
            flow={p.flow}
            runs={runs}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
          />
        </>
      ) : null}
    </button>
  );
}

export interface AutomationPinnedFlowsProps {
  flows?: AutomationFlowsGroup;
  items: readonly AutomationWorkflowItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelectFlow: (flow: AutomationWorkflowItem) => void;
}

export function AutomationPinnedFlows(p: AutomationPinnedFlowsProps) {
  if (p.items.length === 0) return null;
  const heading = p.flows?.label ?? p.labels.flowsGroupLabel;
  return (
    <div className="flex flex-col gap-0.5">
      {!p.collapsed ? (
        <div className="flex h-7 items-center justify-between pr-0.5 pl-2">
          <span className="text-xs leading-4 font-medium text-muted-foreground">{heading}</span>
          {p.flows?.onAdd ? (
            <button
              type="button"
              aria-label={p.labels.addFlowLabel}
              onClick={p.flows.onAdd}
              className={automationIconBtnClass("sm")}
            >
              <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-[1px]">
        {p.items.map((flow) => (
          <PinnedFlowRow
            key={flow.id}
            flow={flow}
            active={p.currentId === flow.id}
            collapsed={p.collapsed}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onSelect={() => p.onSelectFlow(flow)}
          />
        ))}
      </div>
    </div>
  );
}
