// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentFlameGraph：以火焰图展示使用者提供的调用树（data，可经 adapter 转换）。
 * 组件负责按耗时 / Token / 费用缩放、检索、放大、加载 / 空 / 错误状态与失败调用重试回调。
 */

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
import { ChevronRight, Cpu, Play, RotateCw, Search, Terminal, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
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

export const agentFlameGraphVariants =
  "relative isolate box-border w-full min-w-0 rounded-2xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const flameButton =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const flameStyles = `
[data-slot="agent-flame-graph"] {
 container:flame / inline-size;
 --fg-ink:var(--ui-card-foreground,var(--card-foreground));
 --fg-line:var(--ui-border,var(--border));
 --fg-blue:oklch(from var(--ui-info,var(--primary)) l c 255);
 --fg-surface:var(--ui-card,var(--card));
}
[data-flame-box] {container:spanblock / inline-size;position:absolute;height:20px;min-width:1px}
[data-flame-kind=agent] {--fg-tone:var(--fg-ink);--fg-mix:5%}
[data-flame-kind=llm] {--fg-tone:oklch(from var(--ui-info,var(--primary)) l c 277);--fg-mix:9%}
[data-flame-kind=tool] {--fg-tone:oklch(from var(--ui-success,var(--primary)) l c 210);--fg-mix:10%}
[data-flame-kind=failed] {--fg-tone:var(--ui-destructive,var(--destructive));--fg-mix:10%}
[data-flame-kind] {
 --fg-color:var(--fg-custom,var(--fg-tone));
 color:var(--fg-color);background:color-mix(in srgb,var(--fg-color) var(--fg-mix),var(--fg-surface));
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg-color) var(--fg-mix),transparent);
}
[data-flame-kind]:is(:hover,:focus-visible,[data-match=true]) {box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg-color) 75%,transparent)}
[data-flame-kind]:focus-visible {outline:2px solid var(--ui-ring,var(--ring));outline-offset:-2px}
[data-flame-kind][data-match=false] {opacity:.34}
[data-flame-kind][data-match=false]:is(:hover,:focus-visible){opacity:1}
[data-flame-kind][data-live]::after {content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(95deg,transparent 39%,var(--fg-surface) 50%,transparent 61%);opacity:.65}
[data-flame-box] [data-caption], [data-flame-box] [data-amount] {display:none}
@container spanblock (min-width:40px){[data-flame-box] [data-caption]{display:flex}}
@container spanblock (min-width:150px){[data-flame-box] [data-amount]{display:block}}
@keyframes ui-flame-live {from{transform:translateX(-70%)}to{transform:translateX(70%)}}
@media(prefers-reduced-motion:no-preference){
 [data-flame-box]{transition-property:left,width,top;transition-duration:var(--ui-duration-slow);transition-timing-function:var(--ui-ease-out)}
 [data-flame-kind][data-live]::after{animation:ui-flame-live calc(6 * var(--ui-duration-slow)) linear infinite}
}
@media(prefers-reduced-motion:reduce){[data-flame-kind][data-live]::after{display:none}}
@container flame (max-width:540px){
 [data-flame-tick]:nth-child(even){display:none}
 [data-flame-tick]{max-width:calc(100% - 2px);font-size:11px}
 [data-flame-top]{flex-wrap:wrap;gap:12px;padding:12px}
 [data-flame-top] [role=radiogroup]{width:100%}
 [data-flame-top] [role=radiogroup] label{flex:1}
 [data-flame-top] [data-open-search]{display:flex}
 [data-flame-tools] [data-search]:not([data-open]),[data-flame-tools]:has([data-open]) nav,[data-flame-tools] [data-hint], [data-flame-tools] [data-middle]{display:none}
 [data-flame-tools] [data-search]{flex:1;width:auto}
 [data-flame-tools] [data-ellipsis]{display:flex}
}
`;
export type FlameMetric = "time" | "tokens" | "cost";
/** 调用类型 */
export type FlameKind = "agent" | "llm" | "tool";
/** 调用状态 */
export type FlameStatus = "running" | "done" | "failed";
export interface FlameNode {
  id: string;
  name: string;
  kind: FlameKind;
  start: number;
  end?: number | undefined;
  status?: FlameStatus;
  tokens?: number;
  cost?: number;
  model?: string;
  tool?: string;
  detail?: string;
  error?: string;
  icon?: ReactNode;
  color?: string;
  children?: readonly FlameNode[];
}
/** 组件数据模型：调用树的根节点 */
export type AgentFlameGraphData = FlameNode;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentFlameGraphLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  /** 路径首段（根调用）名称 */
  root: string;
  metrics: Record<FlameMetric, string>;
  kinds: Record<FlameKind, string>;
  states: Record<FlameStatus, string>;
  /** 带单位的 Token 数 */
  tokens: (formatted: string) => string;
  live: string;
  metricGroup: string;
  path: string;
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  zoomHint: string;
  /** 搜索结果摘要 */
  matches: (count: number, metric: string, share: number) => string;
  callStack: string;
  noUsage: string;
  totalTime: string;
  selfTime: string;
  cost: string;
  retry: string;
  /** 重试按钮旁的快捷键提示前缀 */
  retryShortcut: string;
}

export interface AgentFlameGraphBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题；省略时使用 labels.title */
  title?: ReactNode;
  now?: number;
  startedAt?: number;
  metric?: FlameMetric;
  defaultMetric?: FlameMetric;
  onMetricChange?: (metric: FlameMetric) => void;
  zoomId?: string | null;
  defaultZoomId?: string | null;
  onZoomChange?: (id: string | null) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** 提供时失败调用显示重试按钮并响应 R 键 */
  onRetryNode?: (node: FlameNode) => void;
  /** 覆盖耗时、Token 与费用的展示格式 */
  formatValue?: (value: number, metric: FlameMetric) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentFlameGraphLabels>;
}

export type AgentFlameGraphProps<TSource = AgentFlameGraphData> = AgentFlameGraphBaseProps &
  DataSourceProps<AgentFlameGraphData, TSource>;
interface FlameAnchor {
  id: string;
  element: HTMLElement;
}
interface CardProps {
  frame: FlameFrame;
  formats: FlameFormats;
  anchor: FlameAnchor;
  retry: AgentFlameGraphBaseProps["onRetryNode"];
  back: () => void;
  labels: AgentFlameGraphLabels;
}
function CallStats({ frame, formats, labels }: Pick<CardProps, "frame" | "formats" | "labels">) {
  const self = flameSelf(frame);
  const share = frame.time ? Math.round((100 * self) / frame.time) : 0;
  const fields = [
    [labels.totalTime, formats.time(frame.time)],
    [labels.selfTime, `${formats.time(self)} · ${share}%`],
    [labels.metrics.tokens, frame.tokens ? formats.tokens(frame.tokens) : "–"],
    [labels.cost, frame.cost ? formats.cost(frame.cost) : "–"],
  ];
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-2 gap-y-1.5">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="m-0 mt-0.5 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function RetryAction({
  frame,
  back,
  retry,
  labels,
}: Pick<CardProps, "frame" | "back" | "retry" | "labels">) {
  const { node, status } = frame;
  return (
    <>
      {" "}
      {status === "failed" && retry && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={cn(
              flameButton,
              "h-7 bg-card px-2.5 font-medium shadow-sm ring-1 ring-border",
            )}
            onClick={() => retry(node)}
            onKeyDown={(event) => {
              if (event.key === "Escape" || (event.key === "Tab" && event.shiftKey)) {
                event.preventDefault();
                event.stopPropagation();
                back();
              }
            }}
          >
            <RotateCw size={12} aria-hidden="true" />
            {labels.retry}
          </button>
          <span className="text-muted-foreground">
            {labels.retryShortcut} <kbd className="rounded-sm bg-muted px-1 font-mono">R</kbd>
          </span>
        </div>
      )}
    </>
  );
}
function useCardPosition(anchor: FlameAnchor) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const card = ref.current!;
    card.showPopover?.();
    function position() {
      const rect = anchor.element.getBoundingClientRect();
      const width = card.offsetWidth;
      const height = card.offsetHeight;
      const below = rect.bottom + height <= window.innerHeight - 8;
      const top = below ? rect.bottom : Math.max(8, rect.top - height);
      const left = Math.max(
        8,
        Math.min(window.innerWidth - width - 8, rect.left + (rect.width - width) / 2),
      );
      card.style.top = top + "px";
      card.style.left = left + "px";
    }
    position();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
    observer?.observe(card);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [anchor]);
  return ref;
}
function FlameCard({ frame, formats, anchor, retry, back, labels }: CardProps) {
  const { node, status } = frame;
  const reduced = useReducedMotion();
  const ref = useCardPosition(anchor);
  const subtitle = [labels.kinds[node.kind], node.model ?? node.tool].filter(Boolean).join(" · ");
  return (
    <div
      data-flame-card=""
      ref={ref}
      popover={typeof anchor.element.showPopover === "function" ? "manual" : undefined}
      className={cn(
        "fixed inset-auto m-0 w-[280px] max-w-[calc(100vw-16px)] overflow-visible border-0 bg-transparent px-0 py-1.5 text-popover-foreground",
        status !== "failed" && "pointer-events-none",
      )}
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 480, damping: 32 }}
        className="flex flex-col gap-2 rounded-xl bg-popover p-3 text-xs leading-4 wrap-anywhere text-popover-foreground shadow-lg ring-1 ring-border"
      >
        <div className="flex items-start gap-2">
          <span className="mt-0.5">
            <FlameIcon node={node} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-medium">{node.name}</div>
            <div className="text-muted-foreground">{subtitle}</div>
          </div>
          {status !== "done" && (
            <span className={status === "failed" ? "text-destructive" : "text-(--fg-blue)"}>
              {labels.states[status]}
            </span>
          )}
        </div>
        <CallStats frame={frame} formats={formats} labels={labels} />
        {node.error && (
          <div className="rounded-md bg-destructive/10 px-2 py-1.5 text-destructive">
            {node.error}
          </div>
        )}
        {node.detail && <div className="text-muted-foreground">{node.detail}</div>}
        <RetryAction frame={frame} back={back} retry={retry} labels={labels} />
      </motion.div>
    </div>
  );
}
function PixelMark({ id }: { id: string }) {
  let hash = 17;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return (
    <span className="grid size-3 grid-cols-3 gap-[1.5px] text-(--fg-blue)">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="rounded-[20%] bg-current"
          style={{ opacity: (hash >> i) & 1 ? 1 : 0.24 }}
        />
      ))}
    </span>
  );
}
function FlameIcon({ node }: { node: FlameNode }) {
  const Icon = node.kind === "llm" ? Cpu : Terminal;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3"
    >
      {node.icon ?? (node.kind === "agent" ? <PixelMark id={node.id} /> : <Icon size={12} />)}
    </span>
  );
}
const FLAME_METRICS: readonly FlameMetric[] = ["time", "tokens", "cost"];

export const DEFAULT_AGENT_FLAME_GRAPH_LABELS: AgentFlameGraphLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用记录",
  title: "调用分析",
  root: "运行",
  metrics: { time: "耗时", tokens: "Token", cost: "费用" },
  kinds: { agent: "智能体", llm: "模型调用", tool: "工具调用" },
  states: { running: "运行中", done: "已完成", failed: "失败" },
  tokens: (formatted) => `${formatted} tokens`,
  live: "实时",
  metricGroup: "调用块宽度",
  path: "调用路径",
  search: "搜索调用",
  searchPlaceholder: "搜索",
  clearSearch: "清除搜索",
  zoomHint: "点击调用块放大",
  matches: (count, metric, share) => `${count} 项 · ${metric} ${share}%`,
  callStack: "调用栈",
  noUsage: "暂无可显示的用量",
  totalTime: "总耗时",
  selfTime: "自身耗时",
  cost: "费用",
  retry: "重试",
  retryShortcut: "或按",
};
export const dollarCost = (value: number) => `$${value.toFixed(value > 0 && value < 0.01 ? 3 : 2)}`;
export function flameTime(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 10000) return `${(ms / 1000).toFixed(1)}s`;
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}
export function flameTokens(value: number) {
  if (value < 1000) return String(Math.round(value));
  const [unit, divisor] = value >= 1e6 ? (["M", 1e6] as const) : (["K", 1000] as const);
  return `${Number((value / divisor).toFixed(1))}${unit}`;
}
type FlameFormats = Record<FlameMetric, (amount: number) => string>;
interface FlameFrame {
  node: FlameNode;
  parent: FlameFrame | null;
  children: FlameFrame[];
  status: FlameStatus;
  time: number;
  tokens: number;
  cost: number;
}
function quantity(value: number | undefined) {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
}
function buildFrame(node: FlameNode, parent: FlameFrame | null, now: number) {
  const frame: FlameFrame = {
    node,
    parent,
    children: [],
    status: node.status ?? (node.end === undefined ? "running" : "done"),
    time: quantity((node.end ?? now) - node.start),
    tokens: quantity(node.tokens),
    cost: quantity(node.cost),
  };
  for (const child of node.children ?? []) {
    const next = buildFrame(child, frame, now);
    frame.children.push(next);
    frame.tokens += next.tokens;
    frame.cost += next.cost;
    if (node.end === undefined)
      frame.time = Math.max(frame.time, child.start + next.time - node.start);
  }
  return frame;
}
const flameRoot = (node: FlameNode, now: number) => buildFrame(node, null, now);
function flamePath(root: FlameFrame, id: string | null): FlameFrame[] {
  if (id === null || root.node.id === id) return [root];
  for (const child of root.children) {
    const path = flamePath(child, id);
    if (path.length) return [root, ...path];
  }
  return [];
}

// 并行调用只扣除一次重叠区间，子调用超出父级的部分不计入。
function coveredTime(root: FlameFrame, frames: readonly FlameFrame[]) {
  const ranges: { start: number; end: number }[] = [];
  for (const frame of frames) {
    const start = Math.max(root.node.start, frame.node.start);
    const end = Math.min(root.node.start + root.time, frame.node.start + frame.time);
    if (end <= start) continue;
    let i = ranges.length;
    while (i > 0 && ranges[i - 1]!.start > start) i--;
    ranges.splice(i, 0, { start, end });
  }
  let edge = root.node.start;
  let covered = 0;
  for (const { start, end } of ranges) {
    covered += Math.max(0, end - Math.max(edge, start));
    edge = Math.max(edge, end);
  }
  return covered;
}
const flameSelf = (frame: FlameFrame) =>
  Math.max(0, frame.time - coveredTime(frame, frame.children));
function includesQuery(node: FlameNode, term: string) {
  if (node.name.toLowerCase().includes(term)) return true;
  return (
    node.kind !== "agent" &&
    [node.model, node.tool, node.detail].some((value) => value?.toLowerCase().includes(term))
  );
}
function flameSearch(root: FlameFrame, query: string, metric: FlameMetric) {
  const term = query.trim().toLowerCase();
  if (!term) return null;
  const matches = new Set<string>();
  const branches: FlameFrame[] = [];
  function visit(frame: FlameFrame, inside: boolean) {
    const hit = includesQuery(frame.node, term);
    if (hit) {
      matches.add(frame.node.id);
      if (!inside) branches.push(frame);
    }
    for (const child of frame.children) visit(child, inside || hit);
  }
  visit(root, false);
  const value =
    metric === "time"
      ? coveredTime(root, branches)
      : branches.reduce((sum, f) => sum + f[metric], 0);
  const share = root[metric] ? Math.round((100 * value) / root[metric]) : 0;
  return { matches, share };
}

interface FlameBlock {
  frame: FlameFrame;
  left: number;
  width: number;
  row: number;
  ancestor: boolean;
}
function flameRange(value: number, metric: FlameMetric, live: boolean) {
  const scale = value * (live ? 1.08 : 1) || 1;
  const steps =
    metric === "time"
      ? [
          1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000,
          300000, 600000, 900000, 1800000, 3600000,
        ]
      : [];
  const base = 10 ** Math.floor(Math.log10(scale / 7));
  const step =
    steps.find((size) => size * 7 >= scale) ??
    [base, 2 * base, 5 * base, 10 * base].find((size) => size * 7 >= scale)!;
  const ticks = Array.from({ length: Math.ceil((0.95 * scale) / step) }, (_, i) => i * step);
  return { scale, ticks };
}
function flameLayout(root: FlameFrame, zoom: string | null, metric: FlameMetric) {
  const path = flamePath(root, zoom);
  if (!path.length) path.push(root);
  const scope = path[path.length - 1]!;
  const live = scope.status === "running" && metric === "time";
  const { scale, ticks } = flameRange(scope[metric], metric, live);
  const blocks: FlameBlock[] = [];
  for (const frame of path.slice(0, -1))
    blocks.push({ frame, row: blocks.length, left: 0, width: 1, ancestor: true });
  const place = (frame: FlameFrame, left: number, row: number): number => {
    const width = Math.min(frame[metric] / scale, 1 - left);
    if (width <= 0 && frame !== scope) return row - 1;
    blocks.push({ frame, row, left, width, ancestor: false });
    let next = left;
    let deepest = row;
    for (const child of frame.children) {
      const start =
        metric === "time" ? Math.max(left, (child.node.start - scope.node.start) / scale) : next;
      const level = start < next - 1e-9 ? deepest + 1 : row + 1;
      deepest = Math.max(deepest, place(child, start, level));
      next = Math.max(next, start + child[metric] / scale);
    }
    return deepest;
  };
  const depth = place(scope, 0, path.length - 1) + 1;
  return { path, scope, blocks, depth, scale, ticks, live };
}
type FlameLayout = ReturnType<typeof flameLayout>;
interface MetricsProps {
  onBack: React.KeyboardEventHandler<HTMLElement>;
  metric: FlameMetric;
  setMetric: (key: FlameMetric) => void;
  labels: AgentFlameGraphLabels;
}
function MetricPicker({ metric, setMetric, onBack, labels }: MetricsProps) {
  const group = useId();
  return (
    <div
      role="radiogroup"
      aria-label={labels.metricGroup}
      className="flex h-7 shrink-0 rounded-lg bg-foreground/5 p-0.5 text-muted-foreground"
    >
      {FLAME_METRICS.map((key) => (
        <label
          key={key}
          className="relative flex min-w-0 cursor-pointer items-center justify-center rounded-md px-4 has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-ring"
        >
          <input
            className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
            type="radio"
            name={group}
            checked={metric === key}
            onKeyDown={onBack}
            onChange={() => setMetric(key)}
          />
          {labels.metrics[key]}
        </label>
      ))}
    </div>
  );
}
interface PathProps {
  onBack: React.KeyboardEventHandler<HTMLElement>;
  path: FlameFrame[];
  labels: AgentFlameGraphLabels;
  zoom: (id: string | null) => void;
}
function FlamePath({ path, labels, zoom, onBack }: PathProps) {
  const navId = useId();
  return (
    <nav
      aria-label={`${labels.path} ${navId}`}
      className="flex min-w-0 items-center gap-1 text-muted-foreground"
    >
      {path.map(({ node }, index) => {
        const last = index === path.length - 1;
        return (
          <span
            key={node.id}
            className={cn("flex min-w-0 items-center gap-1", index === 0 && "shrink-0")}
          >
            {index === 1 && path.length > 2 && (
              <span data-ellipsis="" className="hidden items-center gap-1">
                <ChevronRight size={11} aria-hidden="true" />…
              </span>
            )}
            <span
              data-middle={(index > 0 && !last) || undefined}
              className="flex min-w-0 items-center gap-1"
            >
              {index > 0 && <ChevronRight size={11} className="shrink-0" aria-hidden="true" />}
              <button
                type="button"
                onKeyDown={onBack}
                aria-current={last ? "page" : undefined}
                className={cn(flameButton, "h-7 min-w-0 shrink px-1 aria-current:text-foreground")}
                onClick={() => zoom(index ? node.id : null)}
              >
                {index ? <FlameIcon node={node} /> : <Play size={10} aria-hidden="true" />}
                <span className="truncate">{index ? node.name : labels.root}</span>
              </button>
            </span>
          </span>
        );
      })}
    </nav>
  );
}
interface ToolbarProps extends PathProps, MetricsProps {
  title: ReactNode;
  formats: FlameFormats;
  query: string;
  setQuery: (next: string) => void;
  result: ReturnType<typeof flameSearch>;
}
type SearchState = ReturnType<typeof useFlameSearch>;
function GraphHeader({ props, state }: { props: ToolbarProps; state: SearchState }) {
  const { title, path, formats, labels } = props;
  const root = path[0]!;
  const { toggle, open, setOpen, close, input } = state;
  return (
    <div
      data-flame-top=""
      className="flex min-h-[66px] items-center justify-between gap-3 border-0 border-b border-solid border-border px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[13px] leading-[18px] font-medium">
          <span className="truncate">{title}</span>
          {root.status === "running" && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-(--fg-blue)/10 px-1.5 text-xs font-normal text-(--fg-blue)">
              <span className="size-1.5 rounded-full bg-current" />
              {labels.live}
            </span>
          )}
        </div>
        <div className="truncate text-muted-foreground">
          {formats.time(root.time)} · {labels.tokens(formats.tokens(root.tokens))} ·{" "}
          {formats.cost(root.cost)}
        </div>
      </div>
      <button
        ref={toggle}
        data-open-search=""
        type="button"
        aria-label={labels.search}
        onKeyDown={props.onBack}
        aria-expanded={open}
        className={cn(flameButton, "hidden size-7 bg-muted")}
        onClick={() => {
          if (open) return close();
          setOpen(true);
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        <Search size={14} />
      </button>
      <MetricPicker {...props} />
    </div>
  );
}
function GraphSearch({ props, state }: { props: ToolbarProps; state: SearchState }) {
  const { query, setQuery, labels } = props;
  const { open, close, input } = state;
  return (
    <div
      data-search=""
      data-open={open || undefined}
      className="flex h-7 w-[200px] min-w-0 items-center gap-1.5 rounded-md border border-solid border-transparent bg-foreground/5 px-2 text-muted-foreground focus-within:border-border"
    >
      <Search size={14} className="shrink-0" aria-hidden="true" />
      <input
        ref={input}
        role="searchbox"
        aria-label={labels.search}
        placeholder={labels.searchPlaceholder}
        className="m-0 w-full min-w-0 appearance-none border-0 bg-transparent p-0 font-[inherit] text-xs text-foreground outline-none placeholder:text-muted-foreground"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
        }}
      />
      {(query || open) && (
        <button
          type="button"
          className={cn(flameButton, "size-5")}
          aria-label={labels.clearSearch}
          onClick={close}
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
function useFlameSearch(setQuery: ToolbarProps["setQuery"]) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => {
    setQuery("");
    setOpen(false);
    toggle.current?.focus();
  };
  return { input, toggle, open, setOpen, close };
}
function FlameToolbar(props: ToolbarProps) {
  const { path, result, metric, labels } = props;
  const state = useFlameSearch(props.setQuery);
  return (
    <>
      <GraphHeader props={props} state={state} />
      <div data-flame-tools="" className="flex h-11 items-center gap-2 px-3">
        <FlamePath {...props} />
        {path.length === 1 && !result && (
          <span data-hint="" className="truncate text-muted-foreground">
            {labels.zoomHint}
          </span>
        )}
        <output className="ml-auto shrink-0 text-muted-foreground">
          {result && labels.matches(result.matches.size, labels.metrics[metric], result.share)}
        </output>
        <GraphSearch props={props} state={state} />
      </div>
    </>
  );
}
interface GraphProps {
  onBack: React.KeyboardEventHandler<HTMLElement>;
  layout: FlameLayout;
  metric: FlameMetric;
  formats: FlameFormats;
  matches: Set<string> | undefined;
  zoom: (id: string | null) => void;
  retry: AgentFlameGraphBaseProps["onRetryNode"];
  labels: AgentFlameGraphLabels;
}
function blockName(
  frame: FlameFrame,
  { formats, metric, labels }: Pick<GraphProps, "formats" | "metric" | "labels">,
) {
  const { node, status, time, tokens, cost } = frame;
  const amounts = {
    time: formats.time(time),
    tokens: labels.tokens(formats.tokens(tokens)),
    cost: formats.cost(cost),
  };
  return [
    `${node.name} ${amounts[metric]}`,
    labels.kinds[node.kind],
    labels.states[status],
    metric !== "time" && amounts.time,
    metric !== "tokens" && amounts.tokens,
    metric !== "cost" && amounts.cost,
    node.detail,
  ]
    .filter(Boolean)
    .join("，");
}
function FlameAxis({ layout, metric, formats }: Pick<GraphProps, "layout" | "metric" | "formats">) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden text-muted-foreground"
    >
      {layout.ticks.map((tick) => (
        <div
          key={tick}
          data-flame-tick=""
          className="absolute inset-y-0 whitespace-nowrap border-0 border-l border-solid border-border pl-1 text-xs leading-5"
          style={{ left: `${(tick / layout.scale) * 100}%` }}
        >
          {tick
            ? formats[metric](tick)
                .replace(/\.0s$/, "s")
                .replace(/m 00s$/, "m")
            : "0"}
        </div>
      ))}
      {layout.live && (
        <div
          className="absolute inset-y-0 w-px bg-(--fg-blue)/60"
          style={{ left: `${(layout.scope.time / layout.scale) * 100}%` }}
        >
          <span className="absolute top-5 -left-0.5 size-[5px] rounded-full bg-(--fg-blue) ring-1 ring-card" />
        </div>
      )}
    </div>
  );
}
function adjacent(layout: FlameLayout, block: FlameBlock, key: string) {
  const { blocks, scope } = layout;
  if (key === "Home") return scope;
  if (key === "ArrowUp") return block.frame.parent;
  if (key === "ArrowDown") return blocks.find((item) => item.frame.parent === block.frame)?.frame;
  const row = blocks.filter((item) => item.row === block.row);
  const index = row.indexOf(block);
  if (key === "ArrowLeft") return row[index - 1]?.frame;
  if (key === "ArrowRight") return row[index + 1]?.frame;
  return null;
}
function useBlockFocus(layout: FlameLayout) {
  const tree = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<string>();
  const [anchor, show] = useState<FlameAnchor | null>(null);
  const active = layout.blocks.find((b) => b.frame.node.id === current)?.frame ?? layout.scope;
  const target = layout.blocks.find((b) => b.frame.node.id === anchor?.id)?.frame;
  function focus(frame: FlameFrame) {
    const index = layout.blocks.findIndex((item) => item.frame === frame);
    const el = tree.current?.children.item(index)?.querySelector("button");
    el?.focus({ preventScroll: true });
    el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
  function reveal(id: string, el: HTMLElement) {
    show({ id, element: el });
  }
  useEffect(() => {
    if (!anchor) return;
    const outside = (event: PointerEvent) => {
      if (!tree.current?.parentElement?.contains(event.target as Node)) show(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [anchor]);
  return { tree, active, target, anchor, show, focus, reveal, setCurrent };
}
type BlockFocus = ReturnType<typeof useBlockFocus>;
function handleBlockKey(
  event: KeyboardEvent,
  block: FlameBlock,
  props: GraphProps,
  state: BlockFocus,
) {
  const { node, status } = block.frame;
  if (event.key.toLowerCase() === "r" && status === "failed" && !event.ctrlKey && !event.metaKey) {
    props.retry?.(node);
    return;
  }
  if (event.key === "Tab" || event.key === "Enter" || event.key === " ") return;
  const next = adjacent(props.layout, block, event.key);
  if (!next) return;
  event.preventDefault();
  state.focus(next);
}
function BlockCaption({
  frame,
  metric,
  formats,
}: { frame: FlameFrame } & Pick<GraphProps, "metric" | "formats">) {
  const { node } = frame;
  return (
    <>
      <span
        aria-hidden="true"
        data-caption=""
        className="relative z-1 min-w-0 flex-1 items-center gap-1 px-1.5"
      >
        <FlameIcon node={node} />
        <span className="truncate">{node.name}</span>
      </span>
      <span
        aria-hidden="true"
        data-amount=""
        className="relative z-1 mr-0.5 shrink-0 rounded-sm bg-card/90 px-1 text-muted-foreground"
      >
        {formats[metric](frame[metric])}
      </span>
    </>
  );
}
function CallBlock({
  block,
  props,
  state,
}: {
  block: FlameBlock;
  props: GraphProps;
  state: BlockFocus;
}) {
  const { frame, ancestor, left, width, row } = block;
  const { node, status } = frame;
  const { metric, formats, matches } = props;
  const kind = status === "failed" ? "failed" : node.kind;
  const style = {
    left: `${100 * left}%`,
    width: `max(1px,calc(${100 * width}% - 1.5px))`,
    top: row * 22 + 1,
    "--fg-custom": kind === "failed" ? undefined : node.color,
  } as CSSProperties;
  return (
    <div role="none" data-flame-box="" style={style} className={cn(ancestor && "opacity-60")}>
      <button
        type="button"
        role="treeitem"
        aria-level={row + 1}
        tabIndex={state.active === frame ? 0 : -1}
        data-flame-kind={kind}
        data-match={matches?.has(node.id)}
        data-live={status === "running" || undefined}
        className="relative m-0 flex size-full cursor-pointer appearance-none items-center overflow-hidden rounded-[3px] border-0 p-0 text-left font-[inherit] text-xs leading-4 outline-none"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") state.reveal(node.id, e.currentTarget);
        }}
        onFocus={(e) => {
          state.setCurrent(node.id);
          state.reveal(node.id, e.currentTarget);
        }}
        onKeyDown={(e) => handleBlockKey(e, block, props, state)}
        onClick={(e) => {
          state.setCurrent(node.id);
          state.reveal(node.id, e.currentTarget);
          props.zoom(frame === props.layout.scope ? (frame.parent?.node.id ?? null) : node.id);
        }}
      >
        <span className="sr-only">{blockName(frame, props)}</span>
        <BlockCaption frame={frame} metric={metric} formats={formats} />
      </button>
    </div>
  );
}
function FlameTree(props: GraphProps) {
  const { layout, retry, formats, labels } = props;
  const state = useBlockFocus(layout);
  const { target, anchor, show, tree } = state;
  const hasValue = layout.scope[props.metric] > 0;
  return (
    <div
      className="relative mx-3 h-[244px]"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") show(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) show(null);
      }}
    >
      <FlameAxis {...props} />
      <div
        ref={tree}
        role="tree"
        tabIndex={-1}
        onKeyDown={props.onBack}
        aria-label={labels.callStack}
        className="absolute inset-x-0 top-6 h-[220px] overflow-x-hidden overflow-y-auto overscroll-contain"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) show(null);
        }}
      >
        {layout.blocks.map((block) => (
          <CallBlock key={block.frame.node.id} block={block} props={props} state={state} />
        ))}
      </div>
      {!hasValue && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-muted-foreground">
          {labels.noUsage}
        </div>
      )}
      {target && anchor && (
        <FlameCard
          frame={target}
          formats={formats}
          anchor={anchor}
          retry={retry}
          labels={labels}
          back={() => state.focus(target)}
        />
      )}
    </div>
  );
}
function useFlameValue<T>(
  value: T | undefined,
  initial: T,
  change: ((next: T) => void) | undefined,
) {
  const [local, setLocal] = useState(initial);
  const update = (next: T) => {
    if (value === undefined) setLocal(next);
    change?.(next);
  };
  return [value === undefined ? local : value, update] as const;
}
function useElapsed(root: FlameNode, now: number | undefined, startedAt: number | undefined) {
  const [elapsed, setElapsed] = useState(0);
  const liveId = now === undefined && root.end === undefined ? root.id : undefined;
  useEffect(() => {
    if (liveId === undefined) return;
    const start = startedAt ?? Date.now();
    const tick = () => setElapsed(Date.now() - start);
    tick();
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [liveId, startedAt]);
  return now ?? root.end ?? elapsed;
}
function useFormats(formatValue: AgentFlameGraphBaseProps["formatValue"]): FlameFormats {
  return useMemo(
    () =>
      formatValue
        ? {
            time: (value) => formatValue(value, "time"),
            tokens: (value) => formatValue(value, "tokens"),
            cost: (value) => formatValue(value, "cost"),
          }
        : { time: flameTime, tokens: flameTokens, cost: dollarCost },
    [formatValue],
  );
}
function useGraph(root: FlameNode, props: AgentFlameGraphBaseProps, labels: AgentFlameGraphLabels) {
  const [metric, setMetric] = useFlameValue(
    props.metric,
    props.defaultMetric ?? "time",
    props.onMetricChange,
  );
  const [selection, setZoom] = useFlameValue(
    props.zoomId,
    props.defaultZoomId ?? null,
    props.onZoomChange,
  );
  const [query, setQuery] = useFlameValue(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const elapsed = useElapsed(root, props.now, props.startedAt);
  const frame = useMemo(() => flameRoot(root, elapsed), [root, elapsed]);
  const layout = useMemo(() => flameLayout(frame, selection, metric), [frame, selection, metric]);
  const result = useMemo(() => flameSearch(frame, query, metric), [frame, query, metric]);
  const formats = useFormats(props.formatValue);
  const zoom = (id: string | null) => setZoom(id === root.id ? null : id);
  return { metric, setMetric, query, setQuery, zoom, layout, result, formats, labels };
}

interface ContentProps {
  root: FlameNode;
  props: AgentFlameGraphBaseProps;
  labels: AgentFlameGraphLabels;
}
function FlameContent({ root, props, labels }: ContentProps) {
  const graph = useGraph(root, props, labels);
  const { layout, result } = graph;
  function keyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || !layout.scope.parent) return;
    if (event.key !== "Escape" && event.key !== "Backspace") return;
    if (event.target instanceof HTMLInputElement && event.target.type !== "radio") return;
    event.preventDefault();
    graph.zoom(layout.scope.parent.node.id);
  }
  return (
    <>
      <FlameToolbar
        {...graph}
        onBack={keyDown}
        path={layout.path}
        title={props.title ?? labels.title}
      />
      <FlameTree {...graph} onBack={keyDown} matches={result?.matches} retry={props.onRetryNode} />
    </>
  );
}

const FlameStatusView = ({
  status,
  props,
  labels,
}: {
  status: DataStatus;
  props: AgentFlameGraphBaseProps;
  labels: AgentFlameGraphLabels;
}) => (
  <>
    <div
      data-flame-top=""
      className="flex min-h-[66px] items-center border-0 border-b border-solid border-border px-4 py-3 text-[13px] leading-[18px] font-medium"
    >
      <span className="truncate">{props.title ?? labels.title}</span>
    </div>
    <DataState
      className="mx-3 mt-3 min-h-[244px]"
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    />
  </>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AgentFlameGraphProps<TSource>) {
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
    now: _now,
    startedAt: _startedAt,
    metric: _metric,
    defaultMetric: _defaultMetric,
    onMetricChange: _onMetricChange,
    zoomId: _zoomId,
    defaultZoomId: _defaultZoomId,
    onZoomChange: _onZoomChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    onRetryNode: _onRetryNode,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function AgentFlameGraph<TSource = AgentFlameGraphData>(
  props: AgentFlameGraphProps<TSource>,
) {
  const root = useAdaptedData(props);
  const status = resolveDataStatus(props.status, root === undefined);
  const { labels: custom } = props;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_FLAME_GRAPH_LABELS, ...custom }), [custom]);
  return (
    <div
      {...nativeDivProps(props)}
      data-slot="agent-flame-graph"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentFlameGraphVariants, "pb-3", props.className)}
    >
      <style>{flameStyles}</style>
      {status === "success" && root ? (
        <FlameContent root={root} props={props} labels={labels} />
      ) : (
        <FlameStatusView
          status={status === "success" ? "empty" : status}
          props={props}
          labels={labels}
        />
      )}
    </div>
  );
}
