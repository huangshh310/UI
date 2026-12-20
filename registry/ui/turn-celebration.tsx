// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TurnCelebration：一次性回合庆祝编排组件。
 *
 * 设计灵感来自 monocode（MIT License）的 PlanStepsBurst/OrchestratorConstellation，
 * 按 matt-ui 约定重写：庆祝语义收敛为「已完成步骤清单」的组件契约，
 * 全部动画为纯 CSS 关键帧驱动（零 rAF、零 JS 粒子循环），视觉参数自行设计。
 *
 * 一次性语义：只有完成于 4 秒新鲜度窗口内的回合才播放，
 * 播放记录按 turnId 跨挂载记忆，重挂载（标签页切换、会话窗口重排）不重播。
 * 步骤状态始终由文本承载，动画层装饰性 aria-hidden；
 * prefers-reduced-motion 下跳过全部庆祝动画，步骤直接呈现完成态。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Sparkle, Sparkles } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

export const TC_STEP_FIRST_MS = 220;
export const TC_STEP_STAGGER_MS = 320;
export const TC_STEP_FLIP_MS = 660;
export const TC_EMBER_MS = 700;
export const TC_EMBER_MIN = 6;
export const TC_EMBER_MAX = 10;
export const TC_HUB_MS = 80;
export const TC_EDGE_FIRST_MS = 350;
export const TC_EDGE_STAGGER_MS = 210;
export const TC_EDGE_DRAW_MS = 620;
export const TC_NODE_POP_MS = 720;
export const TC_SPARKLE_COUNT = 10;

export const turnCelebrationRootVariants = cva("grid w-full min-w-0 gap-5 font-sans", {
  variants: {
    variant: {
      steps: "text-success",
      constellation: "text-info",
    },
  },
});

export const turnCelebrationListVariants = cva("m-0 grid list-none gap-y-6 p-0");
export const turnCelebrationStepVariants = cva(
  "relative flex min-w-0 flex-col items-center gap-3 text-center",
);
export const turnCelebrationLabelVariants = cva(
  "max-w-full px-1 text-xs leading-5 font-medium text-balance text-foreground [overflow-wrap:anywhere]",
);
export const turnCelebrationBadgeVariants = cva(
  "relative inline-flex size-7 items-center justify-center rounded-full bg-success text-success-foreground ring-4 ring-success/10",
);
export const turnCelebrationNumberVariants = cva(
  "font-mono text-xs leading-none font-medium tabular-nums opacity-0",
);
export const turnCelebrationCheckVariants = cva("absolute inset-0 m-auto size-4");

export const TURN_CELEBRATION_STYLE_TEXT = `
@keyframes mtc-badge {
  0%,18% { background:var(--ui-muted);color:var(--ui-muted-foreground);box-shadow:none }
  24% { transform:scale(.85) }
  38%,100% { background:var(--ui-success);color:var(--ui-success-foreground) }
  45% { transform:scale(1.18) }
  70% { transform:scale(.97) }
  100% { transform:scale(1) }
}
@keyframes mtc-number {
  0%,14% { opacity:1;transform:translateY(0) }
  35%,100% { opacity:0;transform:translateY(-5px) scale(.7) }
}
@keyframes mtc-check {
  0%,30% { opacity:0;stroke-dashoffset:12 }
  31% { opacity:1 }
  75%,100% { opacity:1;stroke-dashoffset:0 }
}
@keyframes mtc-track {
  from { transform:scaleX(0) }
  to { transform:scaleX(1) }
}
@keyframes mtc-ember {
  0% { opacity:0;transform:translateY(-8px) scale(.4) }
  22% { opacity:1 }
  58% { opacity:1;transform:translate(var(--mtc-drift-x),-32px) rotate(35deg) }
  100% { opacity:0;transform:translate(var(--mtc-drift-x),-26px) scale(.2) rotate(90deg) }
}
@keyframes mtc-edge-draw {
  from { stroke-dashoffset:1 }
  to { stroke-dashoffset:0 }
}
@keyframes mtc-edge-pulse {
  0% { stroke-dashoffset:.12;opacity:0 }
  20%,80% { opacity:1 }
  100% { stroke-dashoffset:-1;opacity:0 }
}
@keyframes mtc-node {
  0% { opacity:0;transform:scale(.4) rotate(-32deg) }
  38% { opacity:1;transform:scale(1.2) rotate(6deg) }
  72% { transform:scale(.96) rotate(0deg) }
  100% { opacity:1;transform:scale(1) }
}
@keyframes mtc-ring {
  0% { opacity:0;transform:scale(.7) }
  32% { opacity:.55 }
  100% { opacity:0;transform:scale(2.1) }
}
@keyframes mtc-sparkle {
  0%,100% { opacity:0;transform:scale(.1) rotate(-30deg) }
  35% { opacity:1;transform:scale(1.25) rotate(25deg) }
  65% { opacity:.7;transform:scale(.85) rotate(55deg) }
}
@media (prefers-reduced-motion:reduce) {
  [data-slot="turn-celebration"] * { animation:none !important }
}
`;
/** 庆祝编排的视觉变体 */
export type TurnCelebrationVariant = "steps" | "constellation";

/** 一个已完成步骤的描述 */
export interface TurnCelebrationStep {
  /** 步骤唯一 id，用作列表 key */
  id: string;
  /** 步骤文案：庆祝动画是装饰性的，步骤状态完全由这段文本承载 */
  label: string;
}

/** useTurnCelebration 的入参 */
export interface UseTurnCelebrationOptions {
  /**
   * 回合唯一 id。播放记录按 id 记忆：同一 id 重挂载（标签页切换、
   * 会话窗口重排）不会重播，这是「一次性」语义的核心。
   * 播放裁决在挂载瞬间冻结；同一组件实例复用于新回合时，
   * 应以 key={turnId} 强制重挂载获得新一轮裁决。
   */
  turnId: string;
  /**
   * 回合完成时刻（毫秒时间戳）。只有完成于新鲜度窗口（4 秒）之内的
   * 回合才值得庆祝；重开旧会话时回合早已冷却，保持安静。
   * 缺省或未来时刻（时钟偏移）一律不播放。
   */
  completedAt?: number;
  /** 播放窗口时长（毫秒）：庆祝动画的最长可见时间，超时后回到静态完成态 */
  durationMs: number;
}

/** useTurnCelebration 的返回 */
export interface UseTurnCelebrationResult {
  /** 当前是否处于播放窗口内 */
  shouldPlay: boolean;
  /** 立即结束播放并记入播放记录（例如用户在动画中途关闭了面板） */
  markPlayed: () => void;
}

/** 组件内部生成的无障碍文案 */
export interface TurnCelebrationLabels {
  /** 已完成步骤列表的默认无障碍名称 */
  stepsList: string;
}

export interface TurnCelebrationProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * 回合唯一 id，一次性播放记录按 id 记忆。
   * 同一组件实例复用于新回合时，应以 key={turnId} 强制重挂载获得新一轮裁决。
   */
  turnId: string;
  /** 回合完成时刻（毫秒时间戳）；缺省或超过 4 秒前的旧回合直接呈现静态完成态 */
  completedAt?: number;
  /** 已完成的步骤清单，文本始终可读、不依赖动画 */
  steps: TurnCelebrationStep[];
  /** 视觉变体：steps 步骤气泡点亮，constellation 星座网络描画，默认 steps */
  variant?: TurnCelebrationVariant;
  /** 播放窗口时长（毫秒）上限；缺省按步骤数与编排节奏自动推导 */
  durationMs?: number;
  /** 覆盖组件内部默认无障碍文案 */
  labels?: Partial<TurnCelebrationLabels>;
}
const position = ({ x, y }: ConstellationPoint) => ({ left: `${x}%`, top: `${(y / 44) * 100}%` });

const Edge = ({
  edge,
  delay,
  playing,
}: {
  edge: ConstellationLayout["edges"][number];
  delay: number;
  playing: boolean;
}) => {
  const { from, to } = edge;
  const x = to.x * 4;
  const y = to.y * 3;
  const d = `M${from.x * 4} ${from.y * 3} C${(from.x + to.x) * 2} ${from.y * 3} ${x} ${y - 42} ${x} ${y}`;
  const timing = `${TC_EDGE_DRAW_MS}ms cubic-bezier(.45,0,.25,1) ${delay}ms both`;
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <path d={d} strokeOpacity={0.13} strokeWidth={1.5} />
      <path
        data-slot="turn-celebration-edge"
        d={d}
        pathLength={1}
        strokeDasharray="1"
        strokeOpacity={0.55}
        strokeWidth={1.5}
        style={playing ? { animation: `mtc-edge-draw ${timing}` } : undefined}
      />
      {playing && (
        <path
          data-slot="turn-celebration-edge-pulse"
          d={d}
          pathLength={1}
          strokeDasharray="0.12 1"
          strokeWidth={3}
          style={{ animation: `mtc-edge-pulse ${timing}` }}
        />
      )}
    </g>
  );
};

const Star = ({
  point,
  hub,
  delay,
  playing,
}: {
  point: ConstellationPoint;
  hub: boolean;
  delay: number;
  playing: boolean;
}) => {
  const timing = `${TC_NODE_POP_MS}ms ease-out ${delay}ms both`;
  return (
    <span className="absolute -translate-x-1/2 -translate-y-1/2" style={position(point)}>
      {playing && (
        <span
          className="absolute inset-0 rounded-full border border-solid border-current"
          style={{ animation: `mtc-ring ${timing}` }}
        />
      )}
      <span
        data-slot={hub ? "turn-celebration-hub" : "turn-celebration-node"}
        className={
          hub
            ? "flex size-11 items-center justify-center rounded-full border border-solid border-card bg-signal text-signal-foreground shadow-md ring-6 ring-info/10"
            : "flex size-5 items-center justify-center rounded-full bg-card ring-4 ring-info/10"
        }
        style={playing ? { animation: `mtc-node ${timing}` } : undefined}
      >
        {hub ? (
          <Sparkles className="size-5 fill-current" />
        ) : (
          <Sparkle className="size-3.5 fill-current" />
        )}
      </span>
    </span>
  );
};

interface SkyProps {
  layout: ConstellationLayout;
  offset: number;
  playing: boolean;
}

const Sky = ({ layout, offset, playing }: SkyProps) => (
  <div aria-hidden="true" className="pointer-events-none relative">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_50%_at_50%_50%,var(--ui-info),transparent)] opacity-10" />
    <svg
      data-slot="turn-celebration-network"
      aria-hidden="true"
      className="relative block w-full"
      width="100%"
      height="132"
      viewBox="0 0 400 132"
      preserveAspectRatio="none"
    >
      {layout.edges.map((edge, i) => (
        <Edge key={i} edge={edge} delay={edgeDelay(offset + i)} playing={playing} />
      ))}
    </svg>
    <StarField layout={layout} offset={offset} playing={playing} />
    <Star
      point={layout.hub}
      hub
      playing={playing}
      delay={TC_HUB_MS + edgeDelay(offset) - edgeDelay(0)}
    />
    {layout.nodes.map((node, i) => (
      <Star
        key={i}
        point={node}
        hub={false}
        playing={playing}
        delay={edgeDelay(offset + i) + TC_EDGE_DRAW_MS - 100}
      />
    ))}
  </div>
);

const StarField = ({ layout, offset, playing }: SkyProps) => (
  <span data-slot="turn-celebration-particles" aria-hidden="true" className="absolute inset-0">
    {layout.sparkles.map((spark, i) => (
      <span key={i} className="absolute" style={position(spark)}>
        <span className="absolute size-0.5 rounded-full bg-current opacity-40" />
        {playing && (
          <Sparkle
            data-slot="turn-celebration-sparkle"
            className="absolute -translate-x-1/2 -translate-y-1/2 fill-current"
            size={spark.size}
            style={{
              animation: `mtc-sparkle ${spark.durationMs}ms ease-in-out ${spark.delayMs + edgeDelay(offset) - edgeDelay(0)}ms both`,
            }}
          />
        )}
      </span>
    ))}
  </span>
);

interface ConstellationViewProps {
  steps: TurnCelebrationStep[];
  playing: boolean;
  seed: string;
  listLabel: string;
}

const ConstellationView = ({ steps, playing, seed, listLabel }: ConstellationViewProps) => {
  if (steps.length === 0) return null;
  const rows = Math.ceil(steps.length / 5);
  const columns = Math.ceil(steps.length / rows);
  return Array.from({ length: rows }, (_, row) => {
    const offset = row * columns;
    const count = Math.min(columns, steps.length - offset);
    const layout = constellationLayout(count, `${seed}:${row}`);
    return (
      <div key={row}>
        <Sky layout={layout} offset={offset} playing={playing} />
        <ol
          aria-label={listLabel}
          data-slot="turn-celebration-list"
          start={offset + 1}
          className={turnCelebrationListVariants()}
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {steps.slice(offset, offset + count).map((step) => (
            <li
              key={step.id}
              data-slot="turn-celebration-step"
              className={turnCelebrationStepVariants()}
            >
              <span className={turnCelebrationLabelVariants()}>{step.label}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  });
};
const Ember = ({ ember }: { ember: EmberPhase }) => (
  <Sparkle
    data-slot="turn-celebration-ember"
    className="absolute top-1/2 left-1/2 fill-current text-success"
    size={ember.size}
    style={
      {
        marginLeft: ember.offsetX - ember.size / 2,
        marginTop: -ember.size / 2,
        animation: `mtc-ember ${ember.durationMs}ms ease-out ${ember.delayMs}ms both`,
        "--mtc-drift-x": `${ember.driftX}px`,
      } as CSSProperties
    }
  />
);

const Badge = ({ index, playing }: { index: number; playing: boolean }) => {
  const animate = (name: string): CSSProperties | undefined =>
    playing
      ? {
          animationName: name,
          animationDuration: `${TC_STEP_FLIP_MS}ms`,
          animationDelay: `${stepDelay(index)}ms`,
          animationTimingFunction: "ease-out",
          animationFillMode: "both",
        }
      : undefined;
  return (
    <span
      data-slot="turn-celebration-badge"
      className={turnCelebrationBadgeVariants()}
      style={animate("mtc-badge")}
    >
      <span
        data-slot="turn-celebration-number"
        className={turnCelebrationNumberVariants()}
        style={animate("mtc-number")}
      >
        {index + 1}
      </span>
      <svg
        data-slot="turn-celebration-check"
        className={turnCelebrationCheckVariants()}
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={12}
        style={animate("mtc-check")}
      >
        <path d="M2 6.3 4.7 9 10 3.5" />
      </svg>
    </span>
  );
};

const Track = ({ index, playing }: { index: number; playing: boolean }) => (
  <span
    aria-hidden="true"
    className="absolute top-3.5 right-[calc(50%+1.375rem)] h-0.5 w-[calc(100%-2.75rem)] rounded-full bg-muted"
  >
    <span
      className="block size-full origin-left rounded-full bg-success/45"
      style={
        playing
          ? {
              animation: `mtc-track ${TC_STEP_STAGGER_MS}ms ease-in-out ${stepDelay(index - 1) + TC_STEP_FLIP_MS * 0.35}ms both`,
            }
          : undefined
      }
    />
  </span>
);

interface StepsViewProps {
  steps: TurnCelebrationStep[];
  playing: boolean;
  seed: string;
  listLabel: string;
}

const StepsView = ({ steps, playing, seed, listLabel }: StepsViewProps) => {
  const embers = playing ? emberPhases(steps.length, seed) : [];
  const columns = Math.max(1, Math.min(steps.length, 5));
  return (
    <ol
      aria-label={listLabel}
      data-slot="turn-celebration-list"
      className={turnCelebrationListVariants()}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => (
        <li
          key={step.id}
          data-slot="turn-celebration-step"
          className={turnCelebrationStepVariants()}
        >
          {index % columns !== 0 && <Track index={index} playing={playing} />}
          <span aria-hidden="true" className="relative inline-flex">
            <Badge index={index} playing={playing} />
            {playing && (
              <span
                data-slot="turn-celebration-particles"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                {embers.map(
                  (ember, i) => ember.stepIndex === index && <Ember key={i} ember={ember} />,
                )}
              </span>
            )}
          </span>
          <span className={turnCelebrationLabelVariants()}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
};
const stepDelay = (index: number) => TC_STEP_FIRST_MS + index * TC_STEP_STAGGER_MS;
const edgeDelay = (index: number) => TC_EDGE_FIRST_MS + index * TC_EDGE_STAGGER_MS;

export const stepsPlayMs = (stepCount: number): number =>
  stepDelay(Math.max(0, stepCount - 1)) + TC_STEP_FLIP_MS + TC_EMBER_MS;

export const constellationPlayMs = (stepCount: number): number =>
  edgeDelay(Math.max(0, stepCount - 1)) + TC_EDGE_DRAW_MS + TC_NODE_POP_MS;

// 粒子相位在服务端、客户端和重渲染时保持一致。
const createSeededRandom = (seed: string): (() => number) => {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  }
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 10000) / 10000;
  };
};

interface ConstellationPoint {
  x: number;
  y: number;
}

type ConstellationLane = "high" | "low";

interface ConstellationNode extends ConstellationPoint {
  lane: ConstellationLane;
}

interface ConstellationLayout {
  hub: ConstellationPoint;
  nodes: ConstellationNode[];
  edges: { from: ConstellationPoint; to: ConstellationPoint }[];
  sparkles: { x: number; y: number; size: number; delayMs: number; durationMs: number }[];
}

const HUB: ConstellationPoint = { x: 50, y: 12 };

export const constellationLayout = (count: number, seed: string): ConstellationLayout => {
  const rand = createSeededRandom(seed);
  const nodes = Array.from({ length: count }, (_, i): ConstellationNode => {
    const x = ((i + 0.5) / count) * 100;
    const high = Math.abs(x - HUB.x) > 25;
    return { x, y: high ? 34 : 38, lane: high ? "high" : "low" };
  });
  const edges = nodes.map((to) => ({ from: HUB, to }));
  const sparkles = Array.from({ length: TC_SPARKLE_COUNT }, (_, i) => ({
    x: 5 + ((i + rand()) / TC_SPARKLE_COUNT) * 90,
    y: 3 + rand() * 27,
    size: 5 + rand() * 7,
    delayMs: Math.round(TC_EDGE_FIRST_MS + rand() * 500),
    durationMs: 600 + Math.round(rand() * 200),
  }));
  return { hub: HUB, nodes, edges, sparkles };
};

interface EmberPhase {
  stepIndex: number;
  offsetX: number;
  driftX: number;
  size: number;
  delayMs: number;
  durationMs: number;
}

export const emberPhases = (stepCount: number, seed: string): EmberPhase[] => {
  if (!stepCount) return [];
  const count = Math.min(TC_EMBER_MAX, Math.max(TC_EMBER_MIN, stepCount * 2));
  const rand = createSeededRandom(`${seed}:ember`);
  return Array.from({ length: count }, (_, i) => {
    const stepIndex = i % stepCount;
    const side = Math.floor(i / stepCount) % 2 === 0 ? -1 : 1;
    return {
      stepIndex,
      offsetX: side * 6,
      driftX: side * (6 + rand() * 12),
      size: 4 + rand() * 5,
      delayMs: Math.round(stepDelay(stepIndex) + TC_STEP_FLIP_MS * 0.3 + rand() * 90),
      durationMs: Math.round(TC_EMBER_MS + rand() * 160),
    };
  });
};
/** 新鲜度窗口（毫秒）：完成超过这么久的回合不值得再庆祝 */
const FRESH_WINDOW_MS = 4000;

/**
 * 播放记录：模块级集合，跨挂载记忆哪些回合已经庆祝过。
 * 刻意的模块级语义——防重放必须穿透标签页切换与会话窗口重排导致的重挂载。
 */
const playedTurns = new Set<string>();

/** 挂载瞬间的裁决：新鲜、未播放过的回合才允许播放 */
const decideInitialPlay = (turnId: string, completedAt: number | undefined): boolean => {
  if (completedAt === undefined || playedTurns.has(turnId)) return false;
  const age = Date.now() - completedAt;
  // 未来时刻（时钟偏移）视为非法输入，不播放
  return age >= 0 && age < FRESH_WINDOW_MS;
};

/**
 * 裁决一个回合此刻是否处于庆祝播放窗口内。
 * 返回 { shouldPlay, markPlayed }；markPlayed 用于提前结束播放（并记入播放记录）。
 */
export function useTurnCelebration({
  turnId,
  completedAt,
  durationMs,
}: UseTurnCelebrationOptions): UseTurnCelebrationResult {
  const [fresh] = useState(() => decideInitialPlay(turnId, completedAt));
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!fresh) return;
    // 播放一开始即记入播放记录：即便中途卸载，重挂载也不重播
    playedTurns.add(turnId);
    const timer = window.setTimeout(() => setDone(true), Math.max(0, durationMs));
    return () => window.clearTimeout(timer);
  }, [turnId, fresh, durationMs]);

  const markPlayed = useCallback(() => {
    playedTurns.add(turnId);
    setDone(true);
  }, [turnId]);

  return { shouldPlay: fresh && !done, markPlayed };
}
/** 减弱动效偏好：SSR 与水合期保守视为不减弱，客户端订阅媒体查询变化 */
const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 挂载期判断媒体能力是否可用（SSR/jsdom 缺 matchMedia 时保守降级订阅为空操作） */
const canMatchMedia = (): boolean =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

/** 订阅 prefers-reduced-motion 的响应式 hook；环境不支持时视为 false */
const useReducedMotion = (): boolean =>
  useSyncExternalStore(
    canMatchMedia() ? subscribeReducedMotion : () => () => {},
    canMatchMedia() ? readReducedMotion : () => false,
    () => false,
  );

const DEFAULT_TURN_CELEBRATION_LABELS = {
  stepsList: "已完成步骤",
} as const;

export const TurnCelebration = ({
  turnId,
  completedAt,
  steps,
  variant = "steps",
  durationMs,
  labels,
  className,
  ...props
}: TurnCelebrationProps) => {
  const reducedMotion = useReducedMotion();
  // 播放窗口缺省按步骤数与变体编排节奏推导，保证所有错峰动画播完再收口
  const playMs =
    durationMs ??
    (variant === "constellation" ? constellationPlayMs(steps.length) : stepsPlayMs(steps.length));
  const { shouldPlay } = useTurnCelebration({ turnId, completedAt, durationMs: playMs });
  // 减弱动效：跳过全部庆祝动画，步骤直接呈现完成态（静态帧与动画收尾完全一致）
  const playing = shouldPlay && !reducedMotion;
  const seed = `turn-celebration:${turnId}`;
  const listLabel = labels?.stepsList ?? DEFAULT_TURN_CELEBRATION_LABELS.stepsList;

  return (
    <div
      data-slot="turn-celebration"
      data-variant={variant}
      data-playing={playing ? "true" : "false"}
      className={cn(turnCelebrationRootVariants({ variant }), className)}
      {...props}
    >
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-turn-celebration">{TURN_CELEBRATION_STYLE_TEXT}</style>
      {variant === "constellation" ? (
        <ConstellationView steps={steps} playing={playing} seed={seed} listLabel={listLabel} />
      ) : (
        <StepsView steps={steps} playing={playing} seed={seed} listLabel={listLabel} />
      )}
    </div>
  );
};
