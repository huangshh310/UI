"use client";

/**
 * AiSubagents 顶栏：运行态微球、汇总标题、进度徽章与折叠/全部停止控制。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Square } from "lucide-react";
import type { ReactNode } from "react";
import type { DataStatus } from "../data-state/index.js";
import { ThinkingOrb } from "../thinking-orb/index.js";
import type { AiSubagentsLabels } from "./ai-subagents.types.js";
import { SUBAGENT_FOCUS_RING } from "./ai-subagents.variants.js";

function resolveHeadline(
  title: ReactNode | undefined,
  status: DataStatus,
  summary: { running: number; done: number; total: number; hasActive: boolean },
  labels: AiSubagentsLabels,
  formatValue: (value: number) => string,
): ReactNode {
  if (title !== undefined) return title;
  if (status !== "success") return labels.title;
  if (summary.running > 0) {
    return labels.runningHeadline(formatValue(summary.running), formatValue(summary.total));
  }
  if (summary.hasActive) {
    return labels.queuedHeadline(
      formatValue(summary.total - summary.done),
      formatValue(summary.total),
    );
  }
  return labels.completedHeadline(formatValue(summary.done), formatValue(summary.total));
}

function ToggleListButton({
  open,
  labels,
  onToggle,
}: {
  open: boolean;
  labels: AiSubagentsLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? labels.collapseList : labels.expandList}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        SUBAGENT_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-normal)",
          open && "rotate-180",
        )}
      />
    </button>
  );
}

function StopAllButton({ label, onStopAll }: { label: string; onStopAll: () => void }) {
  return (
    <button
      type="button"
      onClick={onStopAll}
      className={cn(
        "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border/85 bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/8 hover:text-destructive dark:border-white/12 dark:bg-white/[0.05]",
        SUBAGENT_FOCUS_RING,
      )}
    >
      <Square className="size-2 fill-current" aria-hidden="true" />
      {label}
    </button>
  );
}

function HeaderRightControls(p: {
  elapsed?: string;
  open: boolean;
  canToggle: boolean;
  showStopAll: boolean;
  labels: AiSubagentsLabels;
  onToggleOpen: () => void;
  onStopAll?: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      {p.elapsed ? (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {p.elapsed}
        </span>
      ) : null}
      {p.canToggle ? (
        <ToggleListButton open={p.open} labels={p.labels} onToggle={p.onToggleOpen} />
      ) : null}
      {p.showStopAll && p.onStopAll ? (
        <StopAllButton label={p.labels.stopAll} onStopAll={p.onStopAll} />
      ) : null}
    </div>
  );
}

export interface SubagentsHeaderProps {
  title?: ReactNode;
  status: DataStatus;
  running: number;
  done: number;
  total: number;
  hasActive: boolean;
  elapsed?: string;
  open: boolean;
  cardMode: boolean;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggleOpen: () => void;
  onStopAll?: () => void;
}

function HeaderLeftStatus({
  working,
  headline,
  badgeText,
}: {
  working: boolean;
  headline: ReactNode;
  badgeText: string | null;
}) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
        <ThinkingOrb
          size={18}
          variant="minimal"
          state={working ? "working" : "breathing"}
          speed={working ? 1.15 : 0.35}
          paused={!working}
        />
      </span>
      <span className="font-medium text-foreground">{headline}</span>
      {badgeText ? (
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums dark:bg-white/[0.07]">
          {badgeText}
        </span>
      ) : null}
    </div>
  );
}

function computeProgressPct(isSuccess: boolean, done: number, running: number, total: number) {
  if (!isSuccess || total <= 0) return 0;
  return Math.min(100, Math.round(((done + running * 0.35) / total) * 100));
}

export function SubagentsHeader(p: SubagentsHeaderProps) {
  const isSuccess = p.status === "success";
  const pct = computeProgressPct(isSuccess, p.done, p.running, p.total);
  const working = p.status === "loading" || (isSuccess && p.running > 0);
  const headline = resolveHeadline(
    p.title,
    p.status,
    { running: p.running, done: p.done, total: p.total, hasActive: p.hasActive },
    p.labels,
    p.formatValue,
  );
  const badgeText = isSuccess
    ? p.labels.completedBadge(p.formatValue(p.done), p.formatValue(p.total))
    : null;
  return (
    <div
      data-slot="ai-subagents-header"
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 dark:border-white/10",
        p.cardMode ? "bg-muted/25 px-4 py-3 dark:bg-white/[0.02]" : "pb-2.5",
      )}
    >
      <HeaderLeftStatus working={working} headline={headline} badgeText={badgeText} />
      <HeaderRightControls
        elapsed={isSuccess ? p.elapsed : undefined}
        open={p.open}
        canToggle={isSuccess}
        showStopAll={isSuccess && p.hasActive}
        labels={p.labels}
        onToggleOpen={p.onToggleOpen}
        onStopAll={p.onStopAll}
      />
      <span
        aria-hidden="true"
        style={{ width: `${pct}%` }}
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/35 transition-[width] duration-(--ui-duration-normal) dark:bg-white/35"
      />
    </div>
  );
}
