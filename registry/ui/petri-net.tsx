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
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Check, CircleCheck, CircleDashed, CircleDot, Pause, Play, RotateCw } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

export const petriSurfaces = {
  clean: {
    root: "rounded-2xl bg-card ring-1 ring-border",
    heading: "font-medium",
    control: "rounded-lg",
    board: "rounded-b-2xl",
    step: "rounded-2xl bg-card shadow-xs ring-1 ring-border",
    label: "font-medium",
    badge: "",
    action: "rounded-lg",
  },
  classic: {
    root: "rounded-3xl bg-muted px-1 pb-1",
    heading: "font-semibold",
    control: "rounded-full shadow-xs ring-1 ring-border",
    board: "rounded-2xl bg-card shadow-sm ring-1 ring-border",
    step: "rounded-xl bg-muted/60 ring-1 ring-border ring-inset",
    label: "font-semibold",
    badge: "rounded-full bg-current/5 px-1.5 font-semibold",
    action: "rounded-full",
  },
};

export const petriStates = {
  waiting: { label: "等待输入", tone: "text-muted-foreground" },
  ready: { label: "可触发", tone: "text-trail-strong" },
  approval: { label: "等待审批", tone: "text-warning" },
  starting: { label: "启动中", tone: "text-trail-strong" },
  working: { label: "工作中", tone: "text-trail-strong" },
  sending: { label: "交付中", tone: "text-trail-strong" },
  done: { label: "已完成", tone: "text-success" },
};

export const petriAgentColors = [
  "text-context-tool",
  "text-context-user",
  "text-context-file",
  "text-trail",
  "text-context-tools",
  "text-kept",
];

export const petriMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-petri-token {
    from { offset-distance: 0%; }
    to { offset-distance: 100%; }
  }
  @keyframes matt-petri-work {
    from { transform: translateX(-100%); }
    to { transform: translateX(100%); }
  }
  [data-slot="petri-flow"] {
    animation: matt-petri-token var(--ui-petri-pace) ease-in-out both;
  }
  [data-slot="petri-work"] {
    animation: matt-petri-work calc(2 * var(--ui-petri-pace)) ease-in-out both;
  }
  [data-slot="petri-net"][data-paused="true"] :is([data-slot="petri-flow"], [data-slot="petri-work"]) {
    animation-play-state: paused;
  }
}`;
export type PetriNetSurface = "clean" | "classic";

export type PetriStatus =
  "waiting" | "ready" | "approval" | "starting" | "working" | "sending" | "done";

interface PetriNode {
  id: string;
  label: string;
  /** 网格坐标允许小数。 */
  col: number;
  row: number;
}

export interface PetriPlace extends PetriNode {
  tokens?: number;
  kind?: "end";
}

export interface PetriTransition extends PetriNode {
  /** 每条输入弧消耗一枚令牌。 */
  inputs: readonly string[];
  /** 完成后向每条输出弧交付一枚令牌。 */
  outputs: readonly string[];
  agent?: { id: string; name: string; color?: string };
  person?: { name: string; photo?: string };
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有工作流定义转换 */
export interface PetriNetData {
  /** 可选流程名称（未传 title 时作为标题） */
  name?: string;
  places: readonly PetriPlace[];
  transitions: readonly PetriTransition[];
  /** 自动触发顺序，嵌套数组表示并行组。省略时手动触发。 */
  run?: readonly (string | readonly string[])[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PetriNetLabels extends DataStateLabels {
  title: string;
  play: string;
  pause: string;
  reset: string;
  tokens: string;
  fired: string;
  boardAria: string;
  placeTitle: (label: string, count: number) => string;
  defaultActor: string;
  inputsProgress: (ready: number, total: number) => string;
  inputsLabel: string;
  outputsLabel: string;
  none: string;
  inputReady: string;
  inputPending: string;
  approve: string;
  trigger: string;
  status: Record<PetriStatus, string>;
  announcePaused: string;
  announceCompleted: (label: string) => string;
  announceWorking: (label: string) => string;
  announceWaitingApproval: (label: string, person: string) => string;
}

export interface PetriNetBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 流程标题；缺省时回退到 data.name 或 labels.title */
  title?: ReactNode;
  /** 自动演示结束后重新开始，默认开启 */
  loop?: boolean;
  /** 收取、交付令牌各需的毫秒数，默认 650，工作阶段耗时为两倍 */
  pace?: number;
  /** 受控暂停状态 */
  paused?: boolean;
  /** 非受控初始暂停状态，默认 false */
  defaultPaused?: boolean;
  /** 暂停/继续状态变化回调 */
  onPausedChange?: (paused: boolean) => void;
  /** 成功取得输入令牌时调用；未提供时详情浮层不渲染手动批准/触发动作按钮 */
  onFire?: (transitionId: string) => void;
  /** 点击重置按钮时回调 */
  onReset?: () => void;
  /** 覆盖智能体未指定 color 时循环使用的色板（CSS 颜色值） */
  palette?: readonly string[];
  surface?: PetriNetSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<Omit<PetriNetLabels, "status">> & {
    status?: Partial<Record<PetriStatus, string>>;
  };
}

export type PetriNetProps<TSource = PetriNetData> = PetriNetBaseProps &
  DataSourceProps<PetriNetData, TSource>;
interface PetriBoardProps {
  layout: PetriLayout;
  state: PetriState;
  steps: Map<string, PetriStepModel>;
  surface: PetriSurface;
  labels: PetriNetLabels;
  dispatch: Dispatch<PetriAction>;
  pace: number;
  allowManualFire: boolean;
}

function PetriArcs({
  layout,
  state,
  surface,
}: Pick<PetriBoardProps, "layout" | "state" | "surface">) {
  const arrow = useId();
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full fill-none text-foreground/20">
      <defs>
        <marker id={arrow} markerWidth="4" markerHeight="5" refX="3" refY="2.5" orient="auto">
          <path d="M0 0 L4 2.5 L0 5 Z" fill="currentColor" />
        </marker>
      </defs>
      {layout.arcs.map(({ step, path, phase, place }) => {
        const moving = state.active.get(step) === phase;
        return (
          <g key={`${phase}-${step.length}-${step}-${place}`}>
            <path
              d={path}
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray={surface === "classic" ? "4 3" : undefined}
              markerEnd={`url(#${arrow})`}
              className={moving ? "text-trail/65" : undefined}
            />
            {moving && (
              <rect
                data-slot="petri-flow"
                width="5"
                height="5"
                rx="1"
                className="fill-trail-strong"
                style={{ offsetPath: `path('${path}')`, offsetDistance: "50%" }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function PetriTokens({ count }: { count: number }) {
  if (count > 4) return <span className="text-[12px] font-medium tabular-nums">{count}</span>;
  return (
    <span
      style={{ color: "var(--ui-pn-token, currentColor)" }}
      className="flex max-w-[13px] flex-wrap justify-center gap-[3px]"
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="size-[5px] shrink-0 bg-current" />
      ))}
    </span>
  );
}

interface PetriPlaceProps {
  place: PetriPlace;
  count: number;
  center: PetriPoint;
  labels: PetriNetLabels;
}

function PetriPlaceNode({ place, count, center, labels }: PetriPlaceProps) {
  const title = labels.placeTitle(place.label, count);
  return (
    <figure
      title={title}
      aria-label={title}
      data-slot="petri-place"
      style={{ left: center.x, top: center.y }}
      className="absolute m-0 flex size-[28px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-card text-foreground shadow-xs ring-1 ring-border"
    >
      {place.kind === "end" ? (
        <span
          className={cn(
            "flex size-[20px] items-center justify-center rounded-full ring-1 ring-inset",
            count > 0 ? "bg-kept/10 text-success ring-kept/40" : "ring-border",
          )}
        >
          {count > 0 && <Check aria-hidden="true" className="size-3.5 stroke-[2.5]" />}
        </span>
      ) : (
        <PetriTokens count={count} />
      )}
      <figcaption className="absolute top-[34px] max-w-[88px] truncate text-center text-[12px] leading-4 text-muted-foreground">
        {place.label}
      </figcaption>
    </figure>
  );
}

// 缩放整个坐标系，保持文字、圆形库所、连线和点击区域同步。低于 62% 改用横向滚动。
function usePetriZoom(width: number) {
  return useCallback(
    (board: HTMLDivElement | null) => {
      const viewport = board?.parentElement;
      if (!board || !viewport || !width) return;
      const fit = () => {
        const scale = Math.min(1, Math.max(0.62, viewport.clientWidth / width));
        board.style.zoom = String(scale);
      };
      fit();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(fit);
      observer.observe(viewport);
      return () => observer.disconnect();
    },
    [width],
  );
}

function PetriBoard(props: PetriBoardProps) {
  const { layout, steps, state, surface, labels, pace, dispatch, allowManualFire } = props;
  const fit = usePetriZoom(layout.width);
  const style = { width: layout.width, height: layout.height, "--ui-petri-pace": `${pace}ms` };
  if (!layout.width) {
    return <p className="m-0 p-5 text-center text-muted-foreground">{labels.empty}</p>;
  }
  return (
    <fieldset
      data-slot="petri-board"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏时键盘用户需横向滚动画布
      tabIndex={0}
      aria-label={labels.boardAria}
      className={cn(
        "m-0 min-w-0 overflow-x-auto overscroll-x-contain border-0 p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        petriSurfaces[surface].board,
      )}
    >
      <div className="relative mx-auto" style={style as CSSProperties} ref={fit}>
        <PetriArcs layout={layout} state={state} surface={surface} />
        {Array.from(layout.byId, ([id, place]) => (
          <PetriPlaceNode
            key={id}
            center={layout.center(place)}
            place={place}
            count={state.tokens.get(id) ?? 0}
            labels={labels}
          />
        ))}
        {Array.from(steps, ([id, step]) => (
          <PetriStep
            key={id}
            step={step}
            surface={surface}
            layout={layout}
            state={state}
            labels={labels}
            onStart={allowManualFire ? () => dispatch({ type: "start", step }) : undefined}
          />
        ))}
      </div>
    </fieldset>
  );
}
interface PetriClockProps {
  duration: number;
  paused: boolean;
  onElapsed: () => void;
}

// 时钟按阶段挂载，暂停时保留已经过的时间，其他分支更新不会重启当前计时。
function PetriClock({ duration, paused, onElapsed }: PetriClockProps) {
  const elapsed = useRef(0);
  const notify = useRef(onElapsed);
  useEffect(() => {
    notify.current = onElapsed;
  }, [onElapsed]);
  useEffect(() => {
    if (paused) return;
    const start = performance.now();
    const handle = setTimeout(() => notify.current(), Math.max(0, duration - elapsed.current));
    return () => {
      clearTimeout(handle);
      elapsed.current += performance.now() - start;
    };
  }, [duration, paused]);
  return null;
}

interface PetriClocksProps {
  state: PetriState;
  initial: PetriState;
  steps: Map<string, PetriStepModel>;
  dispatch: Dispatch<PetriAction>;
  paused: boolean;
  pace: number;
  loop: boolean;
  onFire?: (id: string) => void;
}

function PetriClocks(props: PetriClocksProps) {
  const { state, initial, steps, dispatch, paused, pace, loop, onFire } = props;
  const { active, queue } = state;
  const previous = useRef(initial.active);
  useEffect(() => {
    for (const id of active.keys()) {
      if (!previous.current.has(id)) onFire?.(id);
    }
    previous.current = active;
  }, [active, onFire]);

  if (!active.size && !queue.length && initial.queue.length && loop) {
    return (
      <PetriClock
        duration={pace * 3}
        paused={paused}
        onElapsed={() => dispatch({ type: "reset", initial })}
      />
    );
  }
  return (
    <>
      {Array.from(active, ([id, phase]) => (
        <PetriClock
          key={`${phase}-${id}`}
          duration={phase === "working" ? pace * 2 : pace}
          paused={paused}
          onElapsed={() => dispatch({ type: "advance", step: steps.get(id)! })}
        />
      ))}
      {Array.from(new Set(queue[0]), (id) => {
        const step = steps.get(id)!;
        if (active.has(id) || petriReadyCount(step, state) < step.inputs.length) return null;
        return (
          <PetriClock
            key={id}
            duration={step.person ? pace * 3 : pace}
            paused={paused}
            onElapsed={() => dispatch({ type: "start", step })}
          />
        );
      })}
    </>
  );
}
interface PetriControlsProps {
  state: PetriState;
  initial: PetriState;
  paused: boolean;
  surface: PetriSurface;
  labels: PetriNetLabels;
  loop: boolean;
  onTogglePause: () => void;
  onReset: () => void;
}

function PetriControls(props: PetriControlsProps) {
  const { state, initial, paused, surface, labels, loop, onTogglePause, onReset } = props;
  const playLabel = paused ? labels.play : labels.pause;
  const PlayIcon = paused ? Play : Pause;
  const playable = state.queue.length > 0 || state.active.size > 0 || loop;
  const control = cn(
    "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/10 pointer-coarse:size-11",
    petriSurfaces[surface].control,
  );
  return (
    <div className="flex items-center gap-0.5">
      {initial.queue.length > 0 && playable && (
        <button
          type="button"
          title={playLabel}
          aria-label={playLabel}
          className={control}
          onClick={onTogglePause}
        >
          <PlayIcon aria-hidden="true" className="size-3 fill-current" />
        </button>
      )}
      <button
        type="button"
        title={labels.reset}
        aria-label={labels.reset}
        className={control}
        onClick={onReset}
      >
        <RotateCw aria-hidden="true" className="size-3" />
      </button>
    </div>
  );
}

function PetriCounters({
  state,
  steps,
  labels,
}: {
  state: PetriState;
  steps: Map<string, PetriStepModel>;
  labels: PetriNetLabels;
}) {
  let total = 0;
  for (const count of state.tokens.values()) total += count;
  for (const [id, phase] of state.active) {
    const step = steps.get(id)!;
    total += phase === "sending" ? step.outputs.length : step.inputs.length;
  }
  return (
    <div className="flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground tabular-nums">
      <span className="inline-flex items-center gap-1.5">
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-current">
          <path d="M4 1h4v4H4zM1 7h4v4H1zM7 7h4v4H7z" />
        </svg>
        <span className="font-medium text-foreground">{total}</span>
        {labels.tokens}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <CircleCheck aria-hidden="true" className="size-3.5" />
        <span className="font-medium text-foreground">
          {state.done.size}/{steps.size}
        </span>
        {labels.fired}
      </span>
    </div>
  );
}

function PetriTitle({
  headingId,
  title,
  surface,
}: {
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
}) {
  return (
    <h2
      id={headingId}
      title={typeof title === "string" ? title : undefined}
      className={cn(
        "m-0 flex min-w-0 flex-1 items-center gap-2 text-[13.5px] leading-5 @max-[460px]:flex-none @max-[460px]:basis-full",
        petriSurfaces[surface].heading,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5 shrink-0 fill-trail">
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={(i % 3) * 5}
            y={Math.floor(i / 3) * 5}
            width="3.5"
            height="3.5"
            opacity={0.3 + i * 0.085}
          />
        ))}
      </svg>
      <span className="truncate">{title}</span>
    </h2>
  );
}

function petriAnnouncement(
  state: PetriState,
  paused: boolean,
  steps: Map<string, PetriStepModel>,
  labels: PetriNetLabels,
) {
  const messages: string[] = [];
  if (paused) messages.push(labels.announcePaused);
  if (state.last !== undefined)
    messages.push(labels.announceCompleted(steps.get(state.last)!.label));
  for (const step of steps.values()) {
    if (state.active.has(step.id)) messages.push(labels.announceWorking(step.label));
    else if (step.person && petriReadyCount(step, state) === step.inputs.length) {
      messages.push(labels.announceWaitingApproval(step.label, step.person.name));
    }
  }
  return messages.join("，");
}
const petriCardWidth = 170;
const petriCardHeight = 94;
const columnPitch = 130;
const rowPitch = 116;

interface PetriPoint {
  x: number;
  y: number;
}

interface PetriArc {
  step: string;
  path: string;
  phase: "starting" | "sending";
  place: string;
}

interface PetriLayout {
  width: number;
  height: number;
  center: (node: PetriPlace | PetriTransition) => PetriPoint;
  byId: Map<string, PetriPlace>;
  arcs: PetriArc[];
}

function petriBend(from: PetriPoint, to: PetriPoint) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (!dy || !dx) return `M${from.x} ${from.y} L${to.x} ${to.y}`;
  const mid = (from.x + to.x) / 2;
  const radius = Math.min(8, Math.abs(dx / 2), Math.abs(dy / 2));
  const rx = radius * Math.sign(dx);
  const ry = radius * Math.sign(dy);
  return `M${from.x} ${from.y} H${mid - rx} Q${mid} ${from.y} ${mid} ${from.y + ry} V${to.y - ry} Q${mid} ${to.y} ${mid + rx} ${to.y} H${to.x}`;
}

function petriDetour(from: PetriPoint, to: PetriPoint, y: number, offset: number) {
  const lane = y + (offset > 0 ? 1 : -1) * (rowPitch / 2);
  const inset = Math.sign(to.x - from.x) * 10;
  return `M${from.x} ${from.y} h${inset} V${lane} H${to.x - inset} V${to.y} H${to.x}`;
}

function petriPath(place: PetriPoint, step: PetriPoint, input: boolean, paired: boolean) {
  const dx = step.x - place.x;
  const dy = step.y - place.y;
  const offset = paired ? (input ? -7 : 7) : 0;
  const side = Math.sign(dx);
  const vertical = Math.abs(dx) < petriCardWidth / 2 + 20;
  const placeEdge = vertical
    ? { x: place.x + offset, y: place.y + (dy > 0 ? 40 : -18) }
    : { x: place.x + side * 18, y: place.y + offset };
  const stepEdge = vertical
    ? { x: step.x + offset, y: step.y - Math.sign(dy) * (petriCardHeight / 2 + 5) }
    : { x: step.x - side * (petriCardWidth / 2 + 5), y: step.y + offset };
  const from = input ? placeEdge : stepEdge;
  const to = input ? stepEdge : placeEdge;
  // 跨列的回边沿行间空隙绕过中间的步骤卡片。
  if (!dy && Math.abs(dx) > columnPitch) {
    return petriDetour(from, to, place.y, offset);
  }
  return petriBend(from, to);
}

function petriArcs(
  transitions: readonly PetriTransition[],
  places: Map<string, PetriPlace>,
  center: (point: PetriPlace | PetriTransition) => PetriPoint,
) {
  const arcs: PetriArc[] = [];
  for (const step of transitions) {
    const inputs = new Set(step.inputs);
    const outputs = new Set(step.outputs);
    const connect = (id: string, input: boolean) => {
      const place = places.get(id);
      if (!place) return;
      const paired = inputs.has(id) && outputs.has(id);
      arcs.push({
        step: step.id,
        place: id,
        path: petriPath(center(place), center(step), input, paired),
        phase: input ? "starting" : "sending",
      });
    };
    for (const id of inputs) connect(id, true);
    for (const id of outputs) connect(id, false);
  }
  return arcs;
}

function buildPetriLayout(
  places: readonly PetriPlace[],
  transitions: readonly PetriTransition[],
): PetriLayout {
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  const include = (node: PetriPlace | PetriTransition, halfWidth: number) => {
    left = Math.min(left, node.col * columnPitch - halfWidth);
    right = Math.max(right, node.col * columnPitch + halfWidth);
    top = Math.min(top, node.row * rowPitch - 64);
    bottom = Math.max(bottom, node.row * rowPitch + 64);
  };
  for (const place of places) include(place, 48);
  for (const step of transitions) include(step, petriCardWidth / 2 + 12);
  const center = (node: PetriPlace | PetriTransition) => ({
    x: node.col * columnPitch - left,
    y: node.row * rowPitch - top,
  });
  const byId = new Map(places.map((place) => [place.id, place]));
  return {
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
    center,
    byId,
    arcs: petriArcs(transitions, byId, center),
  };
}
type PetriPhase = "starting" | "working" | "sending";
type PetriSurface = PetriNetSurface;

const DEFAULT_PETRI_NET_LABELS: PetriNetLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无库所或步骤",
  title: "流程网",
  play: "继续",
  pause: "暂停",
  reset: "重置",
  tokens: "令牌",
  fired: "已触发",
  boardAria: "库所与步骤",
  placeTitle: (label, count) => `${label}，${count} 枚令牌`,
  defaultActor: "自动任务",
  inputsProgress: (ready, total) => `${ready}/${total} 输入`,
  inputsLabel: "输入",
  outputsLabel: "输出",
  none: "无",
  inputReady: "已就绪",
  inputPending: "未就绪",
  approve: "批准",
  trigger: "触发",
  status: {
    waiting: petriStates.waiting.label,
    ready: petriStates.ready.label,
    approval: petriStates.approval.label,
    starting: petriStates.starting.label,
    working: petriStates.working.label,
    sending: petriStates.sending.label,
    done: petriStates.done.label,
  },
  announcePaused: "已暂停",
  announceCompleted: (label) => `${label}已完成`,
  announceWorking: (label) => `${label}工作中`,
  announceWaitingApproval: (label, person) => `${label}等待${person}审批`,
};

function mergePetriLabels(overrides: PetriNetBaseProps["labels"]): PetriNetLabels {
  if (!overrides) return DEFAULT_PETRI_NET_LABELS;
  return {
    ...DEFAULT_PETRI_NET_LABELS,
    ...overrides,
    status: { ...DEFAULT_PETRI_NET_LABELS.status, ...overrides.status },
  };
}

interface PetriState {
  tokens: Map<string, number>;
  active: Map<string, PetriPhase>;
  done: Set<string>;
  queue: string[][];
  paused: boolean;
  round: number;
  last?: string;
}

type PetriAction =
  | { type: "toggle" }
  | { type: "reset"; initial: PetriState }
  | { type: "start" | "advance"; step: PetriTransition };

function initialPetriState(
  { places, transitions, run }: Pick<PetriNetData, "places" | "transitions" | "run">,
  defaultPaused = false,
): PetriState {
  const ids = new Set(transitions.map((step) => step.id));
  const queue: string[][] = [];
  for (const entry of run ?? []) {
    const batch = typeof entry === "string" ? [entry] : entry;
    const known = batch.filter((id) => ids.has(id));
    if (known.length) queue.push(known);
  }
  return {
    tokens: new Map(places.map((place) => [place.id, Math.max(0, Math.floor(place.tokens ?? 0))])),
    active: new Map(),
    done: new Set(),
    queue,
    paused: defaultPaused,
    round: 0,
  };
}

interface PetriStepModel extends PetriTransition {
  colorClass: string;
  paletteColor?: string;
  required: number[];
}

function buildPetriSteps(transitions: readonly PetriTransition[], palette?: readonly string[]) {
  const steps = new Map<string, PetriStepModel>();
  const agentOrder = new Map<string, number>();
  for (const step of transitions) {
    const agent = step.agent?.id;
    if (agent && !agentOrder.has(agent)) agentOrder.set(agent, agentOrder.size);
    const idx = agent ? agentOrder.get(agent) : undefined;
    // 同一库所可以有多条弧，第 n 条弧需要第 n 枚令牌。
    const counts = new Map<string, number>();
    const required = step.inputs.map((id) => {
      const weight = (counts.get(id) ?? 0) + 1;
      counts.set(id, weight);
      return weight;
    });
    const paletteColor =
      idx !== undefined && palette && palette.length > 0
        ? palette[idx % palette.length]
        : undefined;
    const colorClass =
      idx !== undefined
        ? petriAgentColors[idx % petriAgentColors.length]!
        : "text-muted-foreground";
    steps.set(step.id, { ...step, colorClass, paletteColor, required });
  }
  return steps;
}

function petriInputReady(step: PetriStepModel, index: number, state: PetriState) {
  return (state.tokens.get(step.inputs[index]!) ?? 0) >= step.required[index]!;
}

function petriReadyCount(step: PetriStepModel, state: PetriState) {
  let ready = 0;
  for (let index = 0; index < step.inputs.length; index++) {
    if (petriInputReady(step, index, state)) ready++;
  }
  return ready;
}

function petriStatus(step: PetriTransition, state: PetriState, ready: number): PetriStatus {
  const phase = state.active.get(step.id);
  if (phase) return phase;
  if (ready === step.inputs.length) return step.person ? "approval" : "ready";
  return state.done.has(step.id) ? "done" : "waiting";
}

// 手动执行计划中的步骤也计入该轮进度，只抵扣一次，以支持环路。
function claimPetriStep(queue: string[][], id: string) {
  const group = queue.findIndex((batch) => batch.includes(id));
  if (group < 0) return queue;
  const next = queue.slice();
  const batch = queue[group]!.slice();
  batch.splice(batch.indexOf(id), 1);
  next[group] = batch;
  return next;
}

function startPetriStep(state: PetriState, step: PetriTransition): PetriState {
  // 点击和定时任务走同一个原子检查，避免两个并行步骤重复取走最后一枚令牌。
  if (state.active.has(step.id)) return state;
  const tokens = new Map(state.tokens);
  for (const id of step.inputs) {
    const count = tokens.get(id);
    if (!count) return state;
    tokens.set(id, count - 1);
  }
  return {
    ...state,
    tokens,
    active: new Map(state.active).set(step.id, "starting"),
    queue: claimPetriStep(state.queue, step.id),
    last: undefined,
  };
}

function advancePetriStep(state: PetriState, step: PetriTransition): PetriState {
  const phase = state.active.get(step.id);
  if (!phase) return state;
  const active = new Map(state.active);
  if (phase !== "sending") {
    active.set(step.id, phase === "starting" ? "working" : "sending");
    return { ...state, active };
  }
  active.delete(step.id);
  const tokens = new Map(state.tokens);
  for (const id of step.outputs) {
    const count = tokens.get(id);
    if (count !== undefined) tokens.set(id, count + 1);
  }
  let queue = state.queue;
  if (!active.size && queue[0]?.length === 0) {
    const next = queue.findIndex((batch) => batch.length > 0);
    queue = next < 0 ? [] : queue.slice(next);
  }
  return { ...state, active, tokens, done: new Set(state.done).add(step.id), queue, last: step.id };
}

function petriReducer(state: PetriState, action: PetriAction): PetriState {
  switch (action.type) {
    case "reset":
      return { ...action.initial, round: state.round + 1, paused: state.paused };
    case "toggle":
      return { ...state, paused: !state.paused };
    case "start":
      return startPetriStep(state, action.step);
    case "advance":
      return advancePetriStep(state, action.step);
  }
}
interface PetriStepProps {
  step: PetriStepModel;
  layout: PetriLayout;
  state: PetriState;
  surface: PetriSurface;
  labels: PetriNetLabels;
  onStart?: () => void;
}

function PetriPixels({ id }: { id: string }) {
  let bits = 0;
  for (const char of id) bits = (bits * 31 + char.charCodeAt(0)) | 0;
  return (
    <svg viewBox="0 0 11 11" className="size-3.5 fill-current" aria-hidden="true">
      {Array.from({ length: 9 }, (_, index) => {
        const col = index % 3;
        const row = Math.floor(index / 3);
        const mask = 1 << (2 * row + (col % 2));
        if (index !== 4 && index !== 6 && index !== 8 && !(bits & mask)) return null;
        return <rect key={index} x={4 * col} y={4 * row} width="3" height="3" rx="0.5" />;
      })}
    </svg>
  );
}

function PetriActorGlyph({ step }: { step: PetriStepModel }) {
  if (step.person?.photo) {
    return <img alt="" src={step.person.photo} className="block size-full object-cover" />;
  }
  if (step.person) return <>{Array.from(step.person.name)[0]}</>;
  return <PetriPixels id={step.agent?.id ?? step.id} />;
}

function PetriActor({ step, large }: { step: PetriStepModel; large: boolean }) {
  const actorColor = step.person ? undefined : (step.agent?.color ?? step.paletteColor);
  return (
    <span
      aria-hidden="true"
      style={{ color: actorColor }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden bg-current/10 font-medium",
        large ? "size-7 rounded-lg" : "size-5 rounded-md",
        step.person ? "rounded-full text-warning" : step.colorClass,
      )}
    >
      <PetriActorGlyph step={step} />
    </span>
  );
}

function PetriProgress({ ready, total, label }: { ready: number; total: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 -rotate-90 fill-none">
        <circle cx="6" cy="6" r="4.5" stroke="currentColor" opacity="0.25" strokeWidth="1.3" />
        <circle
          cx="6"
          cy="6"
          r="4.5"
          stroke="currentColor"
          strokeWidth="1.3"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={total ? 1 - ready / total : 0}
        />
      </svg>
      {label}
    </span>
  );
}

function PetriStepInfo({ step, layout, state, labels }: PetriStepProps) {
  return (
    <dl className="m-0 grid grid-cols-[44px_minmax(0,1fr)] gap-2 rounded-lg bg-muted/65 p-2.5 text-[12px] leading-4 ring-1 ring-border ring-inset">
      <dt className="text-muted-foreground">{labels.inputsLabel}</dt>
      <dd className="m-0 flex min-w-0 flex-col gap-1">
        {step.inputs.length === 0 && labels.none}
        {step.inputs.map((id, index) => {
          const ready = petriInputReady(step, index, state);
          const Icon = ready ? CircleDot : CircleDashed;
          return (
            <span
              key={`${index}-${id}`}
              className={cn("flex items-start gap-1.5", !ready && "text-muted-foreground")}
            >
              <Icon aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
              <span className="sr-only">{ready ? labels.inputReady : labels.inputPending}</span>
              <span>{layout.byId.get(id)?.label ?? id}</span>
            </span>
          );
        })}
      </dd>
      <dt className="text-muted-foreground">{labels.outputsLabel}</dt>
      <dd className="m-0 flex min-w-0 flex-col gap-1">
        {step.outputs.length === 0 && labels.none}
        {step.outputs.map((id, index) => (
          <span key={`${index}-${id}`}>{layout.byId.get(id)?.label ?? id}</span>
        ))}
      </dd>
    </dl>
  );
}

function PetriDetails(props: PetriStepProps & { status: PetriStatus; actor: string }) {
  const { step, actor, status, onStart, surface, labels } = props;
  const badgeTone = petriStates[status].tone;
  const badgeLabel = labels.status[status];
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner sideOffset={9} collisionPadding={12} className="z-(--ui-z-popover)">
        <BasePopover.Popup
          data-slot="petri-details"
          className="box-border flex max-h-[var(--available-height)] w-[280px] max-w-[calc(100vw-24px)] flex-col gap-2.5 overflow-y-auto rounded-2xl bg-popover p-3 font-sans text-[13px] leading-4 wrap-anywhere text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <div className="flex items-center gap-2.5">
            <PetriActor step={step} large />
            <div className="min-w-0 flex-1">
              <BasePopover.Title className="m-0 text-[13px] font-medium">
                {step.label}
              </BasePopover.Title>
              <span className="text-[12px] text-muted-foreground">{actor}</span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-md bg-current/10 px-1.5 py-0.5 text-[11px]",
                badgeTone,
              )}
            >
              {badgeLabel}
            </span>
          </div>
          <PetriStepInfo {...props} />
          {onStart && (status === "approval" || status === "ready") && (
            <BasePopover.Close
              onClick={onStart}
              className={cn(
                "m-0 inline-flex min-h-8 cursor-pointer appearance-none items-center justify-center border-0 bg-foreground px-3 py-1.5 font-sans text-[12px] font-medium text-background outline-none hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/80 pointer-coarse:min-h-11",
                petriSurfaces[surface].action,
              )}
            >
              {step.person ? labels.approve : labels.trigger}
            </BasePopover.Close>
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

interface PetriFaceProps {
  step: PetriStepModel;
  surface: PetriSurface;
  status: PetriStatus;
  actor: string;
  ready: number;
  labels: PetriNetLabels;
}

function PetriFace({ step, surface, status, actor, ready, labels }: PetriFaceProps) {
  const badgeTone = petriStates[status].tone;
  const badgeLabel = labels.status[status];
  const styles = petriSurfaces[surface];
  return (
    <>
      {status === "working" && (
        <span
          aria-hidden="true"
          data-slot="petri-work"
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-trail/10 to-transparent"
        />
      )}
      <span className="flex min-w-0 items-center gap-2 text-[12px] leading-5 text-muted-foreground">
        <PetriActor step={step} large={false} />
        <span className="truncate">{actor}</span>
      </span>
      <span className={cn("truncate text-[14px] leading-5", styles.label)}>{step.label}</span>
      <span className="flex items-center justify-between text-[11.5px] leading-[17px]">
        <PetriProgress
          ready={ready}
          total={step.inputs.length}
          label={labels.inputsProgress(ready, step.inputs.length)}
        />
        {status === "waiting" ? (
          <span className="sr-only">{badgeLabel}</span>
        ) : (
          <span className={cn("inline-flex items-center gap-1", styles.badge, badgeTone)}>
            {status === "done" && <Check aria-hidden="true" className="size-2.5" />}
            {badgeLabel}
          </span>
        )}
      </span>
    </>
  );
}

function PetriStep(props: PetriStepProps) {
  const { layout, state, step, surface, labels } = props;
  const { x, y } = layout.center(step);
  const actor = step.person?.name ?? step.agent?.name ?? labels.defaultActor;
  const ready = petriReadyCount(step, state);
  const status = petriStatus(step, state, ready);
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        data-slot="petri-step"
        data-status={status}
        style={{ left: x, top: y, width: petriCardWidth, height: petriCardHeight }}
        className={cn(
          "absolute m-0 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none flex-col justify-between overflow-hidden border-0 px-3 py-3 text-left font-sans font-normal text-card-foreground outline-none hover:ring-input focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:shadow-none data-popup-open:ring-input",
          petriSurfaces[surface].step,
          status === "approval" && "bg-context-tools/10 ring-context-tools/50",
          status === "starting" && "bg-linear-to-r from-trail/10 to-transparent",
          status === "sending" && "bg-linear-to-l from-trail/10 to-transparent",
        )}
      >
        <PetriFace
          step={step}
          surface={surface}
          actor={actor}
          status={status}
          ready={state.active.has(step.id) ? step.inputs.length : ready}
          labels={labels}
        />
      </BasePopover.Trigger>
      <PetriDetails {...props} actor={actor} status={status} />
    </BasePopover.Root>
  );
}
const ROOT_BASE_CLASS =
  "@container relative mx-auto box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground shadow-sm [&_*]:box-border";
const HEADER_CLASS =
  "flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 pt-3.5 pb-2.5 @[460px]:px-4";

function extractSectionProps<TSource>(props: PetriNetProps<TSource>) {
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
    loop: _loop,
    pace: _pace,
    paused: _paused,
    defaultPaused: _defaultPaused,
    onPausedChange: _onPausedChange,
    onFire: _onFire,
    onReset: _onReset,
    palette: _palette,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface PetriSessionProps {
  props: PetriNetBaseProps;
  data: PetriNetData;
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
  labels: PetriNetLabels;
  sectionRest: Omit<ComponentProps<"section">, "children" | "title">;
}

function usePetriSessionState(props: PetriNetBaseProps, data: PetriNetData) {
  const [initial] = useState(() => initialPetriState(data, props.defaultPaused ?? false));
  const [state, dispatch]: [PetriState, Dispatch<PetriAction>] = useReducer(petriReducer, initial);
  const steps = useMemo(
    () => buildPetriSteps(data.transitions, props.palette),
    [data.transitions, props.palette],
  );
  const layout = useMemo(
    () => buildPetriLayout(data.places, data.transitions),
    [data.places, data.transitions],
  );
  const paused = props.paused ?? state.paused;
  const handleTogglePause = () => {
    if (props.paused === undefined) dispatch({ type: "toggle" });
    props.onPausedChange?.(!paused);
  };
  const handleReset = () => {
    dispatch({ type: "reset", initial });
    props.onReset?.();
  };
  return { initial, state, dispatch, steps, layout, paused, handleTogglePause, handleReset };
}

function PetriSessionHeader({
  headingId,
  title,
  surface,
  labels,
  loop,
  session,
}: {
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
  labels: PetriNetLabels;
  loop: boolean;
  session: ReturnType<typeof usePetriSessionState>;
}) {
  return (
    <header data-slot="petri-header" className={HEADER_CLASS}>
      <PetriTitle headingId={headingId} title={title} surface={surface} />
      <PetriCounters state={session.state} steps={session.steps} labels={labels} />
      <PetriControls
        state={session.state}
        initial={session.initial}
        paused={session.paused}
        surface={surface}
        labels={labels}
        loop={loop}
        onTogglePause={session.handleTogglePause}
        onReset={session.handleReset}
      />
    </header>
  );
}

function PetriSessionRuntime({
  session,
  pace,
  loop,
  labels,
  onFire,
}: {
  session: ReturnType<typeof usePetriSessionState>;
  pace: number;
  loop: boolean;
  labels: PetriNetLabels;
  onFire?: (id: string) => void;
}) {
  return (
    <>
      <PetriClocks
        key={session.state.round}
        state={session.state}
        initial={session.initial}
        steps={session.steps}
        dispatch={session.dispatch}
        paused={session.paused}
        pace={pace}
        loop={loop}
        onFire={onFire}
      />
      <output className="sr-only" aria-live="polite">
        {petriAnnouncement(session.state, session.paused, session.steps, labels)}
      </output>
    </>
  );
}

function PetriSession(p: PetriSessionProps) {
  const { props, data, headingId, title, surface, labels, sectionRest } = p;
  const pace = props.pace ?? 650;
  const loop = props.loop ?? true;
  const s = usePetriSessionState(props, data);

  return (
    <section
      aria-labelledby={headingId}
      data-slot="petri-net"
      data-surface={surface}
      data-status="success"
      data-paused={s.paused}
      className={cn(ROOT_BASE_CLASS, petriSurfaces[surface].root, props.className)}
      {...sectionRest}
    >
      <style>{petriMotion}</style>
      <PetriSessionHeader
        headingId={headingId}
        title={title}
        surface={surface}
        labels={labels}
        loop={loop}
        session={s}
      />
      <PetriBoard
        layout={s.layout}
        steps={s.steps}
        state={s.state}
        surface={surface}
        labels={labels}
        pace={pace}
        dispatch={s.dispatch}
        allowManualFire={Boolean(props.onFire)}
      />
      <PetriSessionRuntime
        session={s}
        pace={pace}
        loop={loop}
        labels={labels}
        onFire={props.onFire}
      />
    </section>
  );
}

function PetriStateShell({
  props,
  status,
  headingId,
  title,
  surface,
  labels,
  sectionRest,
}: {
  props: PetriNetBaseProps;
  status: DataStatus;
  headingId: string;
  title: ReactNode;
  surface: PetriSurface;
  labels: PetriNetLabels;
  sectionRest: Omit<ComponentProps<"section">, "children" | "title">;
}) {
  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="petri-net"
      data-surface={surface}
      data-status={status}
      className={cn(ROOT_BASE_CLASS, petriSurfaces[surface].root, props.className)}
      {...sectionRest}
    >
      <header data-slot="petri-header" className={HEADER_CLASS}>
        <PetriTitle headingId={headingId} title={title} surface={surface} />
      </header>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="px-4 py-6"
      />
    </section>
  );
}

function computeTopologyKey(data: PetriNetData | undefined): string {
  if (!data) return "empty";
  return JSON.stringify([
    data.places.map(({ id, tokens }) => [id, tokens]),
    data.transitions.map(({ id, inputs, outputs }) => [id, inputs, outputs]),
    data.run,
  ]);
}

export function PetriNet<TSource = PetriNetData>(props: PetriNetProps<TSource>) {
  const adapted = useAdaptedData(props);
  const isEmpty = !adapted || (adapted.places.length === 0 && adapted.transitions.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const surface = props.surface ?? "clean";
  const labels = useMemo(() => mergePetriLabels(props.labels), [props.labels]);
  const headingId = useId();
  const title = props.title ?? adapted?.name ?? labels.title;
  const sectionRest = extractSectionProps(props);
  const topoKey = useMemo(() => computeTopologyKey(adapted), [adapted]);

  if (status === "success" && adapted) {
    return (
      <PetriSession
        key={topoKey}
        props={props}
        data={adapted}
        headingId={headingId}
        title={title}
        surface={surface}
        labels={labels}
        sectionRest={sectionRest}
      />
    );
  }
  return (
    <PetriStateShell
      props={props}
      status={status}
      headingId={headingId}
      title={title}
      surface={surface}
      labels={labels}
      sectionRest={sectionRest}
    />
  );
}
