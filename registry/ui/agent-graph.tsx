// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  UserRound,
  Waypoints,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const graphStates = {
  working: { text: "运行中", tone: "text-(--graph-blue)", icon: null },
  idle: { text: "空闲", tone: "text-muted-foreground", icon: null },
  waiting: { text: "待确认", tone: "text-warning", icon: Clock3 },
  error: { text: "失败", tone: "text-destructive", icon: AlertCircle },
  done: { text: "已完成", tone: "text-success", icon: Check },
};
export const graphKinds = { agent: "智能体", tool: "工具", user: "用户" };
export const graphButton =
  "m-0 inline-flex cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const graphTile =
  "flex shrink-0 items-center justify-center rounded-lg bg-card text-card-foreground shadow-sm ring-1 ring-border";
export const graphLegend = [
  ["调用", "text-(--graph-blue)"],
  ["响应", "text-success"],
  ["待确认", "text-warning"],
  ["失败", "text-destructive"],
] as const;
export const graphRoot =
  "mx-auto w-full min-w-0 max-w-[756px] font-sans text-xs leading-4 text-foreground [--graph-blue:oklch(from_var(--ui-info,var(--primary))_l_c_250)] [&_*]:box-border";
export type GraphStatus = "idle" | "working" | "waiting" | "error" | "done";
export interface GraphNode {
  id: string;
  name: string;
  kind: "agent" | "tool" | "user";
  short?: string;
  icon?: ReactNode;
  detail?: string;
  status?: GraphStatus;
  doing?: string;
  cost?: number;
  lead?: boolean;
}
export interface GraphCall {
  id: string;
  from: string;
  to: string;
  at: number;
  status?: "pending" | "ok" | "error";
  label?: string;
  ms?: number;
}
export interface AgentGraphProps extends Omit<
  ComponentProps<"section">,
  "children" | "onSelect" | "title"
> {
  nodes: readonly GraphNode[];
  calls?: readonly GraphCall[];
  edges?: readonly (readonly [string, string])[];
  height?: number;
  now?: number;
  heatWindow?: number;
  onSelect?: (node: GraphNode | null) => void;
  formatCost?: (amount: number) => string;
  title?: string;
}
function graphResult(call: GraphCall) {
  if (call.status === "pending") return "等待响应";
  if (call.status === "error") return "失败";
  if (call.ms === undefined) return "已响应";
  return call.ms >= 1000 ? (call.ms / 1000).toFixed(1) + "s" : call.ms + "ms";
}
function CallRow({ call, node, model }: { call: GraphCall; node: GraphNode; model: GraphModel }) {
  const sent = call.from === node.id;
  const peer = model.entries.get(sent ? call.to : call.from)!.node;
  const Arrow = sent ? ArrowRight : ArrowLeft;
  return (
    <div className="flex items-center gap-1.5 py-1.5">
      <Arrow aria-hidden size={12} className="shrink-0 text-muted-foreground" />
      <span className="sr-only">{sent ? "发往" : "来自"}</span>
      <span
        aria-hidden
        className="flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-3.5"
      >
        <GraphIcon node={peer} />
      </span>
      <span title={call.label} className="min-w-0 flex-1 truncate">
        {peer.name}
        {call.label && <span className="text-muted-foreground"> · {call.label}</span>}
      </span>
      <span
        className={cn(
          "shrink-0 text-[11px] tabular-nums text-muted-foreground",
          call.status === "error" && "text-destructive",
        )}
      >
        {graphResult(call)}
      </span>
    </div>
  );
}
interface GraphDetailProps {
  entry: GraphEntry;
  model: GraphModel;
  point: GraphPoint;
  width: number;
  height: number;
  small: boolean;
  format: (cost: number) => string;
  id: string;
  close: () => void;
  reduced: boolean;
}
function DetailHead({ node, close }: { node: GraphNode; close: () => void }) {
  const status = node.status && graphStates[node.status];
  return (
    <div className="flex items-center gap-2">
      <span className={cn(graphTile, "size-7 [&_svg]:size-4")} aria-hidden>
        <GraphIcon node={node} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <strong className="truncate font-medium">{node.name}</strong>
        <span className="truncate text-[11px] text-muted-foreground">{node.detail}</span>
      </span>
      {status && (
        <span className={cn("rounded-md bg-muted/50 px-1 text-[11px]", status.tone)}>
          {status.text}
        </span>
      )}
      <button
        type="button"
        aria-label="关闭详情"
        className={cn(graphButton, "size-5 text-muted-foreground hover:bg-muted")}
        onClick={close}
      >
        <X size={14} aria-hidden />
      </button>
    </div>
  );
}
function GraphDetail(props: GraphDetailProps) {
  const { entry, model, point, width, height, small, format, id, close, reduced } = props;
  const { node, recent, count } = entry;
  const card = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    card.current?.querySelector("button")?.focus({ preventScroll: true });
  }, []);
  const left = point.x + point.size / 2 + 14;
  const side = left + 270 <= width ? left : point.x - point.size / 2 - 274;
  const top = Math.max(8, Math.min(height - 244, point.y - 110));
  const position = small
    ? { left: 8, right: 8, width: "calc(100% - 16px)", bottom: 8 }
    : { left: Math.max(8, side), top, width: 260 };
  return (
    <motion.dialog
      open
      ref={card}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          close();
        }
      }}
      id={id}
      aria-label={node.name + "的详情"}
      initial={reduced ? false : { opacity: 0, scale: 0.97, y: 3 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      style={{ ...position, maxHeight: height - (small ? 8 : top) }}
      className="absolute inset-auto m-0 border-0 overflow-y-auto rounded-xl bg-popover p-2.5 text-popover-foreground shadow-lg ring-1 ring-border"
    >
      <DetailHead node={node} close={close} />
      {node.doing && <div className="mt-2 text-muted-foreground wrap-anywhere">{node.doing}</div>}
      <div className="my-2 border-x-0 border-y border-solid border-border py-0.5">
        {recent.length === 0 && <div className="py-2 text-muted-foreground">暂无调用</div>}
        {recent.map((call) => (
          <CallRow key={call.id} call={call} node={node} model={model} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2 tabular-nums">
        <span>{format(node.cost ?? 0)}</span>
        <span className="text-muted-foreground">近一分钟 {count} 次调用</span>
      </div>
    </motion.dialog>
  );
}
interface GraphPoint {
  x: number;
  y: number;
  size: number;
  above: boolean;
  lead: boolean;
}
function agentOrbit(agents: GraphNode[], width: number, height: number, small: boolean) {
  const points = new Map<string, GraphPoint>();
  const lead = agents.find((n) => n.lead) ?? agents[0];
  if (!lead) return points;
  points.set(lead.id, {
    x: width / 2,
    y: height / 2,
    size: small ? 42 : 56,
    lead: true,
    above: false,
  });
  const count = agents.length - 1;
  let i = 0;
  for (const n of agents) {
    if (n === lead) continue;
    const angle = ((i++ - 0.5) * 2 * Math.PI) / Math.max(count, 2);
    const x = width * (0.5 + Math.cos(angle) * (small ? 0.216 : 0.18));
    const y = height * (0.5 + Math.sin(angle) * 0.21);
    points.set(n.id, { x, y, size: small ? 34 : 46, lead: false, above: small && y < height / 2 });
  }
  return points;
}
function orbitSlots(count: number, width: number, height: number, small: boolean) {
  const slots = [];
  const radiusX = width / 2 - (small ? 30 : 58),
    radiusY = height / 2 - (small ? 38 : 57);
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) * 2 * Math.PI) / count;
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    const aligned = count === 8;
    const x =
      width / 2 +
      (aligned && Math.abs(dx) < 0.5
        ? Math.sign(dx) * width * (small ? 0.216 : 0.18) * Math.SQRT1_2
        : radiusX * dx);
    const y =
      height / 2 +
      (aligned && Math.abs(dy) < 0.5 ? Math.sign(dy) * height * 0.21 * Math.SQRT1_2 : radiusY * dy);
    slots.push({ x, y, lead: false, above: y < height * 0.26, size: small ? 28 : 34 });
  }
  return slots;
}
function closestSlot(slots: GraphPoint[], target: GraphPoint) {
  let best = 0,
    score = Infinity;
  slots.forEach(({ x, y }, index) => {
    const dx = Math.abs(x - target.x),
      dy = Math.abs(y - target.y);
    const distance = dx + dy + Math.min(dx, dy) * 0.4;
    if (distance < score) {
      score = distance;
      best = index;
    }
  });
  return best;
}
function graphLayout(
  nodes: readonly GraphNode[],
  model: GraphModel,
  width: number,
  height: number,
  small: boolean,
) {
  const agents = nodes.filter((n) => n.kind === "agent");
  const points = agentOrbit(agents, width, height, small);
  const outer = nodes.filter((n) => n.kind !== "agent");
  const slots = orbitSlots(Math.max(4, Math.ceil(outer.length / 4) * 4), width, height, small);
  const centre = { x: width / 2, y: height / 2, size: 0, lead: false, above: false };
  for (const n of outer) {
    const peers = model.entries.get(n.id)!.peers;
    const target = agents.find((a) => peers.has(a.id) && !points.get(a.id)?.lead);
    const anchor = target ? points.get(target.id)! : centre;
    const index = closestSlot(slots, anchor);
    points.set(n.id, slots.splice(index, 1)[0]!);
  }
  return points;
}
function graphPath(start: GraphPoint, end: GraphPoint) {
  const { x, y } = start;
  const dx = end.x - x,
    dy = end.y - y;
  const r = Math.min(Math.abs(dx) / 2, Math.abs(dy) / 2, 7);
  const rx = Math.sign(dx) * r,
    ry = Math.sign(dy) * r;
  const midX = x + dx / 2,
    midY = y + dy / 2;
  if (start.lead)
    return ["M", x, y, "V", end.y - ry, "Q", x, end.y, x + rx, end.y, "H", end.x].join(" ");
  if (end.lead)
    return ["M", x, y, "H", end.x - rx, "Q", end.x, y, end.x, y + ry, "V", end.y].join(" ");
  if (Math.abs(dx) > Math.abs(dy))
    return (
      ["M", x, y, "H", midX - rx].join(" ") +
      " " +
      ["Q", midX, y, midX, y + ry, "V", end.y - ry].join(" ") +
      " " +
      ["Q", midX, end.y, midX + rx, end.y, "H", end.x].join(" ")
    );
  return (
    ["M", x, y, "V", midY - ry].join(" ") +
    " " +
    ["Q", x, midY, x + rx, midY, "H", end.x - rx].join(" ") +
    " " +
    ["Q", end.x, midY, end.x, midY + ry, "V", end.y].join(" ")
  );
}
interface GraphPulse {
  call: GraphCall;
  answer: boolean;
}
function graphUpdates(old: Map<string, GraphCall["status"]>, calls: readonly GraphCall[]) {
  const added: GraphPulse[] = [];
  for (const call of calls) {
    if (!old.has(call.id)) added.push({ call, answer: false });
    if (call.status && call.status !== "pending" && call.status !== old.get(call.id))
      added.push({ call, answer: true });
  }
  return added;
}
function useGraphPulses(calls: readonly GraphCall[], reduced: boolean) {
  const previous = useRef<Map<string, GraphCall["status"]> | null>(null);
  const [pulses, setPulses] = useState<GraphPulse[]>([]);
  useEffect(() => {
    const updates = previous.current && !reduced ? graphUpdates(previous.current, calls) : [];
    previous.current = new Map(calls.map((c) => [c.id, c.status]));
    if (updates.length) setPulses((existing) => existing.concat(updates).slice(-48));
    if (reduced) setPulses([]);
  }, [calls, reduced]);
  function remove(item: GraphPulse) {
    setPulses((list) => list.filter((p) => p !== item));
  }
  return { pulses, remove };
}
interface LinkProps {
  model: GraphModel;
  points: Map<string, GraphPoint>;
  calls: readonly GraphCall[];
  highlight: string | null;
  reduced: boolean;
}
interface GraphPulseProps {
  pulse: GraphPulse;
  points: LinkProps["points"];
  finish: () => void;
}
function Pulse({ pulse, points, finish }: GraphPulseProps) {
  const { call, answer } = pulse;
  const start = points.get(answer ? call.to : call.from),
    end = points.get(answer ? call.from : call.to);
  const failed = answer && call.status === "error";
  if (!start || !end) return null;
  const path = graphPath(start, end);
  const color = graphPulseTone(failed, answer);
  return (
    <g data-graph-pulse={answer ? "response" : "request"} className={color}>
      {failed && (
        <motion.path
          d={path}
          stroke="currentColor"
          strokeWidth={3}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      )}
      <motion.path
        d={path}
        pathLength={100}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="10 100"
        initial={{ strokeDashoffset: 10 }}
        animate={{ strokeDashoffset: -100 }}
        transition={{ duration: 0.82, ease: "linear" }}
        onAnimationComplete={finish}
      />
      <motion.circle
        r={2.6}
        style={{ offsetPath: 'path("' + path + '")' }}
        stroke="currentColor"
        strokeWidth={1.6}
        className={answer ? "fill-card" : "fill-current"}
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{ duration: 0.75, ease: "linear" }}
      />
    </g>
  );
}
function graphPulseTone(failed: boolean, answer: boolean) {
  return failed ? "text-destructive" : answer ? "text-success" : "text-(--graph-blue)";
}
function GraphLinks({ model, points, calls, highlight, reduced }: LinkProps) {
  const { pulses, remove } = useGraphPulses(calls, reduced);
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" fill="none">
      {Array.from(model.links.values(), ({ a, b, key, heat }) => {
        const active = highlight === a || highlight === b;
        return (
          <path
            key={key}
            data-graph-link=""
            d={graphPath(points.get(a)!, points.get(b)!)}
            className={cn(
              "transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
              active
                ? "stroke-(--graph-blue)/40"
                : highlight
                  ? "stroke-border/40"
                  : "stroke-foreground/8",
            )}
            strokeWidth={1.25 + (2.75 * heat) / model.peak}
          />
        );
      })}
      {!reduced &&
        pulses.map((p) => (
          <Pulse
            key={p.call.id + ":" + p.answer}
            points={points}
            pulse={p}
            finish={() => remove(p)}
          />
        ))}
    </svg>
  );
}
function graphKey(a: string, b: string) {
  return JSON.stringify(a < b ? [a, b] : [b, a]);
}
interface GraphEntry {
  node: GraphNode;
  peers: Set<string>;
  sent: Map<string, number>;
  count: number;
  recent: GraphCall[];
}
interface GraphLink {
  key: string;
  a: string;
  b: string;
  heat: number;
}
function trackCall(entry: GraphEntry, call: GraphCall, recent: boolean) {
  if (recent) entry.count++;
  if (entry.recent.length < 4) entry.recent.push(call);
}
function graphModel(
  nodes: readonly GraphNode[],
  calls: readonly GraphCall[],
  edges: NonNullable<AgentGraphProps["edges"]>,
  now: number,
  heatWindow: number,
) {
  const entries = new Map<string, GraphEntry>();
  const links = new Map<string, GraphLink>();
  let total = 0,
    peak = 1;
  for (const node of nodes)
    entries.set(node.id, { node, peers: new Set(), sent: new Map(), recent: [], count: 0 });
  function connect(a: string, b: string) {
    const key = graphKey(a, b);
    let link = links.get(key);
    if (link) return link;
    const source = entries.get(a),
      target = entries.get(b);
    if (!source || !target || a === b) return;
    source.peers.add(b);
    target.peers.add(a);
    link = { key, a, b, heat: 0 };
    links.set(key, link);
    return link;
  }
  for (const [a, b] of edges) connect(a, b);
  for (let i = calls.length - 1; i >= 0; i--) {
    const call = calls[i]!;
    const age = now - call.at;
    const link = connect(call.from, call.to);
    if (!link || age < 0) continue;
    const source = entries.get(call.from)!;
    if (age < heatWindow) peak = Math.max(peak, ++link.heat);
    if (age < 60000) {
      total++;
      source.sent.set(call.to, (source.sent.get(call.to) ?? 0) + 1);
    }
    trackCall(source, call, age < 60000);
    trackCall(entries.get(call.to)!, call, age < 60000);
  }
  return { entries, links, total, peak };
}
type GraphModel = ReturnType<typeof graphModel>;
function GraphIcon({ node }: { node: GraphNode }) {
  if (node.icon) return node.icon;
  if (node.kind === "user") return <UserRound />;
  return node.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}
function nodeName({ node, count }: GraphEntry, small: boolean) {
  const { name, detail } = captionText(node, small);
  const status = node.status && graphStates[node.status].text;
  return [
    [name, detail].filter(Boolean).join(" "),
    name !== node.name && node.name,
    graphKinds[node.kind],
    status !== detail && status,
    node.doing,
    "近一分钟 " + count + " 次调用",
  ]
    .filter(Boolean)
    .join("，");
}
interface GraphCaptionProps {
  node: GraphNode;
  point: GraphPoint;
  small: boolean;
  width: number;
}
function captionText(node: GraphNode, small: boolean) {
  const urgent = node.status === "waiting" || node.status === "error";
  const status = graphStates[node.status ?? "idle"];
  const detail = urgent ? status.text : !small && node.kind === "agent" ? node.detail : null;
  return {
    detail,
    tone: urgent ? status.tone : "text-muted-foreground",
    name: small ? (node.short ?? node.name) : node.name,
  };
}
function GraphCaption({ node, point, small, width }: GraphCaptionProps) {
  const { detail, tone, name } = captionText(node, small);
  const limit = Math.min(small ? 64 : 108, 2 * Math.min(point.x, width - point.x) - 4);
  const gap = point.size + 6;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 flex-col items-center rounded-md bg-card/90 px-0.5 leading-4 whitespace-nowrap"
      style={{
        maxWidth: limit,
        top: point.above ? undefined : gap,
        bottom: point.above ? gap : undefined,
      }}
    >
      <span
        className={cn(
          "max-w-full truncate",
          node.kind === "agent" ? "font-medium" : "text-muted-foreground",
          small ? "text-[11px]" : "text-xs",
        )}
      >
        {name}
      </span>
      {detail && (
        <span className={cn("max-w-full truncate text-[11px] leading-3.5", tone)}>{detail}</span>
      )}
    </span>
  );
}
function NodeMark({ node }: { node: GraphNode }) {
  const { icon: Badge, tone } = graphStates[node.status ?? "idle"];
  return (
    <span
      aria-hidden
      className={cn(
        graphTile,
        "relative size-full rounded-[inherit] [&_svg]:size-[46%]",
        node.kind === "user" && "bg-foreground text-background",
      )}
    >
      <GraphIcon node={node} />
      {Badge && (
        <span
          className={cn(
            "absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-card ring-1 ring-card [&_svg]:size-3.5",
            tone,
          )}
        >
          <Badge />
        </span>
      )}
    </span>
  );
}
interface GraphInteraction {
  selected: string | null;
  highlight: string | null;
  choose: (node: GraphNode | null) => void;
  hover: (id: string | null) => void;
  focus: (id: string | null) => void;
  buttons: Map<string, HTMLButtonElement>;
  dialogId: string;
}
interface GraphNodesProps {
  model: GraphModel;
  points: Map<string, GraphPoint>;
  small: boolean;
  width: number;
  reduced: boolean;
  interaction: GraphInteraction;
}
interface NodeButtonProps {
  entry: GraphEntry;
  point: GraphPoint;
  view: GraphNodesProps;
}
function NodeButton({ entry, point, view }: NodeButtonProps) {
  const { node } = entry;
  const { id, status } = node;
  const { interaction: ui, reduced } = view;
  const selected = id === ui.selected;
  const dimmed = ui.highlight !== null && ui.highlight !== id && !entry.peers.has(ui.highlight);
  const { size, x, y, lead } = point;
  return (
    <motion.button
      type="button"
      data-graph-node={id}
      aria-label={nodeName(entry, view.small)}
      aria-expanded={selected}
      aria-haspopup="dialog"
      aria-controls={selected ? ui.dialogId : undefined}
      ref={(element) => {
        if (element) ui.buttons.set(id, element);
        else ui.buttons.delete(id);
      }}
      onMouseEnter={() => ui.hover(id)}
      onMouseLeave={() => ui.hover(null)}
      onFocus={() => ui.focus(id)}
      onBlur={() => ui.focus(null)}
      onClick={() => ui.choose(selected ? null : node)}
      initial={reduced ? false : { scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: dimmed ? 0.32 : 1 }}
      transition={{ duration: reduced ? 0 : 0.22 }}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      className={cn(
        graphButton,
        "absolute hover:ring-1 hover:ring-(--graph-blue) aria-expanded:ring-2 aria-expanded:ring-(--graph-blue)",
        node.kind === "agent" && "rounded-xl",
        lead && "rounded-2xl",
      )}
    >
      {status === "working" && (
        <span
          aria-hidden
          className="absolute -inset-1.5 animate-pulse rounded-[inherit] bg-(--graph-blue)/10 motion-reduce:animate-none"
        />
      )}
      <NodeMark node={node} />
      <GraphCaption node={node} point={point} small={view.small} width={view.width} />
    </motion.button>
  );
}
function GraphNodes(view: GraphNodesProps) {
  return (
    <>
      {Array.from(view.model.entries.values(), (entry) => (
        <NodeButton
          key={entry.node.id}
          entry={entry}
          point={view.points.get(entry.node.id)!}
          view={view}
        />
      ))}
    </>
  );
}
function GraphDescription({ model, format }: { model: GraphModel; format: (n: number) => string }) {
  return (
    <ul className="sr-only">
      {Array.from(model.entries.values(), (entry) => (
        <li key={entry.node.id}>
          {nodeName(entry, false)}。费用 {format(entry.node.cost ?? 0)}。
          {Array.from(
            entry.sent,
            ([id, count]) => "调用" + model.entries.get(id)!.node.name + " " + count + " 次",
          ).join("，")}
        </li>
      ))}
    </ul>
  );
}
const noGraphCalls: GraphCall[] = [];
const noGraphEdges: [string, string][] = [];
function graphMoney(n: number) {
  return "$" + n.toFixed(2);
}
function useGraphSize(fixed: number | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(756);
  const [reduced, setReduced] = useState(true);
  useLayoutEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media?.matches ?? false);
    update();
    media?.addEventListener("change", update);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(([entry]) => {
            if (entry?.contentRect.width) setWidth(entry.contentRect.width);
          });
    observer?.observe(ref.current!);
    return () => {
      observer?.disconnect();
      media?.removeEventListener("change", update);
    };
  }, []);
  const small = width < 520;
  const height =
    fixed ?? (small ? Math.max(385, width * 1.2) : Math.min(520, Math.max(360, width * 0.6)));
  return { ref, width, height, small, reduced };
}
function useGraphClock(now: number | undefined) {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    if (now !== undefined) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? clock;
}
function useGraphInteraction(
  model: GraphModel,
  onSelect: AgentGraphProps["onSelect"],
): GraphInteraction {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [buttons] = useState(() => new Map<string, HTMLButtonElement>());
  const dialogId = useId();
  function choose(node: GraphNode | null) {
    setSelected(node?.id ?? null);
    onSelect?.(node);
  }
  const removed = selected !== null && !model.entries.has(selected);
  if (removed) setSelected(null);
  useEffect(() => {
    if (selected === null) return;
    const root = buttons.get(selected)?.closest("[data-slot=agent-graph]");
    function dismiss(event: PointerEvent) {
      if (
        event.target instanceof Element &&
        root?.contains(event.target) &&
        event.target.closest("button,dialog")
      )
        return;
      setSelected(null);
      onSelect?.(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      buttons.get(selected!)?.focus({ preventScroll: true });
      setSelected(null);
      onSelect?.(null);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [selected, buttons, onSelect]);
  const active = selected ?? hovered ?? focused;
  const highlight = active !== null && model.entries.has(active) ? active : null;
  return { selected, highlight, buttons, dialogId, choose, hover, focus };
}
function Notices({ nodes, ui }: { nodes: readonly GraphNode[]; ui: GraphInteraction }) {
  const urgent = nodes.filter((n) => n.status === "waiting" || n.status === "error");
  return (
    <span aria-live="polite" className="flex flex-wrap gap-1">
      {urgent.map((node) => {
        const status = graphStates[node.status!];
        const Icon = status.icon!;
        return (
          <button
            key={node.id}
            type="button"
            aria-label={status.text + "：" + node.name}
            className={cn(
              graphButton,
              "bg-card px-1.5 py-0.5 shadow-xs hover:bg-muted",
              status.tone,
            )}
            onClick={() => ui.choose(ui.selected === node.id ? null : node)}
          >
            <Icon aria-hidden size={12} />
            {status.text}
          </button>
        );
      })}
    </span>
  );
}
interface GraphViewProps {
  nodes: readonly GraphNode[];
  ui: GraphInteraction;
  model: GraphModel;
  format: (n: number) => string;
}
function GraphBar({ nodes, ui, model, format, title }: GraphViewProps & { title: string }) {
  const agents = nodes.filter((n) => n.kind === "agent").length;
  const tools = nodes.filter((n) => n.kind === "tool").length;
  const cost = nodes.reduce((sum, n) => sum + (n.cost ?? 0), 0);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className="inline-flex items-center gap-2 text-[13px] leading-5 font-medium">
        <Waypoints aria-hidden size={14} className="text-(--graph-blue)" />
        {title}
      </span>
      <Notices nodes={nodes} ui={ui} />
      <span className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums text-muted-foreground">
        <span>{agents} 个智能体</span>
        <span>{tools} 个工具</span>
        <span>{model.total} 次/分</span>
        <span className="font-medium text-foreground">{format(cost)}</span>
      </span>
    </div>
  );
}
function GraphLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-1 py-2 text-[11px] text-muted-foreground">
      {graphLegend.map(([name, tone]) => (
        <span key={name} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "h-0.5 w-4 rounded-full bg-linear-to-r from-transparent to-current",
              tone,
            )}
          />
          {name}
        </span>
      ))}
    </div>
  );
}
interface GraphBoardProps extends GraphViewProps {
  calls: readonly GraphCall[];
  fixed: number | undefined;
}
function GraphBoard({ nodes, ui, model, calls, format, fixed }: GraphBoardProps) {
  const { ref, width, height, small, reduced } = useGraphSize(fixed);
  const points = graphLayout(nodes, model, width, height, small);
  const entry = ui.selected === null ? undefined : model.entries.get(ui.selected);
  const layout = { width, height, small, reduced };
  function close() {
    ui.choose(null);
    if (entry) ui.buttons.get(entry.node.id)?.focus({ preventScroll: true });
  }
  return (
    <div className="isolate overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border/50">
      <div ref={ref} className="relative" style={{ height }}>
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 h-1/4 w-1/5 -translate-1/2 rounded-full bg-(--graph-blue)/10 blur-2xl"
        />
        <GraphLinks
          model={model}
          points={points}
          highlight={ui.highlight}
          calls={calls}
          reduced={reduced}
        />
        <GraphNodes model={model} points={points} interaction={ui} {...layout} />
        {entry && (
          <GraphDetail
            key={entry.node.id}
            entry={entry}
            model={model}
            id={ui.dialogId}
            format={format}
            point={points.get(entry.node.id)!}
            close={close}
            {...layout}
          />
        )}
      </div>
      <GraphLegend />
    </div>
  );
}
export function AgentGraph({
  nodes,
  calls = noGraphCalls,
  edges = noGraphEdges,
  formatCost = graphMoney,
  title = "智能体关系图",
  now,
  height,
  heatWindow = 20000,
  onSelect,
  className,
  ...props
}: AgentGraphProps) {
  const clock = useGraphClock(now);
  const model = useMemo(
    () => graphModel(nodes, calls, edges, clock, heatWindow),
    [nodes, calls, edges, clock, heatWindow],
  );
  const ui = useGraphInteraction(model, onSelect);
  const view = { nodes, model, ui, format: formatCost };
  return (
    <section {...props} data-slot="agent-graph" className={cn(graphRoot, className)}>
      <GraphBar {...view} title={title} />
      <GraphBoard {...view} calls={calls} fixed={height} />
      <GraphDescription model={model} format={formatCost} />
    </section>
  );
}
