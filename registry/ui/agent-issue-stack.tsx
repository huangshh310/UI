// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  CircleDot,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Users,
} from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const issueContainer =
  "@container/issue mx-auto w-full max-w-[360px] min-w-0 font-sans text-xs leading-4 text-muted-foreground [&_*]:box-border";

export const issueSurface =
  "absolute overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border";

export const issueArrow =
  "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card p-0 text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-accent motion-reduce:transition-none";

export const issueLevelBars = {
  urgent: 3,
  high: 3,
  medium: 2,
  low: 1,
};
export type AgentIssuePriority = "urgent" | "high" | "medium" | "low";

export type AgentIssueRefKind = "pr" | "merged" | "branch";

export type AgentIssueStackVariant = "stack" | "cycle";

export interface AgentIssueRef {
  kind: AgentIssueRefKind;
  label: string;
}

export interface AgentIssueDiff {
  add: number;
  del: number;
}

export interface AgentIssueOwner {
  id: string;
  name: string;
  color?: string;
  working?: boolean;
}

export interface AgentIssue {
  id: string;
  title: string;
  text?: string;
  icon?: ReactNode;
  color?: string;
  time?: string;
  ref?: AgentIssueRef;
  priority?: AgentIssuePriority;
  users?: number;
  diff?: AgentIssueDiff;
  owner?: AgentIssueOwner;
}

export type AgentIssueStackItem = AgentIssue;

export type AgentIssueStackData = readonly AgentIssue[];

export interface AgentIssueStackLabels extends DataStateLabels {
  regionLabel: string;
  carouselRoleDescription: string;
  slideRoleDescription: string;
  slideLabel: (position: number, total: number, title: string) => string;
  previousIssue: string;
  nextIssue: string;
  priorityLabel: string;
  priorityTitle: (level: string) => string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  impactUsersTitle: (count: string) => string;
  impactUsersPrefix: string;
  diffTitle: (add: string, del: string) => string;
  diffPrefix: string;
  ownerWorking: (name: string) => string;
}

export interface AgentIssueStackBaseProps
  extends Omit<ComponentProps<"section">, "children" | "onChange" | "title">, DataStatusProps {
  title?: ReactNode;
  variant?: AgentIssueStackVariant;
  autoPlay?: boolean;
  interval?: number;
  label?: string;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onChange?: (issue: AgentIssue, index: number) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentIssueStackLabels>;
}

export type AgentIssueStackProps<TSource = AgentIssueStackData> = AgentIssueStackBaseProps &
  DataSourceProps<AgentIssueStackData, TSource>;
const issueRefs = { pr: GitPullRequest, merged: GitMerge, branch: GitBranch };

interface IssueViewConfig {
  labels: AgentIssueStackLabels;
  formatValue: (value: number) => string;
}

function IssueTile({ issue }: { issue: AgentIssue }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-palette-blue [&_svg]:size-3.5"
      style={{
        color: issue.color,
        backgroundColor: "color-mix(in srgb,currentColor 12%,transparent)",
      }}
    >
      {issue.icon ?? <CircleDot />}
    </span>
  );
}

function IssueReference({ item }: { item: NonNullable<AgentIssue["ref"]> }) {
  const Icon = issueRefs[item.kind];
  return (
    <span data-issue-ref="" title={item.label} className="inline-flex min-w-0 items-center gap-1">
      <Icon aria-hidden size={12} className="shrink-0" />
      <span className="truncate">{item.label}</span>
    </span>
  );
}

function IssuePriority({
  priority,
  labels,
}: {
  priority: NonNullable<AgentIssue["priority"]>;
  labels: AgentIssueStackLabels;
}) {
  const text = issuePriorityLabel(priority, labels);
  const bars = issueLevelBars[priority];
  return (
    <span className="inline-flex items-center gap-1.5" title={labels.priorityTitle(text)}>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="currentColor"
        className={priority === "urgent" ? "text-destructive" : undefined}
      >
        {[4, 8, 12].map((h, i) => (
          <rect
            key={h}
            x={i * 4.5 + 1}
            y={13 - h}
            width={3.4}
            height={h}
            rx={1}
            opacity={i < bars ? 1 : 0.2}
          />
        ))}
      </svg>
      <span className="sr-only">{labels.priorityLabel}</span>
      {text}
    </span>
  );
}

function IssueImpact({ issue, view }: { issue: AgentIssue; view: IssueViewConfig }) {
  if (issue.users !== undefined) {
    const formatted = view.formatValue(issue.users);
    return (
      <span
        className="inline-flex items-center gap-1"
        title={view.labels.impactUsersTitle(formatted)}
      >
        <Users size={13} aria-hidden />
        <span className="sr-only">{view.labels.impactUsersPrefix}</span>
        {formatted}
      </span>
    );
  }
  if (!issue.diff) return null;
  const addText = view.formatValue(issue.diff.add);
  const delText = view.formatValue(issue.diff.del);
  return (
    <span className="tabular-nums" title={view.labels.diffTitle(addText, delText)}>
      <span className="sr-only">{view.labels.diffPrefix}</span>+{addText} −{delText}
    </span>
  );
}

function IssueOwner({
  owner,
  labels,
}: {
  owner: NonNullable<AgentIssue["owner"]>;
  labels: AgentIssueStackLabels;
}) {
  let seed = 5381;
  for (let i = 0; i < owner.id.length; i++) seed = (seed * 33) ^ owner.id.charCodeAt(i);
  const label = owner.working ? labels.ownerWorking(owner.name) : owner.name;
  return (
    <span title={label} className="ml-auto flex min-w-0 items-center gap-1.5">
      <span className="truncate">{label}</span>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 15 15"
        className="shrink-0 fill-current text-palette-blue"
        style={{ color: owner.color }}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={(i % 3) * 5 + 1}
            y={Math.floor(i / 3) * 5 + 1}
            width="3.5"
            height="3.5"
            rx="0.5"
            opacity={(seed >> i) & 1 ? 1 : 0.25}
            className={cn(
              owner.working &&
                i === Math.abs(seed % 9) &&
                "animate-pulse motion-reduce:animate-none",
            )}
          />
        ))}
      </svg>
    </span>
  );
}

function IssueStrip({ issue }: { issue: AgentIssue }) {
  return (
    <div data-issue-strip="" className="flex h-11 w-full items-center gap-2 px-2.5">
      <IssueTile issue={issue} />
      <span className="min-w-0 flex-1 truncate font-medium text-card-foreground">
        {issue.title}
      </span>
      {issue.ref && (
        <span className="hidden max-w-[32%] min-w-0 @min-[320px]/issue:inline-flex">
          <IssueReference item={issue.ref} />
        </span>
      )}
    </div>
  );
}

function IssueCard({ issue, view }: { issue: AgentIssue; view: IssueViewConfig }) {
  return (
    <div data-slot="agent-issue-stack-card" className="flex h-[164px] w-full flex-col px-4 py-3.5">
      <div className="flex items-center gap-2">
        <IssueTile issue={issue} />
        {issue.ref && <IssueReference item={issue.ref} />}
        {issue.time && <span className="ml-auto max-w-[45%] shrink-0 truncate">{issue.time}</span>}
      </div>
      <div
        className="mt-2.5 truncate text-sm leading-5 font-medium text-card-foreground"
        title={issue.title}
      >
        {issue.title}
      </div>
      <div className="mt-1 line-clamp-2 text-[13px] leading-5 wrap-anywhere" title={issue.text}>
        {issue.text}
      </div>
      <div className="mt-auto flex items-center gap-2.5 whitespace-nowrap">
        <IssuePriority priority={issue.priority ?? "medium"} labels={view.labels} />
        <IssueImpact issue={issue} view={view} />
        {issue.owner && <IssueOwner owner={issue.owner} labels={view.labels} />}
      </div>
    </div>
  );
}
interface IssueLayersProps {
  issues: readonly AgentIssue[];
  index: number;
  cycle: boolean;
  reduced: boolean;
  view: IssueViewConfig;
}

interface IssueSlideProps {
  issue: AgentIssue;
  label: string;
  offset: number;
  reduced: boolean;
  view: IssueViewConfig;
}

function StackLayer({ issue, label, offset, reduced, view }: IssueSlideProps) {
  const active = offset === 0;
  const present = useIsPresent();
  const visible = active && present;
  const resting = {
    y: -10 * offset,
    scale: 1 - offset * 0.05,
    opacity: [1, 0.85, 0.6, 0.35][offset],
  };
  const out = { y: 28, scale: 0.96, opacity: 0 };
  return (
    <motion.article
      aria-roledescription={view.labels.slideRoleDescription}
      aria-label={label}
      aria-hidden={!visible}
      className={cn(
        issueSurface,
        "inset-x-0 bottom-0 h-[164px] origin-top",
        active ? "shadow-md" : "pointer-events-none",
      )}
      initial={active ? out : { ...resting, opacity: 0 }}
      animate={resting}
      exit={active ? out : { opacity: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.42, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.26 } }
      }
    >
      <motion.div
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.22 }}
      >
        <IssueCard issue={issue} view={view} />
      </motion.div>
    </motion.article>
  );
}

function CycleLayer({ issue, label, offset, reduced, view }: IssueSlideProps) {
  const present = useIsPresent();
  const active = offset === 0;
  const outside = { y: offset > 0 ? -22 : 22, scale: 0.94, opacity: 0 };
  const fade = { duration: reduced ? 0 : 0.28 };
  return (
    <motion.article
      aria-roledescription={view.labels.slideRoleDescription}
      aria-label={label}
      aria-hidden={!active || !present}
      className={cn(
        issueSurface,
        active
          ? "inset-x-0 top-[52px] h-[164px] shadow-md"
          : "pointer-events-none inset-x-3.5 h-11",
        offset > 0 && "top-0",
        offset < 0 && "bottom-0",
      )}
      layout={!reduced}
      initial={outside}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      exit={outside}
      transition={{ duration: reduced ? 0 : 0.64, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-x-0 top-0"
        initial={false}
        aria-hidden
        animate={{ opacity: active ? 0 : 1 }}
        transition={fade}
      >
        <IssueStrip issue={issue} />
      </motion.div>
      <motion.div initial={false} animate={{ opacity: active ? 1 : 0 }} transition={fade}>
        <IssueCard issue={issue} view={view} />
      </motion.div>
    </motion.article>
  );
}

function issueOffsets(count: number, cycle: boolean) {
  if (cycle) return count > 2 ? [-1, 1, 0] : [1, 0];
  return [3, 2, 1, 0].slice(Math.max(0, 4 - count));
}

function IssueLayers({ issues, index, cycle, reduced, view }: IssueLayersProps) {
  const count = issues.length;
  const Layer = cycle ? CycleLayer : StackLayer;
  return (
    <div
      data-slot="agent-issue-stack-layers"
      className={cn(
        "relative isolate",
        cycle ? "h-[268px]" : count === 1 ? "h-[164px]" : "h-[194px]",
      )}
    >
      <AnimatePresence key={cycle ? "cycle" : "stack"} initial={false}>
        {issueOffsets(count, cycle).map((offset) => {
          const position = (index + offset + count) % count;
          const issue = issues[position]!;
          return (
            <Layer
              key={issue.id}
              label={view.labels.slideLabel(position + 1, count, issue.title)}
              issue={issue}
              offset={offset}
              reduced={reduced}
              view={view}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
export const DEFAULT_AGENT_ISSUE_STACK_LABELS: AgentIssueStackLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无问题记录",
  regionLabel: "智能体问题",
  carouselRoleDescription: "轮播",
  slideRoleDescription: "幻灯片",
  slideLabel: (position, total, title) => `第 ${position} 项，共 ${total} 项：${title}`,
  previousIssue: "上一个问题",
  nextIssue: "下一个问题",
  priorityLabel: "优先级：",
  priorityTitle: (level) => `优先级：${level}`,
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  impactUsersTitle: (count) => `影响 ${count} 位用户`,
  impactUsersPrefix: "影响用户：",
  diffTitle: (add, del) => `新增 ${add} 行，删除 ${del} 行`,
  diffPrefix: "代码变更：",
  ownerWorking: (name) => `${name} 处理中`,
};

export function formatIssueValue(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  if (abs >= 1_000) return `${Number((value / 1_000).toFixed(1))}K`;
  return String(value);
}

function issuePriorityLabel(priority: AgentIssuePriority, labels: AgentIssueStackLabels): string {
  switch (priority) {
    case "urgent":
      return labels.priorityUrgent;
    case "high":
      return labels.priorityHigh;
    case "medium":
      return labels.priorityMedium;
    case "low":
      return labels.priorityLow;
  }
}
const EMPTY_ISSUES: readonly AgentIssue[] = [];

function nativeSectionProps<TSource>(props: AgentIssueStackProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    variant: _variant,
    autoPlay: _autoPlay,
    interval: _interval,
    label: _label,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onChange: _onChange,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useIssueEnvironment(enabled: boolean, paused: boolean) {
  const [hidden, setHidden] = useState(true);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media?.matches ?? false);
      setHidden(document.hidden);
    };
    update();
    document.addEventListener("visibilitychange", update);
    media?.addEventListener("change", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      media?.removeEventListener("change", update);
    };
  }, []);
  return { playing: enabled && !hidden && !reduced && !paused, reduced };
}

function useIssueRotation(playing: boolean, delay: number, advance: () => void) {
  const callback = useRef(advance);
  useLayoutEffect(() => {
    callback.current = advance;
  });
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => callback.current(), Math.max(1200, delay));
    return () => clearInterval(timer);
  }, [playing, delay]);
}

function isModifiedKey(event: KeyboardEvent<HTMLElement>) {
  return event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey;
}

function nextIndexForKey(key: string, index: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return index + 1;
    case "ArrowLeft":
    case "ArrowUp":
      return index - 1;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

function useIssueSelection(
  issues: readonly AgentIssue[],
  props: Pick<
    AgentIssueStackBaseProps,
    "activeId" | "defaultActiveId" | "onActiveIdChange" | "onChange"
  >,
) {
  const [innerId, setInnerId] = useState(props.defaultActiveId ?? issues[0]?.id);
  const controlled = props.activeId !== undefined;
  const activeId = controlled ? props.activeId : innerId;
  const index = Math.max(
    0,
    issues.findIndex((item) => item.id === activeId),
  );
  const current = issues[index];
  if (!controlled && innerId !== current?.id) setInnerId(current?.id);

  function move(target: number) {
    if (issues.length === 0) return;
    const next = (target + issues.length) % issues.length;
    if (next === index) return;
    const issue = issues[next]!;
    if (!controlled) setInnerId(issue.id);
    props.onActiveIdChange?.(issue.id);
    props.onChange?.(issue, next);
  }

  function key(event: KeyboardEvent<HTMLElement>) {
    if (isModifiedKey(event) || issues.length <= 1) return;
    const target = nextIndexForKey(event.key, index, issues.length);
    if (target === null) return;
    move(target);
    event.preventDefault();
    event.stopPropagation();
  }
  return { index, move, key };
}

function IssueNavigation({
  index,
  count,
  move,
  labels,
}: {
  index: number;
  count: number;
  move: (target: number) => void;
  labels: AgentIssueStackLabels;
}) {
  return (
    <div
      data-slot="agent-issue-stack-nav"
      className="mt-3.5 flex items-center justify-center gap-3"
    >
      <button
        type="button"
        aria-label={labels.previousIssue}
        className={issueArrow}
        onClick={() => move(index - 1)}
      >
        <ChevronLeft aria-hidden size={14} />
      </button>
      <span className="min-w-9 text-center tabular-nums">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        aria-label={labels.nextIssue}
        className={issueArrow}
        onClick={() => move(index + 1)}
      >
        <ChevronRight aria-hidden size={14} />
      </button>
    </div>
  );
}

function useIssueControls(
  props: AgentIssueStackBaseProps,
  interactive: boolean,
  key: (event: KeyboardEvent<HTMLElement>) => void,
) {
  const [hovered, hover] = useState(false);
  const [focused, focus] = useState(false);
  const controls: Pick<
    AgentIssueStackBaseProps,
    "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur" | "onKeyDown" | "tabIndex"
  > = {
    tabIndex: interactive ? 0 : undefined,
    onMouseEnter(event) {
      hover(true);
      props.onMouseEnter?.(event);
    },
    onMouseLeave(event) {
      hover(false);
      props.onMouseLeave?.(event);
    },
    onFocus(event) {
      focus(true);
      props.onFocus?.(event);
    },
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) focus(false);
      props.onBlur?.(event);
    },
    onKeyDown(event) {
      props.onKeyDown?.(event);
      key(event);
    },
  };
  return { paused: hovered || focused, controls };
}

function useIssueStackState<TSource>(props: AgentIssueStackProps<TSource>) {
  const adapted = useAdaptedData(props);
  const issues = adapted ?? EMPTY_ISSUES;
  const status: DataStatus = resolveDataStatus(props.status, issues.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_ISSUE_STACK_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: IssueViewConfig = { labels, formatValue: props.formatValue ?? formatIssueValue };
  const multiple = status === "success" && issues.length > 1;
  const cycle = props.variant === "cycle" && multiple;
  const { index, move, key } = useIssueSelection(issues, props);
  const { paused, controls } = useIssueControls(props, multiple, key);
  const autoPlayEnabled = multiple && props.autoPlay !== false;
  const { playing, reduced } = useIssueEnvironment(autoPlayEnabled, paused);
  useIssueRotation(playing, props.interval ?? 3200, () => move(index + 1));
  return { issues, status, labels, view, multiple, cycle, index, move, controls, playing, reduced };
}

function IssueStackBody({ state }: { state: ReturnType<typeof useIssueStackState<unknown>> }) {
  return (
    <>
      <div aria-live={state.playing ? "off" : "polite"} aria-atomic="true">
        <IssueLayers
          issues={state.issues}
          index={state.index}
          cycle={state.cycle}
          reduced={state.reduced}
          view={state.view}
        />
      </div>
      {state.multiple && !state.cycle && (
        <IssueNavigation
          index={state.index}
          count={state.issues.length}
          move={state.move}
          labels={state.labels}
        />
      )}
    </>
  );
}

export function AgentIssueStack<TSource = AgentIssueStackData>(
  props: AgentIssueStackProps<TSource>,
) {
  const instanceId = useId();
  const state = useIssueStackState(props);
  return (
    <section
      {...nativeSectionProps(props)}
      {...state.controls}
      data-slot="agent-issue-stack"
      data-status={state.status}
      aria-busy={state.status === "loading" || undefined}
      aria-label={`${props.label ?? state.labels.regionLabel} ${instanceId}`}
      aria-roledescription={state.labels.carouselRoleDescription}
      className={cn(
        issueContainer,
        "rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        props.className,
      )}
    >
      {props.title && (
        <div
          data-slot="agent-issue-stack-header"
          className="mb-2.5 text-[13px] leading-5 font-medium text-foreground"
        >
          {props.title}
        </div>
      )}
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={3}
      >
        <IssueStackBody state={state} />
      </DataState>
    </section>
  );
}
