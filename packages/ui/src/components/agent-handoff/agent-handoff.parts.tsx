"use client";

/**
 * AgentHandoff 的内部子部件：代理卡、交接条目与交接腿卡片。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { CarriedBlock, KIND_ICON, LostBlock } from "./agent-handoff.items.js";
import type {
  AgentHandoffAgent,
  AgentHandoffGroup,
  AgentHandoffItem,
  AgentHandoffLabels,
  AgentHandoffStatus,
} from "./agent-handoff.types.js";
import {
  AGENT_HANDOFF_FOCUS_RING,
  AGENT_HANDOFF_STATUS_META,
  AGENT_HANDOFF_TONE_META,
} from "./agent-handoff.variants.js";

export { KIND_ICON };

export const StatusPill = ({ status, label }: { status: AgentHandoffStatus; label: string }) => {
  const meta = AGENT_HANDOFF_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
        meta.chip,
      )}
    >
      {status === "working" && (
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      )}
      {label}
    </span>
  );
};

/** 代理卡片顶部的图标方块：自定义图标用中性底块，缺省首字母沿用语义色调 */
export const AgentToneBadge = ({ agent, small }: { agent: AgentHandoffAgent; small?: boolean }) => {
  const tone = AGENT_HANDOFF_TONE_META[agent.tone ?? "amber"];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold",
        small ? "size-4 rounded text-[9px]" : "size-8 text-[11px]",
        agent.icon
          ? "border border-solid border-border/60 bg-card text-foreground dark:border-white/10"
          : tone,
      )}
    >
      {agent.icon ?? agent.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
};

const LegHeaderButton = ({
  group,
  fromAgent,
  toAgent,
  open,
  panelId,
  onToggle,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  open: boolean;
  panelId: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    aria-controls={panelId}
    onClick={onToggle}
    className={cn(
      "flex w-full cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left",
      AGENT_HANDOFF_FOCUS_RING,
    )}
  >
    <AgentToneBadge agent={fromAgent} small />
    <span className="min-w-0 truncate text-[11px] font-semibold text-foreground">
      {fromAgent.name}
    </span>
    <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-info" />
    <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold text-foreground">
      {toAgent.name}
    </span>
    <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
      {group.items.length}
    </span>
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal) motion-reduce:transition-none",
        !open && "-rotate-90",
      )}
    />
  </button>
);

export const HandoffCard = ({
  group,
  fromAgent,
  toAgent,
  labels,
  highlighted,
  onRestore,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
  labels: AgentHandoffLabels;
  highlighted?: boolean;
  onRestore?: (id: string) => void;
}) => {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  const carried = group.items.filter((item) => !item.lost);
  const lost = group.items.filter((item) => item.lost);
  return (
    <article
      data-slot="agent-handoff-leg"
      data-leg={group.id}
      data-highlighted={highlighted || undefined}
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-solid bg-card shadow-sm transition-[border-color,box-shadow] duration-(--ui-duration-fast) motion-reduce:transition-none",
        highlighted ? "border-info/50 ring-2 ring-info/10" : "border-border",
      )}
    >
      <LegHeaderButton
        group={group}
        fromAgent={fromAgent}
        toAgent={toAgent}
        open={open}
        panelId={panelId}
        onToggle={() => setOpen((prev) => !prev)}
      />
      <LegPanel panelId={panelId} open={open}>
        <LegPanelItems
          carried={carried}
          lost={lost}
          empty={group.items.length === 0}
          labels={labels}
          onRestore={onRestore}
        />
      </LegPanel>
    </article>
  );
};

/** 交接腿展开面板容器：折叠态 hidden 保留在 DOM，边框与内边距集中在这里 */
const LegPanel = ({
  panelId,
  open,
  children,
}: {
  panelId: string;
  open: boolean;
  children: ReactNode;
}) => (
  <div
    id={panelId}
    hidden={!open}
    className="flex flex-col gap-1.5 border-t border-solid border-border/55 px-3 py-2 dark:border-white/8"
  >
    {children}
  </div>
);

const LegPanelItems = ({
  carried,
  lost,
  empty,
  labels,
  onRestore,
}: {
  carried: AgentHandoffItem[];
  lost: AgentHandoffItem[];
  empty: boolean;
  labels: AgentHandoffLabels;
  onRestore?: (id: string) => void;
}) => (
  <>
    <CarriedBlock items={carried} label={labels.carried} />
    <LostBlock items={lost} labels={labels} onRestore={onRestore} />
    {empty && <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyLeg}</p>}
  </>
);
