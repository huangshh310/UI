// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Folder, GitMerge, RotateCcw } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const rowHeight = 30;
export const pathColor = "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_242)]";
export const agentCheckpointsVariants =
  "@container box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-card pb-2.5 font-sans text-[13px] leading-5 text-card-foreground shadow-sm [&_*]:box-border";
export const checkpointButton =
  "group/checkpoint relative flex w-full min-w-0 items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 py-0 text-left font-sans text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

export const checkpointMotion = `
@keyframes ui-checkpoint-shine {from{background-position:100% 0}to{background-position:-100% 0}}
@keyframes ui-checkpoint-in {from{opacity:0;transform:translateY(-3px)}}
@keyframes ui-checkpoint-draw {from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:no-preference){
 [data-slot="agent-checkpoints"] li {animation:ui-checkpoint-in var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot="agent-checkpoints"] path[data-fork] {stroke-dasharray:1;animation:ui-checkpoint-draw var(--ui-duration-slow) var(--ui-ease-out)}
 [data-slot="agent-checkpoints"] [data-running] {
   background:linear-gradient(100deg,currentColor 35%,transparent 50%,currentColor 65%) 0 0/200% 100%;
   background-clip:text;-webkit-text-fill-color:transparent;
   animation:ui-checkpoint-shine calc(5 * var(--ui-duration-slow)) linear infinite;
 }
}`;
export interface Checkpoint {
  id: string;
  title: string;
  icon?: ReactNode;
  parent?: string;
  status?: "running" | "done" | "failed" | "stopped";
  at?: number;
  files?: number;
  cost?: number;
}

export interface AgentCheckpointsProps extends Omit<ComponentProps<"div">, "children"> {
  checkpoints: readonly Checkpoint[];
  head?: string;
  task?: string;
  onRewind?: (point: Checkpoint) => void;
  formatTime?: (ms: number) => string;
  formatCost?: (amount: number) => string;
}
const yAt = (node: CheckpointNode) => rowHeight * (node.index + 0.5);
const xAt = (node: CheckpointNode, spacing: number) => 15 + (node.attempt - 1) * spacing;

const connection = (node: CheckpointNode, parent: CheckpointNode, spacing: number) => {
  const x = xAt(parent, spacing);
  const y = yAt(parent);
  const target = xAt(node, spacing);
  if (!node.fork) return `M${x} ${y}V${yAt(node)}`;
  return `M${x} ${y}C${x} ${y + 13} ${target} ${y + 10} ${target} ${y + 24}V${yAt(node)}`;
};

const nodeStyle = (node: CheckpointNode, current: CheckpointNode | undefined) =>
  cn(
    "transition-colors duration-(--ui-duration-normal)",
    node.active ? "fill-current stroke-card" : "fill-card stroke-muted-foreground/40",
    node.active && node !== current && "fill-current/65",
  );

const CheckpointGraph = ({ history }: { history: CheckpointHistory }) => {
  const { nodes, attempts, current } = history;
  const width = 30 + Math.min(70, (attempts - 1) * 14);
  const height = nodes.length * rowHeight;
  const spacing = (width - 30) / Math.max(1, attempts - 1);
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none max-w-[22%] shrink-0 [&_path]:[vector-effect:non-scaling-stroke]",
        pathColor,
      )}
    >
      {nodes.map(
        (node) =>
          node.parent && (
            <path
              key={node.point.id}
              d={connection(node, node.parent, spacing)}
              data-fork={node.fork || undefined}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className={cn(
                "transition-colors duration-(--ui-duration-normal)",
                node.active ? "opacity-70" : "text-muted-foreground/30",
              )}
            />
          ),
      )}
      {nodes.map((node) => (
        <circle
          key={node.point.id}
          cx={xAt(node, spacing)}
          cy={yAt(node)}
          r={node === current ? 4.5 : 3.5}
          strokeWidth={1.5}
          className={nodeStyle(node, current)}
        />
      ))}
    </svg>
  );
};
interface CheckpointNode {
  point: Checkpoint;
  parent: CheckpointNode | undefined;
  index: number;
  attempt: number;
  fork: boolean;
  continued: boolean;
  active: boolean;
}

const markPath = (current: CheckpointNode | undefined) => {
  for (let node = current; node; node = node.parent) node.active = true;
};

const checkpointHistory = (points: readonly Checkpoint[], head: string | undefined) => {
  const nodes: CheckpointNode[] = [];
  const byId = new Map<string | undefined, CheckpointNode>();
  let attempts = 0;
  let cost: number | undefined;
  for (const point of points) {
    const parent = byId.get(point.parent);
    const fork = Boolean(parent?.continued);
    const attempt = parent && !fork ? parent.attempt : ++attempts;
    if (parent) parent.continued = true;
    const node = {
      point,
      parent,
      index: nodes.length,
      attempt,
      fork,
      continued: false,
      active: false,
    };
    nodes.push(node);
    byId.set(point.id, node);
    if (point.cost !== undefined) cost = (cost ?? 0) + point.cost;
  }
  const current = byId.get(head) ?? nodes.at(-1);
  markPath(current);
  return { nodes, current, attempts, cost };
};

type CheckpointHistory = ReturnType<typeof checkpointHistory>;
const statusText = { done: "已完成", running: "运行中", failed: "失败", stopped: "已停止" };
const rowLabel = (node: CheckpointNode, current: boolean) => {
  const { point, attempt, active } = node;
  const path = current ? "当前位置" : active ? "当前路径" : "历史分支";
  const status = point.status ?? "done";
  const state = status === "running" || status === "done" ? `${statusText[status]}，` : "";
  return `第 ${attempt} 次尝试，${state}${path}`;
};

const PointTitle = ({ node }: { node: CheckpointNode }) => {
  const { point, attempt, fork } = node;
  const failed = point.status === "failed";
  return (
    <>
      {point.icon && (
        <span
          aria-hidden="true"
          className={cn(
            "hidden size-[18px] shrink-0 place-items-center rounded-md border border-solid border-border bg-card shadow-xs @min-[300px]:grid [&_svg]:size-3",
            !node.active && "opacity-60",
          )}
        >
          {point.icon}
        </span>
      )}
      <span
        className="min-w-0 truncate"
        data-running={point.status === "running" || undefined}
        title={point.title}
      >
        {point.title}
      </span>
      {(failed || point.status === "stopped") && (
        <span
          className={cn(
            "shrink-0 rounded-md px-1.5 text-[10px] font-medium leading-4",
            failed ? "bg-destructive/5 text-destructive" : "bg-muted text-muted-foreground",
          )}
        >
          {failed ? "失败" : "已停止"}
        </span>
      )}
      {fork && (
        <span className="hidden shrink-0 rounded-md bg-muted/70 px-1.5 text-[10px] leading-4 text-muted-foreground @min-[340px]:inline">
          尝试 {attempt}
        </span>
      )}
    </>
  );
};

const PointMeta = ({
  point,
  canRewind,
  formatTime,
}: {
  point: Checkpoint;
  canRewind: boolean;
  formatTime: (ms: number) => string;
}) => (
  <span className="ml-auto grid shrink-0 items-center text-xs text-muted-foreground tabular-nums">
    <span
      className={cn(
        "col-start-1 row-start-1 flex items-center justify-end gap-3",
        canRewind &&
          "group-hover/checkpoint:opacity-0 group-focus-visible/checkpoint:opacity-0 [@media(hover:none)]:pr-7",
      )}
    >
      {point.files !== undefined && (
        <span className="hidden items-center gap-1 text-[11px] @min-[400px]:inline-flex">
          <Folder aria-hidden="true" className="size-2.5 fill-current" /> {point.files} 个文件
        </span>
      )}
      {point.at !== undefined && <span className="min-w-9 text-right">{formatTime(point.at)}</span>}
    </span>
    {canRewind && (
      <span className="invisible col-start-1 row-start-1 inline-flex h-[22px] items-center justify-self-end gap-1 rounded-md border border-solid border-border bg-card px-2 font-medium text-foreground shadow-xs group-hover/checkpoint:visible group-focus-visible/checkpoint:visible [@media(hover:none)]:visible [@media(hover:none)]:px-1">
        <RotateCcw aria-hidden="true" className="size-3" />
        <span className="[@media(hover:none)]:sr-only">回退</span>
      </span>
    )}
  </span>
);

interface PointRowProps {
  node: CheckpointNode;
  current: boolean;
  tabbable: boolean;
  onRewind: ((point: Checkpoint) => void) | undefined;
  formatTime: (ms: number) => string;
  navigate: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  focus: (id: string) => void;
}

const PointRow = ({
  node,
  current,
  tabbable,
  onRewind,
  formatTime,
  navigate,
  focus,
}: PointRowProps) => {
  const { point, active } = node;
  const canRewind = !current && !!onRewind;
  const label = rowLabel(node, current);
  return (
    <li data-active={active} className="flex min-w-0 items-center" style={{ height: rowHeight }}>
      <button
        type="button"
        aria-current={current ? "step" : undefined}
        aria-disabled={!canRewind}
        className={cn(
          checkpointButton,
          "h-[26px] @max-[300px]:gap-1 @max-[300px]:px-0.5 @max-[300px]:text-xs",
          !active && "text-muted-foreground",
          canRewind
            ? "cursor-pointer hover:bg-muted/60 focus-visible:bg-muted/60"
            : "cursor-default",
        )}
        tabIndex={tabbable ? 0 : -1}
        onFocus={() => focus(point.id)}
        onKeyDown={(event) => navigate(event, node.index)}
        onClick={() => {
          if (canRewind) onRewind(point);
        }}
      >
        <PointTitle node={node} />
        <PointMeta point={point} canRewind={canRewind} formatTime={formatTime} />
        <span className="sr-only">{label}</span>
      </button>
    </li>
  );
};
const elapsed = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const dollars = (amount: number) => `$${amount.toFixed(2)}`;

const useCheckpointList = ({ nodes, current }: CheckpointHistory) => {
  const scroll = useRef<HTMLDivElement>(null);
  const [focused, focus] = useState<string>();
  const tabStop =
    focused !== undefined && nodes.some((node) => node.point.id === focused)
      ? focused
      : current?.point.id;
  const index = current?.index;
  useEffect(() => {
    const el = scroll.current;
    if (!el || index === undefined) return;
    const top = index * rowHeight;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + rowHeight > el.scrollTop + el.clientHeight)
      el.scrollTop = top + rowHeight - el.clientHeight;
  }, [index]);
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, from: number) => {
    let next = from;
    switch (event.key) {
      case "ArrowUp":
        next = Math.max(0, from - 1);
        break;
      case "ArrowDown":
        next = Math.min(nodes.length - 1, from + 1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = nodes.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    scroll.current?.querySelectorAll("button")[next]?.focus();
  };
  return { scroll, focus, tabStop, navigate };
};

interface HistoryListProps {
  history: CheckpointHistory;
  title: string;
  onRewind: AgentCheckpointsProps["onRewind"];
  formatTime: (ms: number) => string;
}
const HistoryList = ({ history, title, onRewind, formatTime }: HistoryListProps) => {
  const { scroll, focus, tabStop, navigate } = useCheckpointList(history);
  if (!history.current)
    return <p className="m-0 px-4 py-3 text-xs text-muted-foreground">暂无检查点</p>;
  return (
    <div
      ref={scroll}
      data-slot="checkpoint-scroll"
      className="mx-1.5 overflow-y-auto overscroll-contain"
      style={{ maxHeight: rowHeight * 14 }}
    >
      <div className="flex items-start">
        <CheckpointGraph history={history} />
        <ol aria-label={title} className="m-0 min-w-0 flex-1 list-none p-0">
          {history.nodes.map((node) => (
            <PointRow
              key={node.point.id}
              node={node}
              current={node === history.current}
              tabbable={tabStop === node.point.id}
              focus={focus}
              navigate={navigate}
              onRewind={onRewind}
              formatTime={formatTime}
            />
          ))}
        </ol>
      </div>
    </div>
  );
};

export const AgentCheckpoints = ({
  checkpoints,
  head,
  title = "检查点",
  task,
  onRewind,
  formatTime = elapsed,
  formatCost = dollars,
  className,
  ...props
}: AgentCheckpointsProps) => {
  const history = useMemo(() => checkpointHistory(checkpoints, head), [checkpoints, head]);
  const { attempts, cost } = history;
  return (
    <div
      data-slot="agent-checkpoints"
      className={cn(agentCheckpointsVariants, className)}
      {...props}
    >
      <div className="flex min-h-[38px] items-center gap-1 px-2 pt-1 @min-[300px]:gap-2 @min-[300px]:px-4">
        <GitMerge
          aria-hidden="true"
          className="hidden size-3.5 shrink-0 rotate-180 text-muted-foreground @min-[300px]:block"
        />
        <span className="min-w-0 truncate font-semibold" title={title}>
          {title}
        </span>
        {task && (
          <span
            className="hidden min-w-0 truncate text-muted-foreground @min-[380px]:inline"
            title={task}
          >
            {task}
          </span>
        )}
        <output
          aria-live="polite"
          className="ml-auto text-right text-[11px] leading-4 text-muted-foreground tabular-nums @min-[340px]:shrink-0 @min-[420px]:text-xs"
        >
          {`${checkpoints.length} 个检查点`}
          {attempts > 1 && ` · ${attempts} 次尝试`}
          {cost !== undefined && ` · ${formatCost(cost)}`}
        </output>
      </div>
      <HistoryList history={history} title={title} onRewind={onRewind} formatTime={formatTime} />
      <style>{checkpointMotion}</style>
    </div>
  );
};
