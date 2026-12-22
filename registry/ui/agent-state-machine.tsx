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
import { Popover } from "@base-ui/react/popover";
import { ArrowRight, Check, Circle, CircleX, Clock3, Target, Wrench, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentStateMachineVariants =
  "relative isolate box-border w-full min-w-0 rounded-2xl bg-card font-sans text-[13px] leading-4 text-card-foreground shadow-sm ring-1 ring-border/65 [&_*]:box-border dark:bg-muted/45";
export const machineTrigger =
  "absolute m-0 cursor-pointer appearance-none border-0 p-0 font-sans tabular-nums shadow-xs ring-1 ring-border outline-none transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) hover:ring-foreground/25 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring aria-expanded:ring-foreground/25 motion-reduce:transition-none";
export const machinePanel =
  "box-border w-[256px] max-w-[calc(100vw-16px)] overflow-auto rounded-xl border border-solid border-border bg-popover/95 p-3 font-sans text-xs leading-4 wrap-anywhere text-popover-foreground shadow-lg outline-none backdrop-blur-sm [max-height:var(--available-height)] [&_*]:box-border";
export const machineMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-machine-enter {from{opacity:0;transform:translateY(4px)}}
@keyframes matt-machine-work {50% {opacity:.28}}
[data-slot=machine-node],[data-slot=machine-detail]{animation:matt-machine-enter var(--ui-duration-normal) var(--ui-ease-out) backwards}
[data-slot=machine-working] rect {animation:matt-machine-work calc(var(--ui-duration-slow)*3) infinite}
[data-slot=machine-working] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
[data-slot=machine-working] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
export function machineTone(kind: MachineState["kind"]) {
  switch (kind) {
    case "waiting":
      return "text-warning";
    case "error":
      return "text-destructive";
    case "final":
      return "text-success";
    default:
      return "text-info";
  }
}
export function machineSurface(kind: MachineState["kind"]) {
  switch (kind) {
    case "waiting":
      return "bg-[color-mix(in_oklab,var(--ui-warning)_8%,var(--ui-card))] ring-warning/50 dark:bg-[color-mix(in_oklab,var(--ui-warning)_14%,var(--ui-muted))]";
    case "error":
      return "bg-[color-mix(in_oklab,var(--ui-destructive)_8%,var(--ui-card))] ring-destructive/50 dark:bg-[color-mix(in_oklab,var(--ui-destructive)_14%,var(--ui-muted))]";
    case "final":
      return "bg-[color-mix(in_oklab,var(--ui-success)_8%,var(--ui-card))] ring-success/50 dark:bg-[color-mix(in_oklab,var(--ui-success)_14%,var(--ui-muted))]";
    default:
      return "bg-[color-mix(in_oklab,var(--ui-palette-blue)_7%,var(--ui-card))] ring-palette-blue/50 dark:bg-[color-mix(in_oklab,var(--ui-palette-blue)_14%,var(--ui-muted))]";
  }
}
export type MachineStateKind = "normal" | "waiting" | "error" | "final";

export interface MachineTool {
  name: string;
  logo?: ReactNode;
}

export interface MachineState {
  id: string;
  label: string;
  kind?: MachineStateKind;
  description?: string;
  color?: string;
  tools?: readonly MachineTool[];
  time?: number;
  visits?: number;
  col?: number;
  row?: number;
}

export interface MachineTransition {
  id?: string;
  from: string;
  to: string;
  label: string;
  count?: number;
  detail?: string;
}

export interface MachineAgent {
  id?: string;
  name: string;
  model?: string;
  logo?: ReactNode;
}

export type MachineSelection = { state: MachineState } | { transition: MachineTransition } | null;

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentStateMachineData {
  states: readonly MachineState[];
  transitions: readonly MachineTransition[];
  /** 当前所处状态 id */
  current?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentStateMachineLabels extends DataStateLabels {
  unreached: string;
  currentState: string;
  currentBadge: string;
  runningState: (label: string) => string;
  totalTransitions: (formattedCount: string) => string;
  transitionAria: (label: string, from: string, to: string, count: string) => string;
  badgeState: string;
  badgeTransition: string;
  statCount: string;
  statShare: string;
  statDuration: string;
  statVisits: string;
  emptyValue: string;
  approve: string;
  reject: string;
  closeDetail: string;
  durationSeconds: (seconds: number) => string;
  durationMinutes: (minutes: number, seconds: string) => string;
}

export interface AgentStateMachineBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 顶部标题；传入时优先替代 agent.name */
  title?: ReactNode;
  /** 顶部显示的智能体与模型信息 */
  agent?: MachineAgent;
  /** 当前状态 id；提供时优先于 data.current */
  current?: string;
  /** 受控的当前选中项（状态 id、转换 id 或内部键）；null 表示关闭详情 */
  selected?: string | null;
  /** 非受控的初始选中项 */
  defaultSelected?: string | null;
  /** 选中项键变化时触发 */
  onSelectedChange?: (key: string | null) => void;
  /** 当前状态为 waiting 时批准操作回调；未提供时不渲染批准按钮 */
  onApprove?: (state: MachineState) => void;
  /** 当前状态为 waiting 时拒绝操作回调；未提供时不渲染拒绝按钮 */
  onReject?: (state: MachineState) => void;
  /** 打开状态或转换详情时回调数据，关闭时回调 null */
  onSelect?: (value: MachineSelection) => void;
  /** 覆盖停留时长格式化 */
  formatTime?: (ms: number) => string;
  /** 覆盖计数与转换次数格式化 */
  formatValue?: (value: number, compact?: boolean) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentStateMachineLabels>;
}

export type AgentStateMachineProps<TSource = AgentStateMachineData> = AgentStateMachineBaseProps &
  DataSourceProps<AgentStateMachineData, TSource>;
function MachinePixels({ seed, working }: { seed: string; working: boolean }) {
  const pattern = Array.from(seed).reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) & 511, 0) | 341;
  return (
    <svg
      aria-hidden
      data-slot={working ? "machine-working" : "machine-mark"}
      viewBox="0 0 12 12"
      fill="currentColor"
      className="size-3 shrink-0 text-palette-blue"
    >
      {Array.from({ length: 9 }, (_, n) =>
        pattern & (1 << n) ? (
          <rect key={n} x={4 * (n % 3)} y={Math.floor(n / 3) * 4} width="3" height="3" rx=".4" />
        ) : null,
      )}
    </svg>
  );
}

function MachineTools({ tools }: { tools: NonNullable<MachineState["tools"]> }) {
  const clipped = tools.length > 3;
  const tile =
    "grid size-4 shrink-0 place-items-center rounded-sm bg-card text-[9px] text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3";
  return (
    <span className="ml-auto flex min-w-0 -space-x-1 overflow-clip p-px">
      {tools.slice(0, clipped ? 2 : 3).map((tool) => (
        <span className={tile} key={tool.name}>
          {tool.logo ?? <Wrench />}
        </span>
      ))}
      {clipped && <span className={tile}>+{tools.length - 2}</span>}
    </span>
  );
}

function MachineIcon({ state, now }: { state: MachineState; now: boolean }) {
  const kind = state.kind ?? "normal";
  const Icon = { normal: Circle, waiting: Clock3, error: CircleX, final: Target }[kind];
  if (now && kind === "normal") return <MachinePixels seed={state.id} working />;
  return (
    <Icon
      size={kind === "normal" ? 8 : 11}
      strokeWidth={kind === "normal" ? 3 : 2}
      className={cn(
        "justify-self-center",
        kind === "normal" ? "text-palette-blue" : machineTone(kind),
      )}
      style={{ color: kind === "normal" ? state.color : undefined }}
    />
  );
}

function MachineCard({
  node,
  now,
  labels,
  formatValue,
}: {
  node: MachineNode;
  now: boolean;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const { state, visits, time } = node;
  const reached = !!visits || now || !!time;
  return (
    <span
      aria-hidden
      className="grid w-full grid-cols-[12px_minmax(0,1fr)] items-center gap-x-1.5 gap-y-1 px-2.5 text-left"
    >
      <MachineIcon state={state} now={now} />
      <bdi className="truncate text-[13px] leading-4 font-medium">{state.label}</bdi>
      <span
        className={cn(
          "col-start-2 flex h-[18px] items-center gap-1 text-[11px] leading-4 text-muted-foreground",
          now && machineTone(state.kind),
        )}
      >
        <span className="shrink-0 whitespace-nowrap">
          {reached
            ? [time, visits ? machineCount(visits, formatValue, true) : ""]
                .filter(Boolean)
                .join(" · ") || labels.currentState
            : labels.unreached}
        </span>
        {!!state.tools?.length && <MachineTools tools={state.tools} />}
      </span>
    </span>
  );
}

function MachineHeading({
  agent,
  title,
  active,
  total,
  labels,
  formatValue,
}: {
  agent: AgentStateMachineBaseProps["agent"];
  title?: ReactNode;
  active?: MachineNode;
  total: number | null;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const name = title ?? agent?.name;
  return (
    <div
      data-slot="agent-state-machine-header"
      className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-5 pt-5 text-xs leading-4 text-muted-foreground"
    >
      {agent && <MachinePixels seed={agent.id ?? agent.name} working={false} />}
      {name && (
        <bdi className="max-w-full truncate text-[13px] font-medium text-foreground">{name}</bdi>
      )}
      {agent?.model && (
        <span className="inline-flex min-w-0 items-center gap-1">
          <span aria-hidden className="[&_svg]:size-3.5">
            {agent.logo}
          </span>
          <bdi className="truncate">{agent.model}</bdi>
        </span>
      )}
      {total !== null && (
        <span className="ml-auto whitespace-nowrap tabular-nums">
          {labels.totalTransitions(formatValue(total, false))}
        </span>
      )}
      <MachineStatus state={active?.state} labels={labels} />
    </div>
  );
}

function MachineStatus({
  state,
  labels,
}: {
  state?: MachineState;
  labels: AgentStateMachineLabels;
}) {
  const kind = state?.kind ?? "normal";
  const status = state ? (kind === "normal" ? labels.runningState(state.label) : state.label) : "";
  return (
    <output
      aria-live="polite"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-md bg-current/10 px-1.5 py-0.5",
        !state && "sr-only",
        machineTone(kind),
      )}
    >
      {kind === "normal" && (
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      )}
      <bdi className="truncate">{status}</bdi>
    </output>
  );
}
type MachineActions = Pick<AgentStateMachineBaseProps, "onApprove" | "onReject" | "current">;

type MachineControl = MachineActions & {
  selectedKey?: string;
  select: (item: MachineItem | null) => void;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
};

function MachineStats({ left, right }: { left: [string, string]; right: [string, string] }) {
  return (
    <dl className="m-0 mt-3 grid grid-cols-2 gap-2 tabular-nums">
      {[left, right].map(([label, value]) => (
        <div key={label}>
          <dt className="text-[11px] text-muted-foreground">{label}</dt>
          <dd className="m-0 mt-0.5 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function EdgeDetails({
  edge,
  labels,
  formatValue,
}: {
  edge: MachineEdge;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const { from, to, count, transition } = edge;
  return (
    <>
      <div className="mt-2 flex items-center gap-1.5">
        <bdi>{from.state.label}</bdi>
        <ArrowRight size={12} aria-hidden className="shrink-0 text-muted-foreground" />
        <bdi>{to.state.label}</bdi>
      </div>
      {transition.detail && <p className="m-0 mt-2 text-muted-foreground">{transition.detail}</p>}
      <MachineStats
        left={[labels.statCount, machineCount(count, formatValue)]}
        right={[
          labels.statShare,
          from.total ? `${Math.round((count * 100) / from.total)}%` : labels.emptyValue,
        ]}
      />
    </>
  );
}

function StateDetails({
  node,
  labels,
  formatValue,
  current,
  onApprove,
  onReject,
}: MachineActions & {
  node: MachineNode;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const { state, time, visits, exits } = node;
  return (
    <>
      {state.description && <p className="m-0 mt-2 text-muted-foreground">{state.description}</p>}
      {state.tools?.map((tool) => (
        <div key={tool.name} className="mt-1.5 flex items-center gap-1.5">
          <span aria-hidden className="[&_svg]:size-3.5">
            {tool.logo}
          </span>
          {tool.name}
        </div>
      ))}
      <MachineStats
        left={[labels.statDuration, time || labels.emptyValue]}
        right={[labels.statVisits, machineCount(visits, formatValue)]}
      />
      {exits.length > 0 && (
        <div className="mt-3 grid gap-2 border-0 border-t border-solid border-border pt-2">
          {exits.map((edge) => (
            <div key={edge.key} className="flex items-center gap-1.5 text-[11px]">
              <span className="text-muted-foreground">{edge.transition.label}</span>
              <ArrowRight size={11} className="shrink-0 text-muted-foreground" aria-hidden />
              <bdi>{edge.to.state.label}</bdi>
              <span className="ml-auto text-muted-foreground tabular-nums">
                {machineCount(edge.count, formatValue)}
              </span>
            </div>
          ))}
        </div>
      )}
      {current === state.id && state.kind === "waiting" && (
        <MachineApproval node={node} labels={labels} onApprove={onApprove} onReject={onReject} />
      )}
    </>
  );
}

function MachineApproval({
  node,
  labels,
  onApprove,
  onReject,
}: Pick<MachineActions, "onApprove" | "onReject"> & {
  node: MachineNode;
  labels: AgentStateMachineLabels;
}) {
  if (!onApprove && !onReject) return null;
  const { state } = node;
  const action =
    "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 px-2 py-1.5 font-sans text-xs font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <div className="mt-3 flex gap-2">
      {onApprove && (
        <Popover.Close
          className={cn(action, "bg-primary text-primary-foreground")}
          onClick={() => onApprove(state)}
        >
          <Check size={13} aria-hidden />
          {labels.approve}
        </Popover.Close>
      )}
      {onReject && (
        <Popover.Close
          className={cn(action, "bg-muted text-foreground")}
          onClick={() => onReject(state)}
        >
          {labels.reject}
        </Popover.Close>
      )}
    </div>
  );
}

function MachineDetailBody({ item, control }: { item: MachineItem; control: MachineControl }) {
  const { labels, formatValue } = control;
  const state = "state" in item ? item.state : null;
  const isCurrent = state && state.id === control.current;
  return (
    <>
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="rounded-md bg-muted px-1.5 py-0.5">
          {state ? labels.badgeState : labels.badgeTransition}
        </span>
        {isCurrent && <span className={machineTone(state.kind)}>{labels.currentBadge}</span>}
      </div>
      <Popover.Title className="m-0 mt-2 text-[13px] leading-5 font-medium">
        <bdi>{"state" in item ? item.state.label : item.transition.label}</bdi>
      </Popover.Title>
      {"state" in item ? (
        <StateDetails
          node={item}
          current={control.current}
          onApprove={control.onApprove}
          onReject={control.onReject}
          labels={labels}
          formatValue={formatValue}
        />
      ) : (
        <EdgeDetails edge={item} labels={labels} formatValue={formatValue} />
      )}
      <Popover.Close
        aria-label={labels.closeDetail}
        className="absolute top-2 right-2 grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X size={13} />
      </Popover.Close>
    </>
  );
}

function MachineDetail({
  item,
  control,
  trigger,
}: {
  item: MachineItem;
  control: MachineControl;
  trigger: ReactElement;
}) {
  return (
    <Popover.Root
      open={control.selectedKey === item.key}
      onOpenChange={(open) => control.select(open ? item : null)}
    >
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner className="z-(--ui-z-popover)" sideOffset={8} collisionPadding={8}>
          <Popover.Popup
            data-slot="machine-detail"
            className={machinePanel}
            initialFocus={(kind) => kind === "keyboard"}
          >
            <MachineDetailBody item={item} control={control} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
const DEFAULT_AGENT_STATE_MACHINE_LABELS: AgentStateMachineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  unreached: "未到达",
  currentState: "当前状态",
  currentBadge: "当前",
  runningState: (label) => `运行中 · ${label}`,
  totalTransitions: (formattedCount) => `${formattedCount} 次转换`,
  transitionAria: (label, from, to, count) => `${label}：${from} → ${to}，${count}`,
  badgeState: "状态",
  badgeTransition: "转换",
  statCount: "经过次数",
  statShare: "转出占比",
  statDuration: "停留时间",
  statVisits: "进入次数",
  emptyValue: "暂无",
  approve: "批准",
  reject: "拒绝",
  closeDetail: "关闭",
  durationSeconds: (seconds) => `${seconds} 秒`,
  durationMinutes: (minutes, seconds) => `${minutes} 分 ${seconds} 秒`,
};

function machineTime(ms: number, labels: AgentStateMachineLabels) {
  const seconds = Math.floor(ms / 1000);
  return seconds < 60
    ? labels.durationSeconds(seconds)
    : labels.durationMinutes(Math.floor(seconds / 60), String(seconds % 60).padStart(2, "0"));
}

const compactNumber = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});
const plainNumber = new Intl.NumberFormat();

const defaultMachineValue = (value: number, short = false) =>
  short && value >= 10000 ? compactNumber.format(value) : plainNumber.format(value);

const machineCount = (
  n: number,
  formatValue: (value: number, compact?: boolean) => string,
  short = false,
) => `${formatValue(n, short)}×`;

const numberOf = (n: number | undefined) =>
  n !== undefined && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;

type MachineNode = {
  state: MachineState;
  key: string;
  col: number;
  row: number;
  x: number;
  y: number;
  visits: number;
  time: string;
  exits: MachineEdge[];
  total: number;
};

type MachineEdge = {
  transition: MachineTransition;
  key: string;
  from: MachineNode;
  to: MachineNode;
  count: number;
};

function makeNodes(states: readonly MachineState[], format: (ms: number) => string) {
  const nodes = new Map<string, MachineNode>();
  for (const state of states) {
    if (nodes.has(state.id)) continue;
    const time =
      state.time !== undefined && Number.isFinite(state.time)
        ? format(Math.max(0, state.time))
        : "";
    nodes.set(state.id, {
      state,
      key: `node:${state.id}`,
      col: 0,
      row: 0,
      x: 0,
      y: 0,
      visits: numberOf(state.visits),
      time,
      exits: [],
      total: 0,
    });
  }
  return nodes;
}

function makeEdges(nodes: Map<string, MachineNode>, transitions: readonly MachineTransition[]) {
  const edges = new Map<string, MachineEdge>();
  for (const transition of transitions) {
    const from = nodes.get(transition.from),
      to = nodes.get(transition.to);
    const key =
      transition.id === undefined
        ? `path:${JSON.stringify([transition.from, transition.to, transition.label])}`
        : `edge:${transition.id}`;
    if (!from || !to || edges.has(key)) continue;
    const count = numberOf(transition.count);
    const edge = { transition, key, from, to, count };
    edges.set(key, edge);
    from.exits.push(edge);
    from.total += count;
  }
  return Array.from(edges.values());
}

function placeNodes(nodes: MachineNode[]) {
  const used = new Set<string>();
  let last = -1,
    bottom = 0;
  function place(node: MachineNode, col: number) {
    node.col = numberOf(node.state.col ?? col);
    node.row = numberOf(node.state.row);
    while (used.has(`${node.col}:${node.row}`)) node.row++;
    used.add(`${node.col}:${node.row}`);
    last = Math.max(last, node.col);
    bottom = Math.max(bottom, node.row);
  }
  const visited = new Set<MachineNode>();
  function visit(start: MachineNode) {
    place(start, last + 1);
    visited.add(start);
    const queue = [start];
    for (const node of queue) {
      for (const { to } of node.exits) {
        if (visited.has(to)) continue;
        place(to, node.col + 1);
        visited.add(to);
        queue.push(to);
      }
    }
  }
  for (const start of nodes) if (!visited.has(start)) visit(start);
  return { last, bottom };
}

function machineLayout(
  states: readonly MachineState[],
  transitions: readonly MachineTransition[],
  width: number,
  format: (ms: number) => string,
) {
  const map = makeNodes(states, format),
    edges = makeEdges(map, transitions);
  const nodes = Array.from(map.values());
  const { last, bottom } = placeNodes(nodes);
  const outer = edges.some(
    (e) => e.from === e.to || e.from.col > e.to.col || e.to.col - e.from.col > 1,
  );
  const inset = outer ? 82 : 28;
  const available = Math.max(width, 242 + last * 184);
  const step = (available - 242) / Math.max(last, 1);
  for (const node of nodes) {
    node.x = last ? 141 + step * node.col : available / 2 + 20;
    node.y = inset + 29 + 116 * node.row;
  }
  const low = edges.some((e) => e.from.col > e.to.col && Math.max(e.from.row, e.to.row) > 0);
  const height = inset + bottom * 116 + 58 + (low ? 76 : 40);
  return { nodes, edges, map, width: available, height, scale: width / available };
}

type MachineLayout = ReturnType<typeof machineLayout>;
type Point = [number, number];
function corners(points: Point[]) {
  const [first, ...rest] = points;
  let path = `M${first!.join(" ")}`;
  for (const [i, [x, y]] of rest.entries()) {
    const before = points[i]!,
      after = rest[i + 1];
    if (!after) return `${path} L${x} ${y}`;
    const near = ([a, b]: Point) => `${x + Math.sign(a - x) * 4} ${y + Math.sign(b - y) * 4}`;
    path += ` L${near(before)} Q${x} ${y} ${near(after)}`;
  }
  return path;
}
function loop({ x, y }: MachineNode) {
  const top = y - 49;
  return {
    x,
    y: top,
    path: corners([
      [x + 27, y - 29],
      [x + 27, top],
      [x - 27, top],
      [x - 27, y - 31],
    ]),
  };
}
function over({ from: a, to: b }: MachineEdge, height: number) {
  const lower = a.row > 0 || b.row > 0;
  const y = lower ? height - 28 : 34,
    sign = lower ? 1 : -1;
  const start = a.x - 14,
    end = b.x + 14;
  return {
    x: (start + end) / 2,
    y,
    path: corners([
      [start, a.y + 29 * sign],
      [start, y],
      [end, y],
      [end, b.y + 31 * sign],
    ]),
  };
}
function route(edge: MachineEdge, height: number) {
  const { from: a, to: b } = edge;
  if (a === b) return loop(a);
  if (b.col < a.col || b.col - a.col > 1) return over(edge, height);
  const y = (a.y + b.y) / 2;
  if (a.col === b.col) {
    const dir = Math.sign(b.y - a.y),
      x = a.x + 18 * dir;
    return { x, y, path: `M${x} ${a.y + 29 * dir} V${b.y - 31 * dir}` };
  }
  const x = (a.x + b.x) / 2;
  return {
    x,
    y,
    path:
      a.row === b.row
        ? `M${a.x + 75} ${a.y} H${b.x - 77}`
        : corners([
            [a.x + 75, a.y],
            [x, a.y],
            [x, b.y],
            [b.x - 77, b.y],
          ]),
  };
}
const machinePaths = (model: MachineLayout) =>
  model.edges.map((edge) => ({ edge, ...route(edge, model.height) }));
type MachinePaths = ReturnType<typeof machinePaths>;

function useTravel(paths: MachinePaths, current: string | undefined) {
  const last = useRef(current),
    dot = useRef<SVGCircleElement>(null);
  const previous = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const counts = previous.current;
    const next = paths.find(
      ({ edge }) =>
        edge.from.state.id === last.current &&
        edge.to.state.id === current &&
        (current !== last.current || edge.count > (counts.get(edge.key) ?? edge.count)),
    );
    last.current = current;
    counts.clear();
    for (const { edge } of paths) counts.set(edge.key, edge.count);
    const light = dot.current;
    if (!next || !light?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    light.style.offsetPath = `path('${next.path}')`;
    const duration = parseFloat(getComputedStyle(light).getPropertyValue("--ui-duration-slow"));
    light.animate(
      [
        { offsetDistance: "0%", opacity: 0 },
        { offsetDistance: "18%", opacity: 1 },
        { offsetDistance: "90%", opacity: 1 },
        { offsetDistance: "100%", opacity: 0 },
      ],
      { duration: duration * 1.6, easing: "ease-in-out" },
    );
  }, [paths, current]);
  return dot;
}
function MachineMarkers({ id, first }: { id: string; first: MachineNode }) {
  return (
    <>
      <defs>
        <marker
          id={`${id}-end`}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0L7 4L0 8Z" fill="currentColor" />
        </marker>
        <marker
          id={`${id}-start`}
          markerWidth="9"
          markerHeight="9"
          refX="4.5"
          refY="4.5"
          markerUnits="userSpaceOnUse"
        >
          <circle cx="4.5" cy="4.5" r="3.25" stroke="currentColor" className="fill-card" />
        </marker>
      </defs>
      <g opacity=".52">
        <circle cx={first.x - 111} cy={first.y} r="6" fill="currentColor" />
        <path
          d={`M${first.x - 105} ${first.y}h28`}
          stroke="currentColor"
          markerEnd={`url(#${id}-end)`}
        />
      </g>
    </>
  );
}
function MachineLines({
  paths,
  first,
  active,
  current,
}: {
  paths: MachinePaths;
  first: MachineNode;
  active?: MachineNode | MachineEdge;
  current?: string;
}) {
  const id = useId(),
    dot = useTravel(paths, current);
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-foreground"
      fill="none"
    >
      <MachineMarkers first={first} id={id} />
      {paths.map(({ edge, path }) => {
        const match = active === edge || edge.from === active || edge.to === active;
        return (
          <path
            key={edge.key}
            d={path}
            data-slot="machine-path"
            opacity={match ? 0.78 : active ? 0.12 : edge.count ? 0.44 : 0.16}
            stroke="currentColor"
            strokeWidth={match ? 1.4 : 1}
            markerStart={`url(#${id}-start)`}
            markerEnd={`url(#${id}-end)`}
          />
        );
      })}
      <circle
        ref={dot}
        data-slot="machine-light"
        className="fill-palette-blue drop-shadow-sm"
        opacity="0"
        r="3"
      />
    </svg>
  );
}
type MachineItem = MachineNode | MachineEdge;

function useMachineSize() {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(804);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined" || !container.current) return;
    const observer = new ResizeObserver((entries) => {
      const size = entries[0]?.contentRect.width;
      if (size) setWidth(size);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return { container, width };
}

function lookupItem(model: MachineLayout, id: string | null | undefined): MachineItem | undefined {
  if (!id) return undefined;
  return (
    model.nodes.find((n) => n.key === id || n.state.id === id) ??
    model.edges.find((e) => e.key === id || e.transition.id === id)
  );
}

function useMachineSelection(
  model: MachineLayout,
  options: Pick<
    AgentStateMachineBaseProps,
    "selected" | "defaultSelected" | "onSelectedChange" | "onSelect"
  >,
) {
  const { selected, defaultSelected, onSelectedChange, onSelect } = options;
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelected ?? null);
  const [hover, setHover] = useState<string>();
  const rawSelected = selected === undefined ? innerSelected : selected;
  const selectedItem = lookupItem(model, rawSelected);
  const active = hover ? lookupItem(model, hover) : selectedItem;

  function select(item: MachineItem | null) {
    const nextKey = item?.key ?? null;
    if (selected === undefined) setInnerSelected(nextKey);
    onSelectedChange?.(nextKey);
    onSelect?.(
      !item ? null : "state" in item ? { state: item.state } : { transition: item.transition },
    );
  }
  function events(item: MachineItem) {
    return { onMouseEnter: () => setHover(item.key), onMouseLeave: () => setHover(undefined) };
  }
  return { active, selectedKey: selectedItem?.key, select, events };
}

function useMachineRuntime(
  props: AgentStateMachineBaseProps,
  data: AgentStateMachineData | undefined,
  width: number,
) {
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_STATE_MACHINE_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatTime = useMemo(
    () => props.formatTime ?? ((ms: number) => machineTime(ms, labels)),
    [props.formatTime, labels],
  );
  const formatValue = props.formatValue ?? defaultMachineValue;
  const model = useMemo(
    () => machineLayout(data?.states ?? [], data?.transitions ?? [], width, formatTime),
    [data?.states, data?.transitions, width, formatTime],
  );
  const selection = useMachineSelection(model, props);
  const current = props.current ?? data?.current;
  return { labels, formatValue, model, selection, current };
}
function nativeDivProps<TSource>(props: AgentStateMachineProps<TSource>) {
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
    agent: _agent,
    current: _current,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onApprove: _onApprove,
    onReject: _onReject,
    onSelect: _onSelect,
    formatTime: _formatTime,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function nodeLabel(
  node: MachineNode,
  now: boolean,
  labels: AgentStateMachineLabels,
  formatValue: (value: number, compact?: boolean) => string,
) {
  const stats = [node.time, node.visits ? machineCount(node.visits, formatValue, true) : ""]
    .filter(Boolean)
    .join(" · ");
  return [node.state.label, stats || (!now ? labels.unreached : ""), now ? labels.currentState : ""]
    .filter(Boolean)
    .join(" ");
}

function related(node: MachineNode, active: MachineItem | undefined) {
  if (!active || active === node) return true;
  if ("from" in active) return node === active.from || node === active.to;
  return node.exits.some((e) => e.to === active) || active.exits.some((e) => e.to === node);
}

type DiagramControl = MachineControl & {
  active?: MachineItem;
  events: (item: MachineItem) => { onMouseEnter: () => void; onMouseLeave: () => void };
};

function MachineDiagram({ model, control }: { model: MachineLayout; control: DiagramControl }) {
  const { active, current } = control;
  const paths = useMemo(() => machinePaths(model), [model]);
  const first = model.nodes[0];
  if (!first) return null;
  return (
    <div
      data-slot="agent-state-machine-diagram"
      className="relative w-full overflow-clip"
      dir="ltr"
      style={{ height: model.height * model.scale }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: model.width, height: model.height, transform: `scale(${model.scale})` }}
      >
        <MachineNodes model={model} control={control} />
        <MachineLines paths={paths} first={first} active={active} current={current} />
        <MachineCounts paths={paths} control={control} />
      </div>
    </div>
  );
}

function MachineNodes({ model, control }: { model: MachineLayout; control: DiagramControl }) {
  const { active, current, events, labels, formatValue } = control;
  return model.nodes.map((node) => {
    const now = node.state.id === current;
    return (
      <MachineDetail
        key={node.key}
        item={node}
        control={control}
        trigger={
          <button
            type="button"
            data-slot="machine-node"
            aria-current={now ? "step" : undefined}
            {...events(node)}
            className={cn(
              machineTrigger,
              "h-[58px] w-[150px] rounded-lg bg-card text-card-foreground dark:bg-muted",
              !related(node, active) && "bg-muted/50 text-muted-foreground",
              now && "shadow-md",
              now && machineSurface(node.state.kind),
            )}
            style={{ left: node.x - 75, top: node.y - 29 }}
          >
            <span className="sr-only">{nodeLabel(node, now, labels, formatValue)}</span>
            <MachineCard node={node} now={now} labels={labels} formatValue={formatValue} />
          </button>
        }
      />
    );
  });
}

function MachineCounts({
  paths,
  control,
}: {
  paths: ReturnType<typeof machinePaths>;
  control: DiagramControl;
}) {
  const { active, events, labels, formatValue } = control;
  return paths.map(({ edge, x, y }) => {
    const count = machineCount(edge.count, formatValue, true);
    const dim = active && active !== edge && active !== edge.from && active !== edge.to;
    return (
      <MachineDetail
        key={edge.key}
        item={edge}
        control={control}
        trigger={
          <button
            type="button"
            data-slot="machine-count"
            {...events(edge)}
            className={cn(
              machineTrigger,
              "h-[18px] min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-md bg-card px-1 text-[11px] leading-[18px] text-card-foreground dark:bg-muted",
              (!edge.count || dim) && "text-muted-foreground",
            )}
            style={{ left: x, top: y }}
          >
            <span className="sr-only">
              {labels.transitionAria(
                edge.transition.label,
                edge.from.state.label,
                edge.to.state.label,
                count,
              )}
            </span>
            <span aria-hidden="true">{count}</span>
          </button>
        }
      />
    );
  });
}

function MachineDataRegion({
  props,
  status,
  settled,
  control,
}: {
  props: AgentStateMachineBaseProps;
  status: DataStatus;
  settled: MachineLayout | null;
  control: DiagramControl;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={control.labels}
      skeletonRows={4}
      className="px-5 py-6"
    >
      {settled && <MachineDiagram model={settled} control={control} />}
    </DataState>
  );
}

export function AgentStateMachine<TSource = AgentStateMachineData>(
  props: AgentStateMachineProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.states.length === 0);
  const { container, width } = useMachineSize();
  const rt = useMachineRuntime(props, data, width);
  const settled = status === "success" ? rt.model : null;
  const active = settled && rt.current !== undefined ? settled.map.get(rt.current) : undefined;
  const total = settled ? settled.nodes.reduce((sum, node) => sum + node.total, 0) : null;

  return (
    <div
      data-slot="agent-state-machine"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentStateMachineVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{machineMotion}</style>
      <div ref={container}>
        <MachineHeading
          agent={props.agent}
          title={props.title}
          active={active}
          total={total}
          labels={rt.labels}
          formatValue={rt.formatValue}
        />
        <MachineDataRegion
          props={props}
          status={status}
          settled={settled}
          control={{
            ...rt.selection,
            current: rt.current,
            onApprove: props.onApprove,
            onReject: props.onReject,
            labels: rt.labels,
            formatValue: rt.formatValue,
          }}
        />
      </div>
    </div>
  );
}
