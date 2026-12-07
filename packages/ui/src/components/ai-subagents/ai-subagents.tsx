"use client";

/**
 * 并行子代理监控列表：
 * 集成 ThinkingOrb 运行信标、顶栏进度条、角色徽章、可展开执行步骤轨与逐条/批量中止控制。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Square } from "lucide-react";
import { useState } from "react";
import { ThinkingOrb } from "../thinking-orb/index.js";
import { SubagentRow } from "./ai-subagents.parts.js";
import type { AiSubagentItem, AiSubagentsProps } from "./ai-subagents.types.js";
import {
  SUBAGENT_FOCUS_RING,
  SUBAGENTS_DEFAULT_ITEMS,
  aiSubagentsContainerVariants,
} from "./ai-subagents.variants.js";

function getHeaderHeadline(running: number, done: number, total: number, hasActive: boolean) {
  if (running > 0) return `正在运行 ${running} 个子代理`;
  if (hasActive) return `队列中有 ${total - done} 个子代理`;
  return `已完成 ${done} / ${total} 个子代理`;
}

function HeaderRightControls(p: {
  elapsed: string;
  open: boolean;
  hasActive: boolean;
  onToggleOpen: () => void;
  onStopAll: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{p.elapsed}</span>
      <button
        type="button"
        onClick={p.onToggleOpen}
        aria-expanded={p.open}
        aria-label={p.open ? "折叠子代理列表" : "展开子代理列表"}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
          SUBAGENT_FOCUS_RING,
        )}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-normal)",
            p.open && "rotate-180",
          )}
        />
      </button>
      {p.hasActive ? (
        <button
          type="button"
          onClick={p.onStopAll}
          className={cn(
            "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border/85 bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/8 hover:text-destructive dark:border-white/12 dark:bg-white/[0.05]",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <Square className="size-2 fill-current" aria-hidden="true" />
          全部停止
        </button>
      ) : null}
    </div>
  );
}

interface SubagentsHeaderProps {
  running: number;
  done: number;
  total: number;
  hasActive: boolean;
  elapsed: string;
  open: boolean;
  cardMode: boolean;
  onToggleOpen: () => void;
  onStopAll: () => void;
}

function SubagentsHeader(p: SubagentsHeaderProps) {
  const pct = p.total > 0 ? Math.round(((p.done + p.running * 0.35) / p.total) * 100) : 0;
  return (
    <div
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 dark:border-white/10",
        p.cardMode ? "bg-muted/25 px-4 py-3 dark:bg-white/[0.02]" : "pb-2.5",
      )}
    >
      <div className="flex items-center gap-2 text-xs">
        <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
          <ThinkingOrb
            size={18}
            variant="minimal"
            state={p.running > 0 ? "working" : "breathing"}
            speed={p.running > 0 ? 1.15 : 0.35}
            paused={p.running === 0}
          />
        </span>
        <span className="font-medium text-foreground">
          {getHeaderHeadline(p.running, p.done, p.total, p.hasActive)}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums dark:bg-white/[0.07]">
          已完成 {p.done} / {p.total}
        </span>
      </div>
      <HeaderRightControls
        elapsed={p.elapsed}
        open={p.open}
        hasActive={p.hasActive}
        onToggleOpen={p.onToggleOpen}
        onStopAll={p.onStopAll}
      />
      <span
        aria-hidden="true"
        style={{ width: `${Math.min(100, pct)}%` }}
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/35 transition-[width] duration-(--ui-duration-normal) dark:bg-white/35"
      />
    </div>
  );
}

const stopAgentById = (items: AiSubagentItem[], id: string) =>
  items.map((a) =>
    a.id === id ? { ...a, status: "stopped" as const, activity: "已手动停止" } : a,
  );

const stopAllActive = (items: AiSubagentItem[]) =>
  items.map((a) =>
    a.status === "running" || a.status === "queued"
      ? { ...a, status: "stopped" as const, activity: "已批量停止" }
      : a,
  );

const summarizeAgents = (list: AiSubagentItem[]) => ({
  running: list.filter((a) => a.status === "running").length,
  done: list.filter((a) => a.status === "completed").length,
  hasActive: list.some((a) => a.status === "running" || a.status === "queued"),
});

function SubagentsList(p: {
  list: AiSubagentItem[];
  cardMode: boolean;
  expanded: Record<string, boolean>;
  onToggleRow: (id: string) => void;
  onStopOne: (id: string) => void;
}) {
  return (
    <div className={cn("flex flex-col gap-0.5", p.cardMode ? "p-2" : "pt-1.5")}>
      {p.list.map((agent) => (
        <SubagentRow
          key={agent.id}
          agent={agent}
          expanded={Boolean(p.expanded[agent.id])}
          onToggle={() => p.onToggleRow(agent.id)}
          onStop={() => p.onStopOne(agent.id)}
        />
      ))}
    </div>
  );
}

export function AiSubagents({
  agents,
  initialAgents = SUBAGENTS_DEFAULT_ITEMS,
  elapsed = "1.4s",
  defaultOpen = true,
  variant = "card",
  onStopAgent,
  onStopAll,
  className,
}: AiSubagentsProps) {
  const [internal, setInternal] = useState<AiSubagentItem[]>(initialAgents);
  const [open, setOpen] = useState(defaultOpen);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const list = agents ?? internal;
  const cardMode = variant === "card";

  const handleStopOne = (id: string) => {
    if (!agents) setInternal((prev) => stopAgentById(prev, id));
    onStopAgent?.(id);
  };
  const handleStopAll = () => {
    if (!agents) setInternal((prev) => stopAllActive(prev));
    onStopAll?.();
  };

  return (
    <div
      data-slot="ai-subagents"
      data-variant={variant}
      className={cn(aiSubagentsContainerVariants({ variant }), className)}
    >
      <SubagentsHeader
        {...summarizeAgents(list)}
        total={list.length}
        elapsed={elapsed}
        open={open}
        cardMode={cardMode}
        onToggleOpen={() => setOpen((v) => !v)}
        onStopAll={handleStopAll}
      />
      {open ? (
        <SubagentsList
          list={list}
          cardMode={cardMode}
          expanded={expanded}
          onToggleRow={(id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))}
          onStopOne={handleStopOne}
        />
      ) : null}
    </div>
  );
}
