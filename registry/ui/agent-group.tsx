// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const AGP_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.85,
} as const;

export const AGP_GLYPH_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 28,
} as const;

export const AGENT_GROUP_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-agp-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-agp-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-agp-pixel {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
[data-slot="agp-task-working"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 30%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 70%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-agp-shimmer 2.1s linear infinite;
}
[data-slot="agp-spin"] {
  animation: matt-agp-spin 0.9s linear infinite;
  transform-origin: center;
}
[data-slot="agp-pixel-live"] {
  animation: matt-agp-pixel 1.5s ease-in-out infinite;
}
}`;

export const agpRootClass = (className?: string) =>
  cn(
    "relative box-border inline-flex max-w-full flex-col items-start font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const agpPillClass = (surface: AgentGroupSurface) =>
  cn(
    "relative inline-flex h-[42px] cursor-pointer appearance-none items-center rounded-[21px] pl-1.5 pr-2.5 text-left font-sans text-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border bg-card shadow-xs hover:border-border-strong hover:bg-secondary/40"
      : "border-0 bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_14px_-4px_rgba(0,0,0,0.18)]",
  );

export const agpCardClass = (surface: AgentGroupSurface) =>
  cn(
    "relative w-[340px] max-w-full cursor-pointer overflow-hidden rounded-2xl bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_14px_34px_-14px_rgba(0,0,0,0.18)]",
  );

export const agpAvatarSizeClass = (size: 30 | 24 | 20 | 16): string => {
  if (size === 30) return "size-[30px]";
  if (size === 24) return "size-6";
  if (size === 20) return "size-5";
  return "size-4";
};

export const agpAvatarClass = (size: 30 | 24 | 20 | 16, stacked: boolean, className?: string) =>
  cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)]",
    agpAvatarSizeClass(size),
    stacked && "ring-2 ring-card",
    className,
  );

export const agpTreeScrollClass = (scrollable: boolean) =>
  cn(
    "m-0 list-none p-0",
    scrollable &&
      "max-h-[265px] overflow-y-auto pr-0.5 pb-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  );

export const agpRowClass = (queued: boolean) =>
  cn("relative flex h-[30px] items-center gap-2 pl-[26px]", queued && "opacity-55");

export const agpBranchLineClass = (extendTop: boolean) =>
  cn(
    "pointer-events-none absolute left-[11.25px] w-[11px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-border",
    extendTop ? "top-[-10px] h-[26px]" : "top-0 h-[16px]",
  );

export const AGP_CLS = {
  closeBtn:
    "absolute top-2.5 right-2.5 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) after:absolute after:-inset-2 after:content-[''] hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  trunkLine: "pointer-events-none absolute top-[15px] bottom-0 left-[11.25px] w-[1.5px] bg-border",
  messageCard: "mx-3 mt-2 mb-3 rounded-[10px] bg-secondary/80 px-2.5 pt-2 pb-[9px]",
  openHeader: "relative flex items-start gap-2.5 pt-3 pr-11 pb-2.5 pl-3",
  workingBadge:
    "inline-flex shrink-0 items-center rounded-full bg-info-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-info tabular-nums",
  scrollFade:
    "pointer-events-none absolute right-3 bottom-1 left-3 h-[22px] bg-gradient-to-t from-card to-transparent",
} as const;

export const agpStateWrapClass = (surface: AgentGroupSurface) =>
  cn(
    "w-[340px] max-w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );
export type AgentGroupSurface = "clean" | "classic";

export type GroupAgentState = "queued" | "working" | "done";

export interface GroupAgent {
  id: string;
  name: string;
  task?: string;
  state?: GroupAgentState;
  logo?: ReactNode;
  color?: string;
}

export interface GroupMessage {
  from: string;
  to: string;
  text: string;
}

export interface AgentGroupData {
  title: string;
  lead: GroupAgent;
  agents: readonly GroupAgent[];
  message?: GroupMessage;
}

export interface AgentGroupSummaryParams {
  title: string;
  leadName: string;
  total: number;
  working: number;
  done: number;
  expandAction: string;
}

export interface AgentGroupLabels extends DataStateLabels {
  collapseLabel: string;
  expandAction: string;
  leadSummary: (leadName: string, count: number) => string;
  workingBadge: (count: number) => string;
  emptyAgents: (leadName: string) => string;
  stateQueued: string;
  stateWorking: string;
  stateDone: string;
  collapsedAriaSummary: (params: AgentGroupSummaryParams) => string;
  messageDirectionLabel: (from: string, to: string) => string;
}

export interface AgentGroupBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: string;
  lead?: GroupAgent;
  agents?: readonly GroupAgent[];
  message?: GroupMessage;
  max?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: AgentGroupSurface;
  labels?: Partial<AgentGroupLabels>;
}

export type AgentGroupProps<TSource = AgentGroupData> = AgentGroupBaseProps &
  DataSourceProps<AgentGroupData, TSource>;

export interface OpenPanelContext {
  idPrefix: string;
  labels: AgentGroupLabels;
  reducedMotion: boolean;
}
const AGP_DEFAULT_MAX = 4;
const AGP_MIN_MAX = 2;
const AGP_MAX_MAX = 6;
const AGP_SCROLL_THRESHOLD = 8;

const formatCollapsedSummary = (params: AgentGroupSummaryParams): string => {
  const segments = [`${params.title}：${params.leadName}统领 ${params.total} 名子智能体`];
  if (params.working > 0) segments.push(`${params.working} 名工作中`);
  if (params.done > 0) segments.push(`${params.done} 名已完成`);
  return `${segments.join("，")}。${params.expandAction}`;
};

const DEFAULT_AGENT_GROUP_LABELS: AgentGroupLabels = {
  loading: "加载中",
  empty: "暂无智能体组数据",
  error: "智能体组加载失败",
  retry: "重试",
  collapseLabel: "收起智能体组",
  expandAction: "展开智能体组",
  leadSummary: (leadName, count) => `${leadName} 统领 ${count} 名子智能体`,
  workingBadge: (count) => `${count} 名工作中`,
  emptyAgents: (leadName) => `${leadName} 暂未分派子智能体`,
  stateQueued: "排队中",
  stateWorking: "工作中",
  stateDone: "已完成",
  collapsedAriaSummary: formatCollapsedSummary,
  messageDirectionLabel: (from, to) => `${from} 发送给 ${to}`,
};

const clampVisibleMax = (max?: number): number => {
  if (typeof max !== "number" || !Number.isFinite(max)) return AGP_DEFAULT_MAX;
  const rounded = Math.trunc(max);
  return Math.min(AGP_MAX_MAX, Math.max(AGP_MIN_MAX, rounded));
};

interface CollapsedStackResult {
  visible: readonly GroupAgent[];
  overflow: number;
  visibleIds: ReadonlySet<string>;
}

const buildCollapsedStack = (
  lead: GroupAgent,
  agents: readonly GroupAgent[],
  max?: number,
): CollapsedStackResult => {
  const limit = clampVisibleMax(max);
  const all = [lead, ...agents];
  const visible = all.slice(0, limit);
  const overflow = Math.max(0, all.length - visible.length);
  const visibleIds = new Set(visible.map((item) => item.id));
  return { visible, overflow, visibleIds };
};

interface AgentStateCounts {
  queued: number;
  working: number;
  done: number;
}

const resolveAgentState = (state?: GroupAgentState): GroupAgentState => state ?? "queued";

const countAgentStates = (agents: readonly GroupAgent[]): AgentStateCounts => {
  let queued = 0;
  let working = 0;
  let done = 0;
  for (const agent of agents) {
    const current = resolveAgentState(agent.state);
    if (current === "working") working += 1;
    else if (current === "done") done += 1;
    else queued += 1;
  }
  return { queued, working, done };
};

const resolveStateLabel = (state: GroupAgentState, labels: AgentGroupLabels): string => {
  if (state === "working") return labels.stateWorking;
  if (state === "done") return labels.stateDone;
  return labels.stateQueued;
};

const resolveGroupMember = (
  ref: string,
  lead: GroupAgent,
  agents: readonly GroupAgent[],
): GroupAgent => {
  const pool = [lead, ...agents];
  const byId = pool.find((item) => item.id === ref);
  if (byId) return byId;
  const byName = pool.find((item) => item.name === ref);
  if (byName) return byName;
  return { id: ref, name: ref };
};

const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 按 id 生成左右对称的 3×3 像素点阵，确保无自定义图标时辨识度稳定 */
const buildAgentPixelGrid = (id: string): readonly boolean[] => {
  const seed = hashSeed(id || "agent");
  const cells = Array.from({ length: 9 }, () => false);

  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }

  cells[4] = true;
  const lit = cells.filter(Boolean).length;
  if (lit < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

interface GroupDirectInputs {
  title?: string;
  lead?: GroupAgent;
  agents?: readonly GroupAgent[];
  message?: AgentGroupData["message"];
}

const buildCollapsedAria = (
  data: AgentGroupData,
  counts: AgentStateCounts,
  labels: AgentGroupLabels,
): string =>
  labels.collapsedAriaSummary({
    title: data.title,
    leadName: data.lead.name,
    total: data.agents.length,
    working: counts.working,
    done: counts.done,
    expandAction: labels.expandAction,
  });

const resolveAgentGroupData = (
  direct: GroupDirectInputs,
  adapted: AgentGroupData | undefined,
): AgentGroupData | undefined => {
  const base = adapted ?? { title: "", agents: [] as readonly GroupAgent[] };
  const lead = direct.lead ?? adapted?.lead;
  if (!lead) return undefined;
  return {
    title: direct.title ?? (base.title || lead.name),
    lead,
    agents: direct.agents ?? base.agents,
    message: direct.message ?? adapted?.message,
  };
};

const attachOpenCardEvents = (
  card: HTMLDivElement,
  isCloseTarget: (target: Node | null) => boolean,
  onFold: () => void,
): (() => void) => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onFold();
  };
  const onClick = (event: MouseEvent) => {
    if (isCloseTarget(event.target as Node | null)) return;
    if (window.getSelection?.()?.toString()) return;
    onFold();
  };
  card.addEventListener("keydown", onKeyDown);
  card.addEventListener("click", onClick);
  return () => {
    card.removeEventListener("keydown", onKeyDown);
    card.removeEventListener("click", onClick);
  };
};

const omitAgentGroupProps = (
  props: AgentGroupProps<unknown>,
): Omit<ComponentProps<"div">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    lead: _ld,
    agents: _ag,
    message: _m,
    max: _mx,
    open: _op,
    defaultOpen: _do,
    onOpenChange: _ooc,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
const PIXEL_OFFSETS = [1, 4.2, 7.4] as const;

interface PixelMatrixProps {
  id: string;
  color: string;
  live: boolean;
  size: 30 | 24 | 20 | 16;
}

function PixelMatrix({ id, color, live, size }: PixelMatrixProps) {
  const cells = useMemo(() => buildAgentPixelGrid(id), [id]);
  const svgSize = Math.round(size * 0.62);

  return (
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 11 11"
      aria-hidden="true"
      className="block shrink-0"
    >
      {cells.map((active, idx) => {
        if (!active) return null;
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        return (
          <rect
            key={idx}
            x={PIXEL_OFFSETS[col]}
            y={PIXEL_OFFSETS[row]}
            width={2.6}
            height={2.6}
            rx={0.55}
            fill={color}
            data-slot={live ? "agp-pixel-live" : undefined}
            style={live ? { animationDelay: `${(row + col) * 160}ms` } : undefined}
          />
        );
      })}
    </svg>
  );
}

interface GroupAgentFaceProps {
  agent: GroupAgent;
  size: 30 | 24 | 20 | 16;
  layoutId?: string;
  stacked?: boolean;
  live?: boolean;
  reducedMotion?: boolean;
  className?: string;
  zIndex?: number;
}

function GroupAgentFace({
  agent,
  size,
  layoutId,
  stacked = false,
  live = false,
  reducedMotion = false,
  className,
  zIndex,
}: GroupAgentFaceProps) {
  const fillColor = agent.color ?? "var(--ui-palette-blue)";
  const sharedLayoutId = reducedMotion ? undefined : layoutId;

  return (
    <motion.span
      layoutId={sharedLayoutId}
      transition={reducedMotion ? { duration: 0 } : AGP_SPRING}
      data-slot="agp-avatar"
      aria-hidden="true"
      style={zIndex !== undefined ? { zIndex } : undefined}
      className={agpAvatarClass(size, stacked, className)}
    >
      {agent.logo ? (
        <span className="inline-flex size-full items-center justify-center [&_svg]:size-[62%]">
          {agent.logo}
        </span>
      ) : (
        <PixelMatrix id={agent.id} color={fillColor} live={live} size={size} />
      )}
    </motion.span>
  );
}

interface GroupStateGlyphProps {
  state: GroupAgentState;
  label: string;
  reducedMotion?: boolean;
}

function WorkingGlyphSvg() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="block">
      <circle
        cx={8}
        cy={8}
        r={5.5}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.5}
      />
      <circle
        cx={8}
        cy={8}
        r={5.5}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeDasharray="9.7 25"
        data-slot="agp-spin"
      />
    </svg>
  );
}

function DoneGlyphSvg() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="block">
      <circle cx={8} cy={8} r={6.5} fill="var(--ui-secondary)" />
      <path
        d="M5.2 8.2 7.1 10.1 10.9 6.1"
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function QueuedGlyphSvg() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="block">
      <circle
        cx={8}
        cy={8}
        r={5.5}
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeWidth={1.35}
        strokeDasharray="2 2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface StateGlyphSvgProps {
  state: GroupAgentState;
}

function StateGlyphSvg({ state }: StateGlyphSvgProps) {
  if (state === "working") return <WorkingGlyphSvg />;
  if (state === "done") return <DoneGlyphSvg />;
  return <QueuedGlyphSvg />;
}

function GroupStateGlyph({ state, label, reducedMotion = false }: GroupStateGlyphProps) {
  return (
    <motion.span
      key={state}
      data-slot="agp-state-glyph"
      data-state={state}
      title={label}
      initial={reducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : AGP_GLYPH_SPRING}
      className="inline-flex size-4 shrink-0 items-center justify-center"
    >
      <StateGlyphSvg state={state} />
      <span className="sr-only">{label}</span>
    </motion.span>
  );
}
const MSG_EASE = [0.22, 1, 0.36, 1] as const;

function useOpenCardBindings(
  cardRef: RefObject<HTMLDivElement | null>,
  closeBtnRef: RefObject<HTMLButtonElement | null>,
  onFold: () => void,
) {
  useEffect(() => {
    closeBtnRef.current?.focus();
  }, [closeBtnRef]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    return attachOpenCardEvents(
      card,
      (target) => Boolean(target && closeBtnRef.current?.contains(target)),
      onFold,
    );
  }, [cardRef, closeBtnRef, onFold]);
}

interface OpenCardHeaderProps {
  data: AgentGroupData;
  workingCount: number;
  ctx: OpenPanelContext;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onFold: () => void;
}

function OpenCardHeader({ data, workingCount, ctx, closeBtnRef, onFold }: OpenCardHeaderProps) {
  const { lead } = data;
  return (
    <div data-slot="agp-open-header" className={AGP_CLS.openHeader}>
      <GroupAgentFace
        agent={lead}
        size={24}
        layoutId={`${ctx.idPrefix}-avatar-${lead.id}`}
        live={resolveAgentState(lead.state) === "working"}
        reducedMotion={ctx.reducedMotion}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-5 font-medium text-foreground">
          {data.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] leading-4 text-muted-foreground">
          <span className="truncate">{ctx.labels.leadSummary(lead.name, data.agents.length)}</span>
          {workingCount > 0 ? (
            <span className={AGP_CLS.workingBadge}>{ctx.labels.workingBadge(workingCount)}</span>
          ) : null}
        </div>
      </div>
      <button
        ref={closeBtnRef}
        type="button"
        aria-label={ctx.labels.collapseLabel}
        onClick={onFold}
        className={AGP_CLS.closeBtn}
      >
        <X size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

interface AgentTreeRowProps {
  agent: GroupAgent;
  isFirst: boolean;
  isLast: boolean;
  scrollable: boolean;
  sharedLayoutId?: string;
  ctx: OpenPanelContext;
}

function AgentTreeRow({
  agent,
  isFirst,
  isLast,
  scrollable,
  sharedLayoutId,
  ctx,
}: AgentTreeRowProps) {
  const state = resolveAgentState(agent.state);
  const label = resolveStateLabel(state, ctx.labels);
  return (
    <li data-slot="agp-agent-row" data-state={state} className={agpRowClass(state === "queued")}>
      <span aria-hidden="true" className={agpBranchLineClass(isFirst && !scrollable)} />
      {!isLast ? <span aria-hidden="true" className={AGP_CLS.trunkLine} /> : null}
      <GroupAgentFace
        agent={agent}
        size={20}
        layoutId={sharedLayoutId}
        live={state === "working"}
        reducedMotion={ctx.reducedMotion}
      />
      <span className="shrink-0 text-xs leading-4 font-medium text-foreground">{agent.name}</span>
      <span
        data-slot={state === "working" ? "agp-task-working" : "agp-task"}
        title={agent.task}
        className="min-w-0 flex-1 truncate text-xs leading-4 text-muted-foreground"
      >
        {agent.task ?? ""}
      </span>
      <GroupStateGlyph state={state} label={label} reducedMotion={ctx.reducedMotion} />
    </li>
  );
}

interface AgentTreeListProps {
  data: AgentGroupData;
  visibleIds: ReadonlySet<string>;
  ctx: OpenPanelContext;
}

function AgentTreeList({ data, visibleIds, ctx }: AgentTreeListProps) {
  if (data.agents.length === 0) {
    return (
      <p className="m-0 px-3 pt-1.5 pb-4 text-xs leading-4 text-muted-foreground">
        {ctx.labels.emptyAgents(data.lead.name)}
      </p>
    );
  }
  const scrollable = data.agents.length > AGP_SCROLL_THRESHOLD;
  return (
    <div className="relative px-3 pb-1">
      <ul
        data-slot="agp-agent-list"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 超过 8 项时允许键盘聚焦滚动子智能体列表
        tabIndex={scrollable ? 0 : undefined}
        aria-label={ctx.labels.leadSummary(data.lead.name, data.agents.length)}
        className={agpTreeScrollClass(scrollable)}
      >
        {data.agents.map((agent, idx) => (
          <AgentTreeRow
            key={agent.id}
            agent={agent}
            isFirst={idx === 0}
            isLast={idx === data.agents.length - 1}
            scrollable={scrollable}
            sharedLayoutId={
              visibleIds.has(agent.id) ? `${ctx.idPrefix}-avatar-${agent.id}` : undefined
            }
            ctx={ctx}
          />
        ))}
      </ul>
      {scrollable ? <span aria-hidden="true" className={AGP_CLS.scrollFade} /> : null}
    </div>
  );
}

interface MessageActorProps {
  agent: GroupAgent;
  reducedMotion: boolean;
}

function MessageActor({ agent, reducedMotion }: MessageActorProps) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1 font-medium">
      <GroupAgentFace agent={agent} size={16} reducedMotion={reducedMotion} />
      <span className="truncate">{agent.name}</span>
    </span>
  );
}

interface LatestMessageCardProps {
  message: GroupMessage;
  data: AgentGroupData;
  ctx: OpenPanelContext;
}

function LatestMessageCard({ message, data, ctx }: LatestMessageCardProps) {
  const sender = resolveGroupMember(message.from, data.lead, data.agents);
  const receiver = resolveGroupMember(message.to, data.lead, data.agents);
  return (
    <div data-slot="agp-message-card" className={AGP_CLS.messageCard}>
      <motion.div
        key={`${message.from}-${message.to}-${message.text}`}
        initial={ctx.reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: ctx.reducedMotion ? 0 : 0.24, ease: MSG_EASE }}
      >
        <div
          aria-label={ctx.labels.messageDirectionLabel(sender.name, receiver.name)}
          className="flex min-w-0 items-center gap-1.5 text-[11px] leading-4 text-foreground"
        >
          <MessageActor agent={sender} reducedMotion={ctx.reducedMotion} />
          <ArrowRight
            size={11}
            strokeWidth={1.8}
            aria-hidden="true"
            className="shrink-0 text-muted-foreground"
          />
          <MessageActor agent={receiver} reducedMotion={ctx.reducedMotion} />
        </div>
        <p
          title={message.text}
          className="m-0 mt-1 truncate text-xs leading-4 text-muted-foreground"
        >
          {message.text}
        </p>
      </motion.div>
    </div>
  );
}

interface AgentGroupOpenPanelProps {
  data: AgentGroupData;
  workingCount: number;
  visibleIds: ReadonlySet<string>;
  surface: AgentGroupSurface;
  ctx: OpenPanelContext;
  onFold: () => void;
}

function AgentGroupOpenPanel({
  data,
  workingCount,
  visibleIds,
  surface,
  ctx,
  onFold,
}: AgentGroupOpenPanelProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  useOpenCardBindings(cardRef, closeBtnRef, onFold);
  return (
    <motion.div
      ref={cardRef}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 展开态智能体编组浮层使用 group 承载无障碍名称
      role="group"
      aria-label={data.title}
      data-slot="agp-open-card"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : AGP_SPRING}
      className={agpCardClass(surface)}
    >
      <OpenCardHeader
        data={data}
        workingCount={workingCount}
        ctx={ctx}
        closeBtnRef={closeBtnRef}
        onFold={onFold}
      />
      <AgentTreeList data={data} visibleIds={visibleIds} ctx={ctx} />
      {data.message ? <LatestMessageCard message={data.message} data={data} ctx={ctx} /> : null}
    </motion.div>
  );
}
interface PillAvatarStackProps {
  visible: readonly GroupAgent[];
  idPrefix: string;
  reducedMotion: boolean;
}

function PillAvatarStack({ visible, idPrefix, reducedMotion }: PillAvatarStackProps) {
  return (
    <span className="flex items-center -space-x-2">
      {visible.map((agent, idx) => (
        <GroupAgentFace
          key={agent.id}
          agent={agent}
          size={30}
          stacked
          layoutId={`${idPrefix}-avatar-${agent.id}`}
          live={resolveAgentState(agent.state) === "working"}
          reducedMotion={reducedMotion}
          zIndex={visible.length - idx}
        />
      ))}
    </span>
  );
}

interface CollapsedPillProps {
  visible: readonly GroupAgent[];
  overflow: number;
  ariaLabel: string;
  surface: AgentGroupSurface;
  ctx: OpenPanelContext;
  pillBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

function CollapsedPill({
  visible,
  overflow,
  ariaLabel,
  surface,
  ctx,
  pillBtnRef,
  onExpand,
}: CollapsedPillProps) {
  return (
    <motion.button
      ref={pillBtnRef}
      type="button"
      aria-expanded={false}
      aria-label={ariaLabel}
      data-slot="agp-pill"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : AGP_SPRING}
      onClick={onExpand}
      className={agpPillClass(surface)}
    >
      <PillAvatarStack
        visible={visible}
        idPrefix={ctx.idPrefix}
        reducedMotion={ctx.reducedMotion}
      />
      {overflow > 0 ? (
        <span
          data-slot="agp-overflow"
          className="ml-1.5 text-xs leading-4 font-medium text-muted-foreground tabular-nums"
        >
          +{overflow}
        </span>
      ) : null}
      <ChevronDown
        size={14}
        strokeWidth={1.8}
        aria-hidden="true"
        className="ml-1 shrink-0 text-muted-foreground"
      />
    </motion.button>
  );
}

function useGroupOpenState(
  controlledOpen: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return { isOpen, setOpen };
}

function useAgentGroupModel<TSource>(props: AgentGroupProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<AgentGroupData, TSource>(props);
  const resolved = useMemo(
    () =>
      resolveAgentGroupData(
        { title: props.title, lead: props.lead, agents: props.agents, message: props.message },
        adapted,
      ),
    [props.title, props.lead, props.agents, props.message, adapted],
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentGroupLabels>(
    () => ({ ...DEFAULT_AGENT_GROUP_LABELS, ...props.labels }),
    [props.labels],
  );
  const openState = useGroupOpenState(props.open, props.defaultOpen, props.onOpenChange);
  const pillBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(openState.isOpen);

  useEffect(() => {
    if (wasOpenRef.current && !openState.isOpen) pillBtnRef.current?.focus();
    wasOpenRef.current = openState.isOpen;
  }, [openState.isOpen]);

  const ctx = useMemo<OpenPanelContext>(
    () => ({ idPrefix, labels, reducedMotion }),
    [idPrefix, labels, reducedMotion],
  );
  return { resolved, status, labels, ctx, pillBtnRef, ...openState };
}

interface AgentGroupViewProps {
  resolved: AgentGroupData;
  max?: number;
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  surface: AgentGroupSurface;
  ctx: OpenPanelContext;
  pillBtnRef: RefObject<HTMLButtonElement | null>;
}

function AgentGroupView({
  resolved,
  max,
  isOpen,
  setOpen,
  surface,
  ctx,
  pillBtnRef,
}: AgentGroupViewProps) {
  const stack = useMemo(
    () => buildCollapsedStack(resolved.lead, resolved.agents, max),
    [resolved.lead, resolved.agents, max],
  );
  const counts = useMemo(() => countAgentStates(resolved.agents), [resolved.agents]);
  const collapsedAria = buildCollapsedAria(resolved, counts, ctx.labels);
  const handleExpand = useCallback(() => setOpen(true), [setOpen]);
  const handleFold = useCallback(() => setOpen(false), [setOpen]);

  return (
    <LayoutGroup id={ctx.idPrefix}>
      {isOpen ? (
        <AgentGroupOpenPanel
          data={resolved}
          workingCount={counts.working}
          visibleIds={stack.visibleIds}
          surface={surface}
          ctx={ctx}
          onFold={handleFold}
        />
      ) : (
        <CollapsedPill
          visible={stack.visible}
          overflow={stack.overflow}
          ariaLabel={collapsedAria}
          surface={surface}
          ctx={ctx}
          pillBtnRef={pillBtnRef}
          onExpand={handleExpand}
        />
      )}
    </LayoutGroup>
  );
}

export function AgentGroup<TSource = AgentGroupData>(props: AgentGroupProps<TSource>) {
  const surface = props.surface ?? "clean";
  const model = useAgentGroupModel(props);

  return (
    <div
      data-slot="agent-group"
      data-surface={surface}
      data-status={model.status}
      data-open={model.isOpen ? "true" : "false"}
      aria-busy={model.status === "loading" || undefined}
      className={agpRootClass(props.className)}
      {...omitAgentGroupProps(props as AgentGroupProps<unknown>)}
    >
      <style>{AGENT_GROUP_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={agpStateWrapClass(surface)}
      >
        {model.resolved ? (
          <AgentGroupView
            resolved={model.resolved}
            max={props.max}
            isOpen={model.isOpen}
            setOpen={model.setOpen}
            surface={surface}
            ctx={model.ctx}
            pillBtnRef={model.pillBtnRef}
          />
        ) : null}
      </DataState>
    </div>
  );
}
