"use client";

/**
 * AgentHandoff 的内部子部件：代理卡、交接条目与交接腿卡片。
 */
import { cn } from "@matt-ui/utils";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  GitBranch,
  Link2,
  PackageMinus,
  PackageOpen,
  RotateCcw,
  StickyNote,
} from "lucide-react";
import type { ReactNode } from "react";
import { useId, useState } from "react";
import type {
  AgentHandoffAgent,
  AgentHandoffGroup,
  AgentHandoffItem,
  AgentHandoffItemKind,
  AgentHandoffStatus,
} from "./agent-handoff.types.js";
import {
  AGENT_HANDOFF_FOCUS_RING,
  AGENT_HANDOFF_KIND_META,
  AGENT_HANDOFF_STATUS_META,
  AGENT_HANDOFF_TONE_META,
} from "./agent-handoff.variants.js";

export const KIND_ICON: Record<AgentHandoffItemKind, ReactNode> = {
  file: <FileText className="size-3" />,
  source: <Link2 className="size-3" />,
  fact: <CheckCircle2 className="size-3" />,
  decision: <GitBranch className="size-3" />,
  note: <StickyNote className="size-3" />,
};

export const StatusPill = ({ status }: { status: AgentHandoffStatus }) => {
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
      {meta.label}
    </span>
  );
};

/** 代理卡片顶部的彩色图标方块 */
export const AgentToneBadge = ({ agent, small }: { agent: AgentHandoffAgent; small?: boolean }) => {
  const tone = AGENT_HANDOFF_TONE_META[agent.tone ?? "amber"];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold",
        small ? "size-4 rounded text-[9px]" : "size-8 text-[11px]",
        tone,
      )}
    >
      {agent.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
};

const RestoreButton = ({ onRestore }: { onRestore: () => void }) => (
  <button
    type="button"
    onClick={onRestore}
    className={cn(
      "inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      AGENT_HANDOFF_FOCUS_RING,
    )}
  >
    <RotateCcw aria-hidden="true" className="size-3" />
    恢复
  </button>
);

const HandoffItemRow = ({
  item,
  onRestore,
}: {
  item: AgentHandoffItem;
  onRestore?: (id: string) => void;
}) => {
  const kind = item.kind ?? "note";
  const meta = AGENT_HANDOFF_KIND_META[kind];
  return (
    <li className="m-0 flex items-start gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded",
          item.lost ? "bg-muted text-muted-foreground" : meta.chip,
        )}
      >
        {KIND_ICON[kind]}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "m-0 text-[11px] leading-snug",
            item.lost
              ? "text-muted-foreground line-through decoration-rose-400/60"
              : "font-medium text-foreground",
          )}
        >
          {item.label}
        </p>
        {item.detail && (
          <p className="m-0 text-[10px] leading-snug text-muted-foreground">{item.detail}</p>
        )}
      </div>
      {item.lost && onRestore && <RestoreButton onRestore={() => onRestore(item.id)} />}
    </li>
  );
};

/** 一段交接中「随交接传递」的绿色区块 */
const CarriedBlock = ({ items }: { items: AgentHandoffItem[] }) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-carried"
      className="rounded-lg border border-solid border-emerald-500/15 bg-emerald-500/[0.05] px-2 py-1.5 dark:border-emerald-400/15 dark:bg-emerald-500/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-emerald-800 dark:text-emerald-200">
        <PackageOpen aria-hidden="true" className="size-3" />
        随交接传递
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
};

/** 一段交接中「途中丢失」的红色区块 */
const LostBlock = ({
  items,
  onRestore,
}: {
  items: AgentHandoffItem[];
  onRestore?: (id: string) => void;
}) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-lost"
      className="rounded-lg border border-solid border-rose-500/15 bg-rose-500/[0.05] px-2 py-1.5 dark:border-rose-400/15 dark:bg-rose-500/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-rose-800 dark:text-rose-200">
        <PackageMinus aria-hidden="true" className="size-3" />
        途中丢失
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow key={item.id} item={item} onRestore={onRestore} />
        ))}
      </ul>
    </div>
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
    <span className="min-w-0 flex-none truncate text-[11px] font-semibold text-foreground">
      {fromAgent.name}
    </span>
    <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-sky-600 dark:text-sky-300" />
    <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold text-foreground">
      {toAgent.name}
    </span>
    <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
      {group.items.length}
    </span>
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
        !open && "-rotate-90",
      )}
    />
  </button>
);

export const HandoffCard = ({
  group,
  fromAgent,
  toAgent,
  highlighted,
  onRestore,
}: {
  group: AgentHandoffGroup;
  fromAgent: AgentHandoffAgent;
  toAgent: AgentHandoffAgent;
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
        "flex min-w-0 flex-col rounded-xl border border-solid bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none dark:shadow-[0_8px_20px_-16px_rgba(0,0,0,0.7)]",
        highlighted
          ? "border-sky-500/60 shadow-[0_0_0_3px_rgba(56,189,248,0.12)] dark:border-sky-400/60"
          : "border-border/75 dark:border-white/10",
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
  children: React.ReactNode;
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
  onRestore,
}: {
  carried: AgentHandoffItem[];
  lost: AgentHandoffItem[];
  empty: boolean;
  onRestore?: (id: string) => void;
}) => (
  <>
    <CarriedBlock items={carried} />
    <LostBlock items={lost} onRestore={onRestore} />
    {empty && <p className="m-0 text-[11px] text-muted-foreground">本次交接没有记录条目。</p>}
  </>
);
