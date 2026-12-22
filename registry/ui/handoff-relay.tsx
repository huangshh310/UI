// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { ArrowRight, Pause, Play, RotateCcw, X } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const relayToneStyles: Record<
  RelayAgentTone,
  {
    fill: string;
    soft: string;
  }
> = {
  blue: {
    fill: "fill-trail-strong",
    soft: "bg-trail/12 ring-trail/25",
  },
  violet: {
    fill: "fill-info",
    soft: "bg-context-file/14 ring-context-file/26",
  },
  orange: {
    fill: "fill-commit-fix",
    soft: "bg-conflict/14 ring-conflict/28",
  },
  green: {
    fill: "fill-success",
    soft: "bg-kept/14 ring-kept/28",
  },
  rose: {
    fill: "fill-commit-release",
    soft: "bg-context-user/14 ring-context-user/26",
  },
};

export const relayStatusBadge: Record<RelayAgentStatus, { label: string; cls: string }> = {
  waiting: {
    label: "等待中",
    cls: "bg-muted text-muted-foreground ring-border",
  },
  working: {
    label: "执行中",
    cls: "bg-trail/14 text-trail-strong ring-trail/28",
  },
  done: {
    label: "已完成",
    cls: "bg-kept/16 text-success ring-kept/30",
  },
};

export const relayEndBadge: Record<RelayEndStatus, { label: string; cls: string }> = {
  approved: {
    label: "已批准",
    cls: "bg-kept/16 text-success ring-kept/30",
  },
  failed: {
    label: "已失败",
    cls: "bg-destructive/14 text-destructive ring-destructive/28",
  },
};

export const relaySurfaceStyles: Record<
  RelaySurface,
  {
    shell: string;
    headerPad: string;
    bodyWell: string;
    controlBtn: string;
    iconBtn: string;
  }
> = {
  clean: {
    shell:
      "@container relative box-border mx-auto flex w-full max-w-[460px] min-w-0 flex-col rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
    headerPad: "px-4 pt-3.5 pb-2.5",
    bodyWell: "flex min-w-0 flex-col",
    controlBtn:
      "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    iconBtn:
      "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  },
  classic: {
    shell:
      "@container relative box-border mx-auto flex w-full max-w-[460px] min-w-0 flex-col rounded-2xl bg-muted/75 p-2 font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
    headerPad: "px-2.5 pt-1.5 pb-2.5",
    bodyWell:
      "flex min-w-0 flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border shadow-2xs",
    controlBtn:
      "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-card-foreground px-3 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/88 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none dark:bg-foreground dark:text-background",
    iconBtn:
      "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-muted text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  },
};

export const relayMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-relay-spark {
    0% { transform: translateX(-120%); opacity: 0; }
    20% { opacity: 0.95; }
    80% { opacity: 0.95; }
    100% { transform: translateX(260%); opacity: 0; }
  }
  @keyframes matt-relay-pixel {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.28; }
  }
  @keyframes matt-relay-shimmer {
    0% { background-position: 180% 0; }
    100% { background-position: -80% 0; }
  }
  @keyframes matt-relay-log-in {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  [data-slot="relay-spark"] {
    animation: matt-relay-spark 2.1s ease-in-out infinite;
  }
  [data-slot="relay-spark"][data-paused="true"] {
    animation-play-state: paused;
  }
  [data-slot="relay-pixel"][data-working="true"] {
    animation: matt-relay-pixel 1.5s ease-in-out infinite;
  }
  [data-slot="relay-agent-name"][data-working="true"] {
    background-image: linear-gradient(90deg, currentColor 0%, currentColor 38%, var(--ui-trail) 50%, currentColor 62%, currentColor 100%);
    background-size: 240% 100%;
    background-clip: text;
    -webkit-background-clip: text;
    animation: matt-relay-shimmer 2.6s linear infinite;
  }
  [data-slot="relay-log-item"] {
    animation: matt-relay-log-in var(--ui-duration-fast) var(--ui-ease-out) both;
  }
}`;
export type RelayAgentTone = "blue" | "violet" | "orange" | "green" | "rose";

export type RelayEndStatus = "approved" | "failed";

export type RelaySurface = "clean" | "classic";

export type RelayAgentStatus = "waiting" | "working" | "done";

export interface RelayAgent {
  id: string;
  name: string;
  role?: string;
  model?: string;
  doing?: string;
  tone?: RelayAgentTone;
}

export interface RelayEvent {
  /** 事件发生时刻（毫秒） */
  at: number;
  /** 发出该事件的智能体 ID */
  agent: string;
  /** 步骤描述或交接说明 */
  text: string;
  /** 交接目标智能体 ID；存在时表示一次接力交接 */
  to?: string;
  /** 终态标记：批准或失败 */
  end?: RelayEndStatus;
  /** 工具或外部服务图标 */
  logo?: ReactNode;
  /** 图标是否铺满圆角方块 */
  logoFill?: boolean;
  /** 该步骤产生的费用增量 */
  cost?: number;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface HandoffRelayData {
  agents: readonly RelayAgent[];
  events: readonly RelayEvent[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface HandoffRelayLabels extends DataStateLabels {
  title: string;
  railLabel: string;
  logLabel: string;
  status: Record<RelayAgentStatus, string>;
  endStatus: Record<RelayEndStatus, string>;
  agentOrder: (index: number, total: number) => string;
  closeCard: string;
  from: string;
  to: string;
  handoffToSr: string;
  heldDuration: string;
  stepCount: string;
  cost: string;
  jumpTo: (time: string) => string;
  summary: (duration: string, handoffCount: number) => string;
  pausedAt: (time: string) => string;
  replay: string;
  restart: string;
  pause: string;
  resume: string;
  announceHandoff: (agentId: string) => string;
  announceFinish: (status?: RelayEndStatus) => string;
}

export interface HandoffRelayBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  task?: string;
  surface?: RelaySurface;
  /** 外部受控时钟（毫秒）；传入后由外部驱动并隐藏内置回放按钮 */
  time?: number;
  /** 非受控模式的初始播放时刻（毫秒），默认 0 */
  defaultTime?: number;
  /** 时钟因跳转或重播发生变化时触发 */
  onTimeChange?: (ms: number) => void;
  /** 非受控模式下是否自动播放，默认 true */
  autoPlay?: boolean;
  /** 播放倍率，默认 1 */
  speed?: number;
  /** 费用格式化函数，默认以美元格式展示 */
  formatCost?: (amount: number) => string;
  /** 时长格式化函数（入参为毫秒），默认以秒展示 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<HandoffRelayLabels>;
  /** 发生智能体交接时触发 */
  onHandoff?: (fromAgentId: string, toAgentId: string) => void;
  /** 抵达最终事件时触发 */
  onFinish?: (status?: RelayEndStatus) => void;
}

export type HandoffRelayProps<TSource = HandoffRelayData> = HandoffRelayBaseProps &
  DataSourceProps<HandoffRelayData, TSource>;
function RelayCardTopBar({ snap, view }: { snap: RelayAgentSnapshot; view: RelayView }) {
  const badge = relayStatusBadge[snap.status];
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-inset",
            badge.cls,
          )}
        >
          {view.labels.status[snap.status]}
        </span>
        <span className="text-[11.5px] text-muted-foreground tabular-nums">
          {view.labels.agentOrder(snap.index + 1, snap.total)}
        </span>
      </div>
      <BasePopover.Close
        aria-label={view.labels.closeCard}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-3.5" />
      </BasePopover.Close>
    </div>
  );
}

function RelayCardIdentity({ snap }: { snap: RelayAgentSnapshot }) {
  const metaText = [snap.agent.role, snap.agent.model].filter(Boolean).join(" · ");
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/60 ring-1 ring-border">
          <RelayPixelMark agentId={snap.agent.id} tone={snap.tone} status={snap.status} />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[13.5px] font-semibold text-foreground">
            {snap.agent.name}
          </span>
          {metaText && (
            <span className="truncate text-[11.5px] text-muted-foreground">{metaText}</span>
          )}
        </div>
      </div>
      {snap.toolLogos.length > 0 && (
        <div className="flex shrink-0 items-center gap-1">
          {snap.toolLogos.map((tool, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="inline-flex size-6 items-center justify-center overflow-hidden rounded-md bg-card ring-1 ring-border"
            >
              {tool.logo}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function RelayCardHandoffs({ snap, view }: { snap: RelayAgentSnapshot; view: RelayView }) {
  if (!snap.handoffIn && !snap.handoffOut) return null;
  return (
    <div className="flex flex-col gap-1 border-t border-border/80 pt-2 text-[12px] leading-4.5">
      {snap.handoffIn && (
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="w-9 shrink-0 text-muted-foreground">{view.labels.from}</span>
          <span className="shrink-0 font-medium text-foreground">{snap.handoffIn.peerName}</span>
          <span className="truncate text-muted-foreground">{snap.handoffIn.text}</span>
        </div>
      )}
      {snap.handoffOut && (
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="w-9 shrink-0 text-muted-foreground">{view.labels.to}</span>
          <span className="shrink-0 font-medium text-foreground">{snap.handoffOut.peerName}</span>
          <span className="truncate text-muted-foreground">{snap.handoffOut.text}</span>
        </div>
      )}
    </div>
  );
}

function RelayCardMetrics({ snap, view }: { snap: RelayAgentSnapshot; view: RelayView }) {
  const waiting = snap.status === "waiting";
  return (
    <div className="grid grid-cols-3 gap-2 border-t border-border/80 pt-2.5 tabular-nums">
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground">{view.labels.heldDuration}</span>
        <span className="text-[12.5px] font-semibold text-foreground">
          {waiting || snap.heldMs === null ? "–" : view.formatDuration(snap.heldMs)}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground">{view.labels.stepCount}</span>
        <span className="text-[12.5px] font-semibold text-foreground">
          {waiting ? "–" : snap.stepCount}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground">{view.labels.cost}</span>
        <span className="text-[12.5px] font-semibold text-foreground">
          {waiting ? "–" : view.formatCost(snap.cost)}
        </span>
      </div>
    </div>
  );
}

function RelayAgentCardPopup({
  snap,
  controlled,
  view,
  onJump,
}: {
  snap: RelayAgentSnapshot;
  controlled: boolean;
  view: RelayView;
  onJump: (ms: number) => void;
}) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
        className="z-(--ui-z-popover)"
      >
        <BasePopover.Popup
          data-slot="relay-agent-card"
          className="box-border flex w-[276px] max-w-[calc(100vw-24px)] flex-col gap-2.5 rounded-2xl bg-popover p-3.5 font-sans text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <RelayCardTopBar snap={snap} view={view} />
          <RelayCardIdentity snap={snap} />
          <RelayCardHandoffs snap={snap} view={view} />
          <RelayCardMetrics snap={snap} view={view} />
          {!controlled && (
            <BasePopover.Close
              onClick={() => onJump(snap.jumpToMs)}
              className="m-0 inline-flex h-8 w-full cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
              <span>{view.labels.jumpTo(view.formatDuration(snap.jumpToMs))}</span>
            </BasePopover.Close>
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
function RelayHeader({
  headingId,
  title,
  task,
  showMetrics,
  currentTime,
  totalCost,
  view,
  surface,
}: {
  headingId: string;
  title: ReactNode;
  task?: string;
  showMetrics: boolean;
  currentTime: number;
  totalCost: number;
  view: RelayView;
  surface: RelaySurface;
}) {
  return (
    <header
      data-slot="relay-header"
      className={cn(
        "flex items-start justify-between gap-3",
        relaySurfaceStyles[surface].headerPad,
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2
          id={headingId}
          className="m-0 truncate text-[14.5px] leading-5 font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
        {task && <p className="m-0 truncate text-[12px] leading-4 text-muted-foreground">{task}</p>}
      </div>
      {showMetrics && (
        <div className="flex shrink-0 items-baseline gap-2 pt-0.5 text-[12px] leading-4 text-muted-foreground tabular-nums">
          <span className="font-medium text-foreground">{view.formatDuration(currentTime)}</span>
          <span>{view.formatCost(totalCost)}</span>
        </div>
      )}
    </header>
  );
}

function RelayActiveFooterText({ snapshot }: { snapshot: RelaySnapshot }) {
  const active = snapshot.activeAgent;
  const activeSnap = active ? snapshot.agentById.get(active.id) : undefined;
  const tail = active?.doing ?? snapshot.visibleEvents[snapshot.visibleEvents.length - 1]?.text;
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">
      {active && activeSnap && (
        <RelayPixelMark
          agentId={active.id}
          tone={activeSnap.tone}
          status={activeSnap.status}
          size="sm"
        />
      )}
      {active && <span className="shrink-0 font-medium text-foreground">{active.name}</span>}
      {tail && <span className="truncate">· {tail}</span>}
    </div>
  );
}

function RelayFooterStatus({
  snapshot,
  playing,
  view,
}: {
  snapshot: RelaySnapshot;
  playing: boolean;
  view: RelayView;
}) {
  if (snapshot.finished) {
    const endKey = snapshot.endStatus ?? "approved";
    const badge = relayEndBadge[endKey];
    return (
      <div className="flex min-w-0 items-center gap-2 text-[12px] text-muted-foreground tabular-nums">
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-md px-1.5 py-px text-[11px] leading-4 font-medium ring-1 ring-inset",
            badge.cls,
          )}
        >
          {view.labels.endStatus[endKey]}
        </span>
        <span className="truncate">
          {view.labels.summary(
            view.formatDuration(snapshot.totalDurationMs),
            snapshot.handoffCount,
          )}
        </span>
      </div>
    );
  }

  if (!playing) {
    return (
      <span className="truncate text-[12px] text-muted-foreground tabular-nums">
        {view.labels.pausedAt(view.formatDuration(snapshot.currentTime))}
      </span>
    );
  }

  return <RelayActiveFooterText snapshot={snapshot} />;
}

function RelayFooterButtons({
  finished,
  clock,
  view,
  surface,
}: {
  finished: boolean;
  clock: RelayClockState;
  view: RelayView;
  surface: RelaySurface;
}) {
  const styles = relaySurfaceStyles[surface];
  if (finished) {
    return (
      <button type="button" onClick={clock.restart} className={styles.controlBtn}>
        <RotateCcw aria-hidden="true" className="size-3.5" />
        <span>{view.labels.replay}</span>
      </button>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        aria-label={view.labels.restart}
        onClick={clock.restart}
        className={styles.iconBtn}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={clock.playing ? clock.pause : clock.resume}
        className={styles.controlBtn}
      >
        {clock.playing ? (
          <>
            <Pause aria-hidden="true" className="size-3.5" />
            <span>{view.labels.pause}</span>
          </>
        ) : (
          <>
            <Play aria-hidden="true" className="size-3.5" />
            <span>{view.labels.resume}</span>
          </>
        )}
      </button>
    </div>
  );
}

function RelayFooter({
  snapshot,
  clock,
  view,
  surface,
}: {
  snapshot: RelaySnapshot;
  clock: RelayClockState;
  view: RelayView;
  surface: RelaySurface;
}) {
  if (clock.controlled) return null;
  return (
    <footer
      data-slot="relay-footer"
      className="flex min-h-[46px] items-center justify-between gap-2 border-t border-border/80 px-4 py-2"
    >
      <RelayFooterStatus snapshot={snapshot} playing={clock.playing} view={view} />
      <RelayFooterButtons
        finished={snapshot.finished}
        clock={clock}
        view={view}
        surface={surface}
      />
    </footer>
  );
}
interface RelayClockState {
  currentTime: number;
  controlled: boolean;
  playing: boolean;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  jumpTo: (ms: number) => void;
}

function useRelayProgressEffects(
  currentTime: number,
  totalDurationMs: number,
  activeAgentId: string | undefined,
  endStatus: RelayEndStatus | undefined,
  labels: Pick<HandoffRelayLabels, "announceHandoff" | "announceFinish">,
  onHandoff?: (from: string, to: string) => void,
  onFinish?: (status?: RelayEndStatus) => void,
) {
  const prevAgentRef = useRef<string | undefined>(activeAgentId);
  const finishedRef = useRef<boolean>(currentTime >= totalDurationMs && totalDurationMs > 0);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const prev = prevAgentRef.current;
    if (prev && activeAgentId && prev !== activeAgentId) {
      onHandoff?.(prev, activeAgentId);
      setAnnounce(labels.announceHandoff(activeAgentId));
    }
    prevAgentRef.current = activeAgentId;
  }, [activeAgentId, labels, onHandoff]);

  useEffect(() => {
    const isDone = totalDurationMs > 0 && currentTime >= totalDurationMs;
    if (isDone && !finishedRef.current) {
      finishedRef.current = true;
      onFinish?.(endStatus);
      setAnnounce(labels.announceFinish(endStatus));
    } else if (!isDone) {
      finishedRef.current = false;
    }
  }, [currentTime, endStatus, labels, onFinish, totalDurationMs]);

  return announce;
}

const TICK_INTERVAL_MS = 100;

function usePlaybackLoop(
  active: boolean,
  speed: number,
  totalDurationMs: number,
  setTime: React.Dispatch<React.SetStateAction<number>>,
  stop: () => void,
) {
  useEffect(() => {
    if (!active || totalDurationMs <= 0) return;
    let last = performance.now();
    // 以 100ms 步长驱动时钟，与 0.1s 展示精度对齐，避免逐帧 setState
    const timerId = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - last) * speed;
      last = now;
      setTime((prev) => {
        const next = prev + delta;
        if (next >= totalDurationMs) {
          stop();
          return totalDurationMs;
        }
        return next;
      });
    }, TICK_INTERVAL_MS);

    return () => window.clearInterval(timerId);
  }, [active, setTime, speed, stop, totalDurationMs]);
}

type RelayClockProps = Pick<
  HandoffRelayBaseProps,
  "time" | "defaultTime" | "onTimeChange" | "autoPlay" | "speed"
>;

function useRelayClock(
  props: RelayClockProps,
  totalDurationMs: number,
  enabled: boolean,
): RelayClockState {
  const { time, defaultTime, onTimeChange, autoPlay, speed: rawSpeed } = props;
  const controlled = time !== undefined;
  const [internalTime, setInternalTime] = useState<number>(() => defaultTime ?? 0);
  const [playing, setPlaying] = useState<boolean>(
    () => !controlled && (autoPlay ?? true) && (defaultTime ?? 0) < totalDurationMs,
  );
  const pause = useCallback(() => setPlaying(false), []);
  usePlaybackLoop(
    enabled && !controlled && playing,
    Math.max(0.1, rawSpeed ?? 1),
    totalDurationMs,
    setInternalTime,
    pause,
  );
  const resume = useCallback(() => {
    if (totalDurationMs <= 0) return;
    setInternalTime((prev) => (prev >= totalDurationMs ? 0 : prev));
    setPlaying(true);
  }, [totalDurationMs]);
  const restart = useCallback(() => {
    setInternalTime(0);
    onTimeChange?.(0);
    setPlaying(totalDurationMs > 0);
  }, [onTimeChange, totalDurationMs]);
  const jumpTo = useCallback(
    (ms: number) => {
      const clamped = Math.max(0, ms);
      setPlaying(false);
      setInternalTime(clamped);
      onTimeChange?.(clamped);
    },
    [onTimeChange],
  );
  return {
    currentTime: controlled ? (time ?? 0) : internalTime,
    controlled,
    playing: enabled && !controlled && playing,
    pause,
    resume,
    restart,
    jumpTo,
  };
}
function RelayPixelMark({
  agentId,
  tone,
  status,
  size = "md",
}: {
  agentId: string;
  tone: RelayAgentTone;
  status: RelayAgentStatus;
  size?: "md" | "sm";
}) {
  const cells = resolvePixelPattern(agentId);
  const isWaiting = status === "waiting";
  const isWorking = status === "working";
  const fillClass = isWaiting ? "fill-muted-foreground/35" : relayToneStyles[tone].fill;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={cn("shrink-0", size === "sm" ? "size-3" : "size-4", fillClass)}
    >
      {cells.map(([row, col]) => (
        <rect
          key={`${row}-${col}`}
          x={1 + col * 4.2}
          y={1 + row * 4.2}
          width={3.2}
          height={3.2}
          rx={0.7}
          data-slot="relay-pixel"
          data-working={isWorking ? "true" : undefined}
          style={isWorking ? { animationDelay: `${(row + col) * 0.14}s` } : undefined}
        />
      ))}
    </svg>
  );
}
function RelayLogIcon({
  event,
  snap,
}: {
  event: RelayEvent;
  snap: RelayAgentSnapshot | undefined;
}) {
  if (event.logo) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-5.5 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card text-muted-foreground ring-1 ring-border",
          event.logoFill && "p-0",
        )}
      >
        {event.logo}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-5.5 shrink-0 items-center justify-center rounded-md bg-muted/70 ring-1 ring-border/70"
    >
      <RelayPixelMark
        agentId={event.agent}
        tone={snap?.tone ?? "blue"}
        status={snap?.status === "waiting" ? "waiting" : "done"}
        size="sm"
      />
    </span>
  );
}

function RelayLogText({
  event,
  agentById,
  view,
}: {
  event: RelayEvent;
  agentById: Map<string, RelayAgentSnapshot>;
  view: RelayView;
}) {
  if (event.to) {
    const fromName = agentById.get(event.agent)?.agent.name ?? event.agent;
    const toName = agentById.get(event.to)?.agent.name ?? event.to;
    return (
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        <span className="shrink-0 font-medium text-foreground">{fromName}</span>
        <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        <span className="sr-only">{view.labels.handoffToSr}</span>
        <span className="shrink-0 font-medium text-foreground">{toName}</span>
        <span className="truncate text-muted-foreground">{event.text}</span>
      </span>
    );
  }

  if (event.end) {
    const badge = relayEndBadge[event.end];
    return (
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-md px-1.5 py-px text-[11px] leading-4 font-medium ring-1 ring-inset",
            badge.cls,
          )}
        >
          {view.labels.endStatus[event.end]}
        </span>
        <span className="truncate text-foreground">{event.text}</span>
      </span>
    );
  }

  return <span className="min-w-0 flex-1 truncate text-muted-foreground">{event.text}</span>;
}

function RelayLogList({
  events,
  agentById,
  view,
}: {
  events: readonly RelayEvent[];
  agentById: Map<string, RelayAgentSnapshot>;
  view: RelayView;
}) {
  const scrollRef = useRef<HTMLElement | null>(null);
  const count = events.length;

  useEffect(() => {
    const el = scrollRef.current;
    if (el && count >= 0) el.scrollTop = el.scrollHeight;
  }, [count]);

  return (
    <section
      ref={scrollRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动日志区必须支持键盘聚焦滚动（无障碍规范）
      tabIndex={0}
      aria-label={view.labels.logLabel}
      data-slot="relay-log"
      className="h-[176px] overflow-y-auto border-t border-border/80 px-4 py-2 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {events.map((ev, idx) => (
          <li
            key={`${ev.at}-${ev.agent}-${idx}`}
            data-slot="relay-log-item"
            className="flex min-h-[30px] items-center justify-between gap-2.5 text-[12.5px] leading-5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <RelayLogIcon event={ev} snap={agentById.get(ev.agent)} />
              <RelayLogText event={ev} agentById={agentById} view={view} />
            </div>
            <span className="shrink-0 text-[11.5px] text-muted-foreground tabular-nums">
              {view.formatDuration(ev.at)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
interface RelayHandoffNote {
  peerName: string;
  text: string;
}

interface RelayView {
  labels: HandoffRelayLabels;
  formatCost: (amount: number) => string;
  formatDuration: (ms: number) => string;
}

interface RelayAgentSnapshot {
  agent: RelayAgent;
  index: number;
  total: number;
  tone: RelayAgentTone;
  status: RelayAgentStatus;
  handoffIn?: RelayHandoffNote;
  handoffOut?: RelayHandoffNote;
  heldMs: number | null;
  stepCount: number;
  cost: number;
  toolLogos: { logo: ReactNode; fill?: boolean }[];
  jumpToMs: number;
}

interface RelaySnapshot {
  currentTime: number;
  totalDurationMs: number;
  visibleEvents: RelayEvent[];
  activeAgentId: string | undefined;
  activeAgent: RelayAgent | undefined;
  agentSnapshots: RelayAgentSnapshot[];
  agentById: Map<string, RelayAgentSnapshot>;
  totalCost: number;
  handoffCount: number;
  endStatus: RelayEndStatus | undefined;
  finished: boolean;
}

const DEFAULT_HANDOFF_RELAY_LABELS: HandoffRelayLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "接力交接",
  railLabel: "智能体接力轨道",
  logLabel: "接力执行日志",
  status: { waiting: "等待中", working: "执行中", done: "已完成" },
  endStatus: { approved: "已批准", failed: "已失败" },
  agentOrder: (index, total) => `智能体 ${index} / ${total}`,
  closeCard: "关闭智能体详情",
  from: "来自",
  to: "移交",
  handoffToSr: "移交至",
  heldDuration: "持有耗时",
  stepCount: "执行步数",
  cost: "分摊费用",
  jumpTo: (time) => `跳转至 ${time}`,
  summary: (duration, count) => `耗时 ${duration} · ${count} 次交接`,
  pausedAt: (time) => `已暂停于 ${time}`,
  replay: "重播",
  restart: "重新开始",
  pause: "暂停",
  resume: "继续",
  announceHandoff: (agentId) => `任务已交接至 ${agentId}`,
  announceFinish: (status) => `接力运行${status === "failed" ? "已失败" : "已完成"}`,
};

const DEFAULT_TONES: RelayAgentTone[] = ["blue", "violet", "orange", "green", "rose"];

const FALLBACK_PATTERN: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 1],
];

const PATTERN_BANK: readonly (readonly (readonly [number, number])[])[] = [
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 2],
    [1, 0],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
  FALLBACK_PATTERN,
];

function resolvePixelPattern(agentId: string): readonly (readonly [number, number])[] {
  let hash = 0;
  for (let i = 0; i < agentId.length; i++) {
    hash = (hash * 31 + agentId.charCodeAt(i)) >>> 0;
  }
  return PATTERN_BANK[hash % PATTERN_BANK.length] ?? FALLBACK_PATTERN;
}

function formatRelaySeconds(ms: number): string {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

function defaultFormatRelayCost(amount: number): string {
  if (amount <= 0) return "$0.00";
  if (amount < 0.01) return "<$0.01";
  return `$${amount.toFixed(2)}`;
}

interface AgentAccum {
  startAt: number | null;
  endAt: number | null;
  handoffIn?: RelayHandoffNote;
  handoffOut?: RelayHandoffNote;
  stepCount: number;
  cost: number;
  toolLogos: { logo: ReactNode; fill?: boolean }[];
}

function recordAgentStep(acc: AgentAccum | undefined, ev: RelayEvent) {
  if (!acc) return;
  if (acc.startAt === null) acc.startAt = ev.at;
  acc.stepCount += 1;
  acc.cost += ev.cost ?? 0;
  if (ev.logo && acc.toolLogos.length < 4) {
    acc.toolLogos.push({ logo: ev.logo, fill: ev.logoFill });
  }
}

function recordHandoff(
  accMap: Map<string, AgentAccum>,
  ev: RelayEvent,
  nameMap: Map<string, string>,
) {
  if (!ev.to) return;
  const fromAcc = accMap.get(ev.agent);
  if (fromAcc) {
    fromAcc.endAt = ev.at;
    fromAcc.handoffOut = { peerName: nameMap.get(ev.to) ?? ev.to, text: ev.text };
  }
  const toAcc = accMap.get(ev.to);
  if (toAcc) {
    if (toAcc.startAt === null) toAcc.startAt = ev.at;
    toAcc.handoffIn = { peerName: nameMap.get(ev.agent) ?? ev.agent, text: ev.text };
  }
}

function collectVisibleMetrics(
  agents: readonly RelayAgent[],
  visibleEvents: readonly RelayEvent[],
  nameMap: Map<string, string>,
) {
  const accMap = new Map<string, AgentAccum>(
    agents.map((ag) => [
      ag.id,
      { startAt: null, endAt: null, stepCount: 0, cost: 0, toolLogos: [] },
    ]),
  );
  if (agents[0]) accMap.get(agents[0].id)!.startAt = visibleEvents[0]?.at ?? 0;

  let activeAgentId = agents[0]?.id;
  let handoffCount = 0;
  let totalCost = 0;
  let endStatus: RelayEndStatus | undefined;

  for (const ev of visibleEvents) {
    const acc = accMap.get(ev.agent);
    recordAgentStep(acc, ev);
    totalCost += ev.cost ?? 0;
    if (ev.to) {
      handoffCount += 1;
      recordHandoff(accMap, ev, nameMap);
      activeAgentId = ev.to;
    }
    if (ev.end) {
      endStatus = ev.end;
      if (acc) acc.endAt = ev.at;
    }
  }

  return { accMap, activeAgentId, handoffCount, totalCost, endStatus };
}

function computeJumpTarget(
  agentId: string,
  index: number,
  allEvents: readonly RelayEvent[],
): number {
  if (index === 0) return allEvents[0]?.at ?? 0;
  const incoming = allEvents.find((ev) => ev.to === agentId);
  if (incoming) return incoming.at;
  return allEvents.find((ev) => ev.agent === agentId)?.at ?? 0;
}

function resolveAgentStatus(
  agentId: string,
  acc: AgentAccum,
  activeAgentId: string | undefined,
  finished: boolean,
): RelayAgentStatus {
  if (acc.startAt === null) return "waiting";
  if (finished) return "done";
  if (agentId === activeAgentId) return "working";
  return acc.endAt !== null ? "done" : "waiting";
}

function sortEventsByTime(events: readonly RelayEvent[]): RelayEvent[] {
  const list = [...events];
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库为 ES2022，不含 Array#toSorted；此处已在副本上原地排序
  list.sort((a, b) => a.at - b.at);
  return list;
}

function deriveRelaySnapshot(
  agents: readonly RelayAgent[],
  events: readonly RelayEvent[],
  currentTime: number,
): RelaySnapshot {
  const sortedEvents = sortEventsByTime(events);
  const totalDurationMs = sortedEvents[sortedEvents.length - 1]?.at ?? 0;
  const clampedTime = Math.max(0, Math.min(totalDurationMs, currentTime));
  const visibleEvents = sortedEvents.filter((ev) => ev.at <= clampedTime);
  const finished = sortedEvents.length > 0 && clampedTime >= totalDurationMs;
  const nameMap = new Map(agents.map((ag) => [ag.id, ag.name]));

  const metrics = collectVisibleMetrics(agents, visibleEvents, nameMap);
  const agentById = new Map<string, RelayAgentSnapshot>();
  const agentSnapshots = agents.map((agent, index) => {
    const acc = metrics.accMap.get(agent.id)!;
    const status = resolveAgentStatus(agent.id, acc, metrics.activeAgentId, finished);
    const heldMs =
      acc.startAt === null ? null : Math.max(0, (acc.endAt ?? clampedTime) - acc.startAt);
    const snap: RelayAgentSnapshot = {
      agent,
      index,
      total: agents.length,
      tone: agent.tone ?? DEFAULT_TONES[index % DEFAULT_TONES.length]!,
      status,
      handoffIn: acc.handoffIn,
      handoffOut: acc.handoffOut,
      heldMs,
      stepCount: acc.stepCount,
      cost: acc.cost,
      toolLogos: acc.toolLogos,
      jumpToMs: computeJumpTarget(agent.id, index, sortedEvents),
    };
    agentById.set(agent.id, snap);
    return snap;
  });

  return {
    currentTime: clampedTime,
    totalDurationMs,
    visibleEvents,
    activeAgentId: metrics.activeAgentId,
    activeAgent: metrics.activeAgentId ? agentById.get(metrics.activeAgentId)?.agent : undefined,
    agentSnapshots,
    agentById,
    totalCost: metrics.totalCost,
    handoffCount: metrics.handoffCount,
    endStatus: metrics.endStatus,
    finished,
  };
}
function RelayConnectorLine({
  lit,
  paused,
  index,
}: {
  lit: boolean;
  paused: boolean;
  index: number;
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="relay-connector"
      data-lit={lit ? "true" : undefined}
      className="relative mt-[18px] h-[2px] min-w-5 flex-1 overflow-hidden rounded-full bg-border"
    >
      {lit && (
        <>
          <span className="absolute inset-0 bg-trail" />
          <span
            data-slot="relay-spark"
            data-paused={paused ? "true" : undefined}
            className="absolute inset-y-0 w-7 bg-gradient-to-r from-transparent via-white/90 to-transparent"
            style={{ animationDelay: `${index * 0.45}s` }}
          />
        </>
      )}
    </div>
  );
}

function buildAgentAriaLabel(snap: RelayAgentSnapshot, statusLabel: string): string {
  return [snap.agent.name, snap.agent.role, snap.agent.model]
    .filter(Boolean)
    .concat(statusLabel)
    .join("，");
}

function RelayAgentTileFace({ snap }: { snap: RelayAgentSnapshot }) {
  const isWorking = snap.status === "working";
  return (
    <>
      <span
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-xl bg-card ring-1 transition-shadow duration-(--ui-duration-fast)",
          isWorking ? "shadow-sm ring-trail/55" : "shadow-2xs ring-border group-hover:ring-input",
        )}
      >
        <RelayPixelMark agentId={snap.agent.id} tone={snap.tone} status={snap.status} />
      </span>
      <span className="flex max-w-[80px] flex-col items-center text-center">
        <span
          data-slot="relay-agent-name"
          data-working={isWorking ? "true" : undefined}
          className="w-full truncate text-[12px] leading-4 font-semibold text-foreground"
        >
          {snap.agent.name}
        </span>
        {snap.agent.role && (
          <span className="w-full truncate text-[11px] leading-3.5 text-muted-foreground">
            {snap.agent.role}
          </span>
        )}
      </span>
    </>
  );
}

function RelayAgentTileButton({
  snap,
  tabbable,
  registerRef,
  onFocusIndex,
  onKeyMove,
  controlled,
  view,
  onJump,
}: {
  snap: RelayAgentSnapshot;
  tabbable: boolean;
  registerRef: (el: HTMLButtonElement | null) => void;
  onFocusIndex: () => void;
  onKeyMove: (event: KeyboardEvent<HTMLButtonElement>) => void;
  controlled: boolean;
  view: RelayView;
  onJump: (ms: number) => void;
}) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        ref={registerRef}
        tabIndex={tabbable ? 0 : -1}
        aria-label={buildAgentAriaLabel(snap, view.labels.status[snap.status])}
        onFocus={onFocusIndex}
        onKeyDown={onKeyMove}
        data-slot="relay-agent-node"
        data-status={snap.status}
        className={cn(
          "group m-0 flex min-w-[72px] shrink-0 cursor-pointer appearance-none flex-col items-center gap-1.5 rounded-xl border-0 bg-transparent px-1.5 py-1 font-sans outline-none transition-opacity duration-(--ui-duration-normal) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
          snap.status === "waiting" && "opacity-55 hover:opacity-80",
        )}
      >
        <RelayAgentTileFace snap={snap} />
      </BasePopover.Trigger>
      <RelayAgentCardPopup snap={snap} controlled={controlled} view={view} onJump={onJump} />
    </BasePopover.Root>
  );
}

function resolveRailMove(key: string, index: number, total: number): number | null {
  if (key === "ArrowRight") return Math.min(total - 1, index + 1);
  if (key === "ArrowLeft") return Math.max(0, index - 1);
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

interface RelayAgentRailProps {
  snapshots: readonly RelayAgentSnapshot[];
  paused: boolean;
  controlled: boolean;
  view: RelayView;
  onJump: (ms: number) => void;
}

function RelayAgentRail(props: RelayAgentRailProps) {
  const { snapshots, paused, controlled, view, onJump } = props;
  const [rovingIndex, setRovingIndex] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyMove = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveRailMove(event.key, index, snapshots.length);
    if (next === null) return;
    event.preventDefault();
    setRovingIndex(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 智能体接力轨道为 WAI-ARIA group；fieldset 会引入表单联想
      role="group"
      aria-label={view.labels.railLabel}
      data-slot="relay-rail"
      className="flex items-start gap-1 overflow-x-auto px-4 py-3.5 [scrollbar-width:thin]"
    >
      {snapshots.map((snap, index) => {
        const nextSnap = snapshots[index + 1];
        const connectorLit = nextSnap !== undefined && nextSnap.status !== "waiting";
        return (
          <div
            key={snap.agent.id}
            className={cn("flex items-start", nextSnap ? "min-w-0 flex-1" : "shrink-0")}
          >
            <RelayAgentTileButton
              snap={snap}
              tabbable={index === Math.min(rovingIndex, Math.max(0, snapshots.length - 1))}
              registerRef={(el) => {
                refs.current[index] = el;
              }}
              onFocusIndex={() => setRovingIndex(index)}
              onKeyMove={(e) => handleKeyMove(index, e)}
              controlled={controlled}
              view={view}
              onJump={onJump}
            />
            {nextSnap && <RelayConnectorLine lit={connectorLit} paused={paused} index={index} />}
          </div>
        );
      })}
    </div>
  );
}
function extractRelaySectionProps<TSource>(props: HandoffRelayProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    task: _tk,
    surface: _sf,
    time: _tm,
    defaultTime: _dt,
    onTimeChange: _otc,
    autoPlay: _ap,
    speed: _sp,
    formatCost: _fc,
    formatDuration: _fd,
    labels: _lb,
    onHandoff: _oh,
    onFinish: _of,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useRelayView(
  props: Pick<HandoffRelayBaseProps, "labels" | "formatCost" | "formatDuration">,
): RelayView {
  const labels = useMemo(
    () => ({
      ...DEFAULT_HANDOFF_RELAY_LABELS,
      ...props.labels,
      status: { ...DEFAULT_HANDOFF_RELAY_LABELS.status, ...props.labels?.status },
      endStatus: { ...DEFAULT_HANDOFF_RELAY_LABELS.endStatus, ...props.labels?.endStatus },
    }),
    [props.labels],
  );
  return {
    labels,
    formatCost: props.formatCost ?? defaultFormatRelayCost,
    formatDuration: props.formatDuration ?? formatRelaySeconds,
  };
}

const EMPTY_AGENTS: readonly HandoffRelayData["agents"][number][] = [];
const EMPTY_EVENTS: readonly HandoffRelayData["events"][number][] = [];

function useRelayRuntime(
  props: HandoffRelayBaseProps,
  data: HandoffRelayData | undefined,
  status: "loading" | "empty" | "error" | "success",
  view: RelayView,
) {
  const agents = data?.agents ?? EMPTY_AGENTS;
  const events = data?.events ?? EMPTY_EVENTS;
  const totalDurationMs = useMemo(
    () => events.reduce((max, ev) => Math.max(max, ev.at), 0),
    [events],
  );
  const clock = useRelayClock(props, totalDurationMs, status === "success");
  const snapshot = useMemo(
    () => deriveRelaySnapshot(agents, events, clock.currentTime),
    [agents, clock.currentTime, events],
  );
  const announce = useRelayProgressEffects(
    snapshot.currentTime,
    snapshot.totalDurationMs,
    snapshot.activeAgentId,
    snapshot.endStatus,
    view.labels,
    props.onHandoff,
    props.onFinish,
  );
  return { clock, snapshot, announce };
}

function RelayBodyRegion({
  props,
  status,
  view,
  surface,
  clock,
  snapshot,
}: {
  props: HandoffRelayBaseProps;
  status: "loading" | "empty" | "error" | "success";
  view: RelayView;
  surface: "clean" | "classic";
  clock: ReturnType<typeof useRelayClock>;
  snapshot: ReturnType<typeof deriveRelaySnapshot>;
}) {
  return (
    <div className={relaySurfaceStyles[surface].bodyWell}>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        <RelayAgentRail
          snapshots={snapshot.agentSnapshots}
          paused={!clock.playing && !clock.controlled}
          controlled={clock.controlled}
          view={view}
          onJump={clock.jumpTo}
        />
        <RelayLogList events={snapshot.visibleEvents} agentById={snapshot.agentById} view={view} />
        <RelayFooter snapshot={snapshot} clock={clock} view={view} surface={surface} />
      </DataState>
    </div>
  );
}

export function HandoffRelay<TSource = HandoffRelayData>(props: HandoffRelayProps<TSource>) {
  const surface = props.surface ?? "clean";
  const headingId = useId();
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.agents.length === 0);
  const view = useRelayView(props);
  const { clock, snapshot, announce } = useRelayRuntime(props, data, status, view);

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="handoff-relay"
      data-surface={surface}
      data-status={status}
      className={cn(relaySurfaceStyles[surface].shell, props.className)}
      {...extractRelaySectionProps(props)}
    >
      <style>{relayMotion}</style>
      <RelayHeader
        headingId={headingId}
        title={props.title ?? view.labels.title}
        task={props.task}
        showMetrics={status === "success"}
        currentTime={snapshot.currentTime}
        totalCost={snapshot.totalCost}
        view={view}
        surface={surface}
      />
      <RelayBodyRegion
        props={props}
        status={status}
        view={view}
        surface={surface}
        clock={clock}
        snapshot={snapshot}
      />
      <output aria-live="polite" className="sr-only">
        {announce}
      </output>
    </section>
  );
}
