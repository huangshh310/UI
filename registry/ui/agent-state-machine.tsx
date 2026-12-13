// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  "absolute m-0 cursor-pointer appearance-none border-0 p-0 font-sans tabular-nums shadow-xs ring-1 ring-foreground/5 outline-none transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) hover:ring-foreground/25 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:ring-foreground/25 motion-reduce:transition-none";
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
      return "text-[oklch(from_var(--ui-info,var(--info))_l_c_250)]";
  }
}
export function machineSurface(kind: MachineState["kind"]) {
  switch (kind) {
    case "waiting":
      return "bg-warning/10 ring-warning/45 shadow-warning/20";
    case "error":
      return "bg-destructive/10 ring-destructive/45 shadow-destructive/20";
    case "final":
      return "bg-success/10 ring-success/45 shadow-success/20";
    default:
      return "bg-[oklch(from_var(--ui-info,var(--info))_l_c_250/0.04)] ring-[oklch(from_var(--ui-info,var(--info))_l_c_250/0.42)] shadow-[color:oklch(from_var(--ui-info,var(--info))_l_c_250/0.18)]";
  }
}
export interface MachineState {
  id: string;
  label: string;
  kind?: "normal" | "waiting" | "error" | "final";
  description?: string;
  color?: string;
  tools?: readonly { name: string; logo?: ReactNode }[];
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
export interface AgentStateMachineProps extends Omit<
  ComponentProps<"div">,
  "children" | "onSelect"
> {
  states: readonly MachineState[];
  transitions: readonly MachineTransition[];
  current?: string;
  agent?: { id?: string; name: string; model?: string; logo?: ReactNode };
  onApprove?: (state: MachineState) => void;
  onReject?: (state: MachineState) => void;
  onSelect?: (value: { state: MachineState } | { transition: MachineTransition } | null) => void;
  formatTime?: (ms: number) => string;
}
function MachinePixels({ seed, working }: { seed: string; working: boolean }) {
  const pattern = Array.from(seed).reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) & 511, 0) | 341;
  return (
    <svg
      aria-hidden
      data-slot={working ? "machine-working" : "machine-mark"}
      viewBox="0 0 12 12"
      fill="currentColor"
      className={cn("size-3 shrink-0", machineTone("normal"))}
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
      className={cn("justify-self-center", machineTone(kind))}
      style={{ color: kind === "normal" ? state.color : undefined }}
    />
  );
}
function MachineCard({ node, now }: { node: MachineNode; now: boolean }) {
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
            ? [time, visits ? machineCount(visits, true) : ""].filter(Boolean).join(" · ") ||
              "当前状态"
            : "未到达"}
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
}: {
  agent: AgentStateMachineProps["agent"];
  title?: string;
  active?: MachineNode;
  total: number;
}) {
  const name = title ?? agent?.name;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-5 pt-5 text-xs leading-4 text-muted-foreground">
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
      <span className="ml-auto whitespace-nowrap tabular-nums">
        {total.toLocaleString("en-US")} 次转换
      </span>
      <MachineStatus state={active?.state} />
    </div>
  );
}
function MachineStatus({ state }: { state?: MachineState }) {
  const kind = state?.kind ?? "normal";
  const status = kind === "normal" ? `运行中 · ${state?.label}` : state?.label;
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
      <bdi className="truncate">{state && status}</bdi>
    </output>
  );
}
type MachineActions = Pick<AgentStateMachineProps, "onApprove" | "onReject" | "current">;
type MachineItem = MachineNode | MachineEdge;
type MachineControl = MachineActions & {
  selected?: string;
  select: (item: MachineItem | null) => void;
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
function EdgeDetails({ edge }: { edge: MachineEdge }) {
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
        left={["经过次数", machineCount(count)]}
        right={["转出占比", from.total ? `${Math.round((count * 100) / from.total)}%` : "暂无"]}
      />
    </>
  );
}
function StateDetails({ node, ...actions }: MachineActions & { node: MachineNode }) {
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
        left={["停留时间", time || "暂无"]}
        right={["进入次数", machineCount(visits)]}
      />
      {exits.length > 0 && (
        <div className="mt-3 grid gap-2 border-0 border-t border-solid border-border pt-2">
          {exits.map((edge) => (
            <div key={edge.key} className="flex items-center gap-1.5 text-[11px]">
              <span className="text-muted-foreground">{edge.transition.label}</span>
              <ArrowRight size={11} className="shrink-0 text-muted-foreground" aria-hidden />
              <bdi>{edge.to.state.label}</bdi>
              <span className="ml-auto text-muted-foreground tabular-nums">
                {machineCount(edge.count)}
              </span>
            </div>
          ))}
        </div>
      )}
      {actions.current === state.id && state.kind === "waiting" && (
        <MachineApproval node={node} {...actions} />
      )}
    </>
  );
}
function MachineApproval({ node, onApprove, onReject }: MachineActions & { node: MachineNode }) {
  if (!onApprove && !onReject) return null;
  const { state } = node;
  const action =
    "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 px-2 py-1.5 font-sans text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  return (
    <div className="mt-3 flex gap-2">
      {onApprove && (
        <Popover.Close
          className={cn(action, "bg-primary text-primary-foreground")}
          onClick={() => onApprove(state)}
        >
          <Check size={13} aria-hidden />
          批准
        </Popover.Close>
      )}
      {onReject && (
        <Popover.Close
          className={cn(action, "bg-muted text-foreground")}
          onClick={() => onReject(state)}
        >
          拒绝
        </Popover.Close>
      )}
    </div>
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
  const state = "state" in item ? item.state : null;
  const current = state && state.id === control.current;
  return (
    <Popover.Root
      open={control.selected === item.key}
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
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="rounded-md bg-muted px-1.5 py-0.5">{state ? "状态" : "转换"}</span>
              {current && <span className={machineTone(state.kind)}>当前</span>}
            </div>
            <Popover.Title className="m-0 mt-2 text-[13px] leading-5 font-medium">
              <bdi>{"state" in item ? item.state.label : item.transition.label}</bdi>
            </Popover.Title>
            {"state" in item ? (
              <StateDetails node={item} {...control} />
            ) : (
              <EdgeDetails edge={item} />
            )}
            <Popover.Close
              aria-label="关闭"
              className="absolute top-2 right-2 grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={13} />
            </Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
function machineTime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return seconds < 60
    ? `${seconds} 秒`
    : `${Math.floor(seconds / 60)} 分 ${String(seconds % 60).padStart(2, "0")} 秒`;
}
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const machineCount = (n: number, short = false) =>
  `${short && n >= 10000 ? compact.format(n) : n.toLocaleString("en-US")}×`;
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
        className="fill-[oklch(from_var(--ui-info,var(--info))_l_c_250)] drop-shadow-sm"
        opacity="0"
        r="3"
      />
    </svg>
  );
}
function useMachineSize() {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(804);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const size = entries[0]?.contentRect.width;
      if (size) setWidth(size);
    });
    observer.observe(container.current!);
    return () => observer.disconnect();
  }, []);
  return { container, width };
}
type Item = MachineNode | MachineEdge;
function useMachineSelection(model: MachineLayout, onSelect: AgentStateMachineProps["onSelect"]) {
  const [selected, setSelected] = useState<string>();
  const [hover, setHover] = useState<string>();
  const key = hover ?? selected;
  const lookup = (id: string) =>
    model.nodes.find((n) => n.key === id) ?? model.edges.find((e) => e.key === id);
  const active = key ? lookup(key) : undefined;
  if (selected && !lookup(selected)) setSelected(undefined);
  function select(item: Item | null) {
    setSelected(item?.key);
    onSelect?.(
      !item ? null : "state" in item ? { state: item.state } : { transition: item.transition },
    );
  }
  function events(item: Item) {
    return { onMouseEnter: () => setHover(item.key), onMouseLeave: () => setHover(undefined) };
  }
  return { active, selected, select, events };
}
function nodeLabel(node: MachineNode, now: boolean) {
  const stats = [node.time, node.visits ? machineCount(node.visits, true) : ""]
    .filter(Boolean)
    .join(" · ");
  return [node.state.label, stats || (!now ? "未到达" : ""), now ? "当前状态" : ""]
    .filter(Boolean)
    .join(" ");
}
function related(node: MachineNode, active: Item | undefined) {
  if (!active || active === node) return true;
  if ("from" in active) return node === active.from || node === active.to;
  return node.exits.some((e) => e.to === active) || active.exits.some((e) => e.to === node);
}

type Control = ReturnType<typeof useMachineSelection> &
  Pick<AgentStateMachineProps, "current" | "onApprove" | "onReject">;
function MachineDiagram({ model, control }: { model: MachineLayout; control: Control }) {
  const { active, current } = control;
  const paths = useMemo(() => machinePaths(model), [model]);
  const first = model.nodes[0];
  if (!first) return <p className="m-0 py-10 text-center text-muted-foreground">暂无状态</p>;
  return (
    <div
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
function MachineNodes({ model, control }: { model: MachineLayout; control: Control }) {
  const { active, current, events } = control;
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
            aria-label={nodeLabel(node, now)}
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
            <MachineCard node={node} now={now} />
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
  control: Control;
}) {
  const { active, events } = control;
  return paths.map(({ edge, x, y }) => {
    const count = machineCount(edge.count, true);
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
            aria-label={`${edge.transition.label}：${edge.from.state.label} → ${edge.to.state.label}，${count}`}
            {...events(edge)}
            className={cn(
              machineTrigger,
              "h-[18px] min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-md bg-card px-1 text-[11px] leading-[18px] text-card-foreground dark:bg-muted",
              (!edge.count || dim) && "text-muted-foreground",
            )}
            style={{ left: x, top: y }}
          >
            {count}
          </button>
        }
      />
    );
  });
}
export function AgentStateMachine({
  states,
  transitions,
  agent,
  title,
  current,
  formatTime = machineTime,
  onSelect,
  onApprove,
  onReject,
  className,
  ...props
}: AgentStateMachineProps) {
  const { container, width } = useMachineSize();
  const model = useMemo(
    () => machineLayout(states, transitions, width, formatTime),
    [states, transitions, width, formatTime],
  );
  const selection = useMachineSelection(model, onSelect);
  const active = current === undefined ? undefined : model.map.get(current);
  return (
    <div
      data-slot="agent-state-machine"
      className={cn(agentStateMachineVariants, className)}
      {...props}
    >
      <style>{machineMotion}</style>
      <div ref={container}>
        <MachineHeading
          agent={agent}
          title={title}
          active={active}
          total={model.nodes.reduce((sum, node) => sum + node.total, 0)}
        />
        <MachineDiagram model={model} control={{ ...selection, current, onApprove, onReject }} />
      </div>
    </div>
  );
}
