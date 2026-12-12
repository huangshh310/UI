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
import {
  type CSSProperties,
  type ComponentProps,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

/* ---------- steps 变体：徽章与余烬的时序 ---------- */

/** 第一个徽章开始播放的延迟（毫秒）：让庆祝先深呼吸半拍 */
export const TC_STEP_FIRST_MS = 240;
/** 相邻步骤徽章的错峰间隔（毫秒） */
export const TC_STEP_STAGGER_MS = 150;
/** 单个徽章「数字 → 勾选」翻转的动画时长（毫秒） */
export const TC_STEP_FLIP_MS = 1500;
/** 余烬粒子漂浮时长基准（毫秒） */
export const TC_EMBER_MS = 1100;
/** 余烬粒子总数下限（即使只有两步也保有一丝庆祝感） */
export const TC_EMBER_MIN = 6;
/** 余烬粒子总数上限：克制是庆祝动画的第一美德 */
export const TC_EMBER_MAX = 10;

/* ---------- constellation 变体：星座网络的时序 ---------- */

/** 中枢亮起的延迟（毫秒） */
export const TC_HUB_MS = 120;
/** 第一段连线开始描画的延迟（毫秒） */
export const TC_EDGE_FIRST_MS = 300;
/** 相邻连线段的错峰间隔（毫秒） */
export const TC_EDGE_STAGGER_MS = 110;
/** 单段连线的描画时长（毫秒） */
export const TC_EDGE_DRAW_MS = 330;
/** 节点点亮的动画时长（毫秒） */
export const TC_NODE_POP_MS = 520;
/** 星光粒子数量：克制散布 */
export const TC_SPARKLE_COUNT = 7;

/* ---------- Tailwind 类名 ---------- */

/** 根容器：steps 变体 inline-flex 横排，constellation 变体相对定位块 */
export const turnCelebrationRootVariants = cva("font-sans", {
  variants: {
    variant: {
      steps: "inline-flex max-w-full items-center",
      constellation: "relative block h-24 w-full overflow-hidden",
    },
  },
  defaultVariants: { variant: "steps" },
});

/** steps 变体的步骤列表：横向流式排布 */
export const turnCelebrationListVariants = cva(
  "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5",
  {
    variants: {
      variant: {
        steps: "",
        constellation: "absolute inset-0 block",
      },
    },
    defaultVariants: { variant: "steps" },
  },
);

/** 单个步骤的行内容器 */
export const turnCelebrationStepVariants = cva(
  "flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
  {
    variants: {
      variant: {
        steps: "",
        constellation: "absolute text-center text-xs",
      },
    },
    defaultVariants: { variant: "steps" },
  },
);

/** 编号徽章外壳：完成态为 success 实心，描边环常存（填充后与底色同色不可见），播放态由关键帧接管填充过程 */
export const turnCelebrationBadgeVariants = cva(
  "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground shadow-[inset_0_0_0_1.5px_var(--ui-success)]",
);

/** 徽章内的序号数字：完成态透明（已被勾选取代），播放态由关键帧驱动 */
export const turnCelebrationNumberVariants = cva(
  "font-mono text-[9px] leading-none font-bold tabular-nums opacity-0",
);

/** 勾选描边：完成态静态呈现，播放态由关键帧描画 */
export const turnCelebrationCheckVariants = cva("absolute inset-0 m-auto size-3");

/** 步骤文案 */
export const turnCelebrationLabelVariants = cva("truncate");

/* ---------- 注入的关键帧样式表（React 按 precedence 去重，多实例只保留一份） ---------- */

/**
 * steps 变体关键帧：
 * - 徽章：弹出 → 数字退场同时填充 success → 勾选描画，收尾与静态完成态无缝衔接
 * - 勾选/数字：在同一枚徽章的网格里叠放，各占一半时间轴
 * - 余烬：自徽章升起、侧向漂移、渐隐，参数由内联 CSS 变量逐粒子求值
 */
const STEPS_KEYFRAMES = `
@keyframes mtc-badge{
  0%{opacity:0;transform:translateY(7px) scale(0.3);background-color:transparent;color:var(--ui-success)}
  12%{opacity:1;transform:translateY(0) scale(1.18)}
  22%{transform:translateY(0) scale(1)}
  44%{background-color:transparent;color:var(--ui-success)}
  52%{transform:scale(1.12)}
  54%,100%{opacity:1;transform:translateY(0) scale(1);background-color:var(--ui-success);color:var(--ui-success-foreground)}
}
@keyframes mtc-number{
  0%{opacity:0}
  10%,38%{opacity:1;transform:scale(1)}
  48%,100%{opacity:0;transform:scale(0.45)}
}
@keyframes mtc-check{
  0%,46%{opacity:0;stroke-dashoffset:12}
  62%,100%{opacity:1;stroke-dashoffset:0}
}
@keyframes mtc-ember{
  0%{opacity:0;transform:translate(0,0) scale(0.4)}
  14%{opacity:1}
  100%{opacity:0;transform:translate(var(--mtc-drift-x,0px),-30px) scale(0.15)}
}
`;

/**
 * constellation 变体关键帧：
 * - 连线以 stroke-dashoffset 描画，亮头沿连线行驶（两段描边共用同一几何）
 * - 节点点亮时外环扩散一圈；星光缩放 + 旋转闪烁
 * - 动画参数（长度、相位、漂移）由内联 CSS 变量逐元素求值
 */
const CONSTELLATION_KEYFRAMES = `
@keyframes mtc-edge-draw{
  from{stroke-dashoffset:var(--mtc-len,20)}
  to{stroke-dashoffset:0}
}
@keyframes mtc-edge-pulse{
  0%{opacity:1;stroke-dashoffset:5}
  80%{opacity:1}
  100%{opacity:0;stroke-dashoffset:calc(var(--mtc-len,20) * -1)}
}
@keyframes mtc-node{
  0%{opacity:0;transform:scale(0.2)}
  35%{opacity:1;transform:scale(1.45)}
  78%,100%{opacity:1;transform:scale(1)}
}
@keyframes mtc-node-ring{
  0%{opacity:0.75;transform:scale(1)}
  100%{opacity:0;transform:scale(3.2)}
}
@keyframes mtc-sparkle{
  0%{opacity:0;transform:scale(0.2) rotate(0deg)}
  22%{opacity:1;transform:scale(1) rotate(28deg)}
  60%{opacity:0.85;transform:scale(0.8) rotate(52deg)}
  100%{opacity:0;transform:scale(0.25) rotate(80deg)}
}
`;

/**
 * 节点点亮的扩散环：innerHTML 无法生成的伪元素效果，
 * 以一层描边元素 + 关键帧扩散实现，仅播放态挂载。
 */
const RING_RULES = `
.mtc-ring{
  position:absolute;inset:0;border-radius:9999px;
  border:1.5px solid var(--ui-signal);opacity:0;pointer-events:none;
  animation:mtc-node-ring 560ms var(--mtc-delay,0ms) ease-out both;
}
`;

/**
 * 组件注入的内联样式表。
 * reduced-motion 双保险：JS 侧已跳过播放态渲染，此处的媒体查询
 * 保证即便消费者自行拼接近似结构也不会出现动画残留。
 */
export const TURN_CELEBRATION_STYLE_TEXT = (
  STEPS_KEYFRAMES +
  CONSTELLATION_KEYFRAMES +
  RING_RULES +
  `
@media (prefers-reduced-motion: reduce){
  [data-slot^="turn-celebration"] *{animation:none !important}
}
`
).trim();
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
}
/** 布局坐标系的高度：HTML 百分比定位与 SVG viewBox 共用 */
const SPACE_H = 44;

/** 第 i 段连线的描画延迟（毫秒） */
const edgeDelay = (index: number): number => TC_EDGE_FIRST_MS + index * TC_EDGE_STAGGER_MS;

/** 布局坐标 → 视觉百分比 */
const pct = (x: number, y: number): { left: string; top: string } => ({
  left: `${x}%`,
  top: `${(y / SPACE_H) * 100}%`,
});

/** 播放态元素的通用动画样式 */
const playAnim = (
  keyframe: string,
  durationMs: number,
  delayMs: number,
  extra?: CSSProperties,
): CSSProperties => ({
  animationName: keyframe,
  animationDuration: `${durationMs}ms`,
  animationDelay: `${delayMs}ms`,
  animationTimingFunction: "ease-out",
  animationFillMode: "both",
  ...extra,
});

/** 单段连线：基线常存，播放态加叠一条亮头脉冲线沿连线行驶 */
const Edge = ({
  from,
  to,
  index,
  playing,
}: {
  from: ConstellationPoint;
  to: ConstellationPoint;
  index: number;
  playing: boolean;
}) => {
  // 长度以布局坐标单位计：非等比拉伸下的描画节奏是近似值，一次性装饰可接受
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const geometry = { x1: from.x, y1: from.y, x2: to.x, y2: to.y };
  const shared = {
    vectorEffect: "non-scaling-stroke" as const,
    strokeLinecap: "round" as const,
    ...geometry,
  };
  return (
    <g>
      <line
        data-slot="turn-celebration-edge"
        {...shared}
        stroke="var(--ui-signal)"
        strokeOpacity={0.55}
        strokeWidth={1.25}
        strokeDasharray={playing ? len : undefined}
        style={
          playing
            ? playAnim("mtc-edge-draw", TC_EDGE_DRAW_MS, edgeDelay(index), {
                ["--mtc-len" as never]: len,
              })
            : undefined
        }
      />
      {playing && (
        <line
          data-slot="turn-celebration-edge-pulse"
          {...shared}
          stroke="var(--ui-signal-foreground)"
          strokeWidth={2.25}
          strokeDasharray={`5 ${len}`}
          style={playAnim("mtc-edge-pulse", TC_EDGE_DRAW_MS, edgeDelay(index), {
            ["--mtc-len" as never]: len,
          })}
        />
      )}
    </g>
  );
};

/** 点亮圆点（中枢与节点共用）：播放态弹出动画 + 涟漪扩散环 */
const GlowDot = ({
  x,
  y,
  size,
  delayMs,
  playing,
  slot,
}: {
  x: number;
  y: number;
  size: number;
  delayMs: number;
  playing: boolean;
  slot: string;
}) => (
  <span className="pointer-events-none absolute" style={pct(x, y)}>
    <span className="relative block" style={{ width: size, height: size, margin: -size / 2 }}>
      <span
        data-slot={slot}
        className="block size-full rounded-full bg-[radial-gradient(circle_at_38%_30%,var(--ui-signal-foreground),var(--ui-signal)_72%)] shadow-[0_0_6px_var(--ui-signal)]"
        style={playing ? playAnim("mtc-node", TC_NODE_POP_MS, delayMs) : undefined}
      />
      {playing && (
        <span className="mtc-ring" style={{ ["--mtc-delay" as never]: `${delayMs}ms` }} />
      )}
    </span>
  </span>
);

/** 星光粒子：克制散布的闪烁，仅播放态渲染 */
const Sparkles = ({ layout }: { layout: ConstellationLayout }) => (
  <>
    {layout.sparkles.map((sparkle, i) => (
      <span
        key={i}
        data-slot="turn-celebration-sparkle"
        className="absolute rounded-[1px] bg-warning"
        style={{
          ...pct(sparkle.x, sparkle.y),
          width: sparkle.size,
          height: sparkle.size,
          animationName: "mtc-sparkle",
          animationDuration: `${sparkle.durationMs}ms`,
          animationDelay: `${sparkle.delayMs}ms`,
          animationTimingFunction: "ease-in-out",
          animationFillMode: "both",
        }}
      />
    ))}
  </>
);

/** 连线网络 svg：装饰性，整体 aria-hidden */
const NetworkSvg = ({ layout, playing }: { layout: ConstellationLayout; playing: boolean }) => (
  <svg
    aria-hidden="true"
    data-slot="turn-celebration-network"
    className="absolute inset-0 size-full"
    viewBox={`0 0 100 ${SPACE_H}`}
    preserveAspectRatio="none"
  >
    {layout.edges.map((edge, index) => (
      <Edge key={index} from={edge.from} to={edge.to} index={index} playing={playing} />
    ))}
  </svg>
);

/** 装饰层：中枢、节点圆点与星光，全部精确定位于布局坐标 */
const DecorLayer = ({ layout, playing }: { layout: ConstellationLayout; playing: boolean }) => (
  <span data-slot="turn-celebration-particles" aria-hidden="true" className="absolute inset-0">
    <GlowDot
      x={layout.hub.x}
      y={layout.hub.y}
      size={10}
      delayMs={TC_HUB_MS}
      playing={playing}
      slot="turn-celebration-hub"
    />
    {layout.nodes.map((node, index) => (
      <GlowDot
        key={index}
        x={node.x}
        y={node.y}
        size={8}
        delayMs={edgeDelay(index) + TC_EDGE_DRAW_MS - 60}
        playing={playing}
        slot="turn-celebration-node"
      />
    ))}
    {playing && <Sparkles layout={layout} />}
  </span>
);

/** 步骤标签层：文本承载状态；标签避让到节点背向中枢的一侧，不与连线相交 */
const StepLabels = ({
  steps,
  layout,
}: {
  steps: TurnCelebrationStep[];
  layout: ConstellationLayout;
}) => (
  <ol data-slot="turn-celebration-list" className="absolute inset-0 m-0 list-none p-0">
    {steps.map((step, index) => {
      const node = layout.nodes[index];
      if (!node) return null;
      // 上泳道节点的标签放在节点下方（中枢来向在下，但节点间连线主要在上方穿行，
      // 标签朝下更不易压线）；下泳道节点的标签翻转到节点上方，避开中枢方向的长连线。
      // 两条泳道刻意拉开高差（见 choreography 布局），避让后互不遮挡。
      const below = node.lane === "high";
      const top = below
        ? `calc(${(node.y / SPACE_H) * 100}% + 9px)`
        : `calc(${(node.y / SPACE_H) * 100}% - 9px)`;
      return (
        <li
          key={step.id}
          data-slot="turn-celebration-step"
          className={turnCelebrationStepVariants({ variant: "constellation" })}
          style={{
            left: `${node.x}%`,
            top,
            transform: below ? "translateX(-50%)" : "translate(-50%, -100%)",
          }}
        >
          <span className={turnCelebrationLabelVariants()}>{step.label}</span>
        </li>
      );
    })}
  </ol>
);

interface ConstellationViewProps {
  steps: TurnCelebrationStep[];
  playing: boolean;
  /** 布局种子（turnId 派生）：同一回合的网络形状稳定一致 */
  seed: string;
}

/**
 * constellation 变体：节点按 x 排序连成链，连线自底部中枢逐段描出。
 * 步骤文本（li）绝对定位于节点旁，状态信息不依赖装饰图形。
 */
const ConstellationView = ({ steps, playing, seed }: ConstellationViewProps) => {
  const layout = constellationLayout(steps.length, seed);
  return (
    <>
      <NetworkSvg layout={layout} playing={playing} />
      <DecorLayer layout={layout} playing={playing} />
      <StepLabels steps={steps} layout={layout} />
    </>
  );
};
/** 勾选路径：viewBox 12×12，总长约 12 对应描画关键帧的 dashoffset */
const CHECK_PATH = "M3 6.4 5.2 8.6 9.2 4.2";

/** 徽章翻转三件套的共享动画参数：同一延迟、同一翻转时长，各自的关键帧掌管时间轴 */
const flipAnim = (index: number, playing: boolean, keyframe: string): CSSProperties | undefined =>
  playing
    ? {
        animationName: keyframe,
        animationDuration: `${TC_STEP_FLIP_MS}ms`,
        animationDelay: `${TC_STEP_FIRST_MS + index * TC_STEP_STAGGER_MS}ms`,
        animationTimingFunction: "ease-out",
        animationFillMode: "both",
      }
    : undefined;

/** 单枚余烬粒子：自徽章中心升起，水平漂移由内联 CSS 变量注入关键帧 */
const Ember = ({ ember }: { ember: EmberPhase }) => (
  <span
    data-slot="turn-celebration-ember"
    className="absolute top-1/2 left-1/2 rounded-full bg-warning"
    style={{
      width: ember.size,
      height: ember.size,
      marginLeft: `calc(${ember.offsetX.toFixed(1)}px - ${(ember.size / 2).toFixed(1)}px)`,
      marginTop: -(ember.size / 2),
      animationName: "mtc-ember",
      animationDuration: `${ember.durationMs}ms`,
      animationDelay: `${ember.delayMs}ms`,
      animationTimingFunction: "ease-out",
      animationFillMode: "both",
      ["--mtc-drift-x" as never]: `${ember.driftX.toFixed(1)}px`,
    }}
  />
);

interface StepItemProps {
  step: TurnCelebrationStep;
  index: number;
  playing: boolean;
  /** 归属本步骤的余烬（延迟已锚定本步骤的勾选时刻） */
  embers: EmberPhase[];
}

/** 单个步骤行：徽章锚点（序号 + 勾选 + 余烬挂点）与文本标签 */
const StepItem = ({ step, index, playing, embers }: StepItemProps) => (
  <li
    data-slot="turn-celebration-step"
    className={turnCelebrationStepVariants({ variant: "steps" })}
  >
    <span className="relative inline-flex shrink-0">
      <span
        data-slot="turn-celebration-badge"
        aria-hidden="true"
        className={turnCelebrationBadgeVariants()}
        style={flipAnim(index, playing, "mtc-badge")}
      >
        <span
          data-slot="turn-celebration-number"
          className={turnCelebrationNumberVariants()}
          style={flipAnim(index, playing, "mtc-number")}
        >
          {index + 1}
        </span>
        <svg
          data-slot="turn-celebration-check"
          viewBox="0 0 12 12"
          className={turnCelebrationCheckVariants()}
          style={flipAnim(index, playing, "mtc-check")}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={12}
        >
          <path d={CHECK_PATH} />
        </svg>
      </span>
      {/* 余烬锚点：粒子自徽章中心升起，装饰性 aria-hidden */}
      {playing && embers.length > 0 && (
        <span
          data-slot="turn-celebration-particles"
          aria-hidden="true"
          className="absolute inset-0"
        >
          {embers.map((ember, i) => (
            <Ember key={i} ember={ember} />
          ))}
        </span>
      )}
    </span>
    <span className={turnCelebrationLabelVariants()}>{step.label}</span>
  </li>
);

interface StepsViewProps {
  steps: TurnCelebrationStep[];
  playing: boolean;
  /** 相位种子（turnId 派生）：重渲染不洗牌、SSR 不失配 */
  seed: string;
}

/**
 * steps 变体：横向流式的已完成步骤清单。
 * 余烬总数克制在 6~10 个：预算在视图层一次算好，轮转分配到各步骤，
 * 每颗粒子的延迟锚定归属步骤的勾选描画时刻。
 */
const StepsView = ({ steps, playing, seed }: StepsViewProps) => {
  const budget = playing && steps.length > 0 ? emberPhases(steps.length, seed) : [];
  return (
    <ol
      data-slot="turn-celebration-list"
      className={turnCelebrationListVariants({ variant: "steps" })}
    >
      {steps.map((step, index) => (
        <StepItem
          key={step.id}
          step={step}
          index={index}
          playing={playing}
          embers={budget.filter((ember) => ember.stepIndex === index)}
        />
      ))}
    </ol>
  );
};
/* ---------- 播放窗口推导 ---------- */

/** steps 变体的播放窗口：最后一个徽章翻转完毕，再留余烬飘散的尾巴 */
export const stepsPlayMs = (stepCount: number): number =>
  TC_STEP_FIRST_MS + Math.max(0, stepCount - 1) * TC_STEP_STAGGER_MS + TC_STEP_FLIP_MS + 700;

/**
 * constellation 变体的播放窗口：最后一段连线描完、末节点点亮后再留一拍。
 * 星座网络是「完成的作品」常驻不撤，一次性的是描画过程本身。
 */
export const constellationPlayMs = (stepCount: number): number =>
  TC_EDGE_FIRST_MS +
  Math.max(0, stepCount - 1) * TC_EDGE_STAGGER_MS +
  TC_EDGE_DRAW_MS +
  TC_NODE_POP_MS +
  240;

/* ---------- 确定性伪随机：同一 turnId 每次渲染布局一致，SSR 安全 ---------- */

/**
 * 由 turnId 派生的稳定伪随机序列（xorshift32）。
 * 粒子相位与节点布局不允许随父组件重渲染而洗牌，
 * 也不能依赖 Math.random 导致 SSR 水合失配。
 */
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

/* ---------- constellation 布局 ---------- */

/** 星座坐标空间：viewBox="0 0 100 44"，非等比拉伸，描边以 vector-effect 保持锐利 */
interface ConstellationPoint {
  x: number;
  y: number;
}

/** 节点所在的纵向泳道：决定步骤标签避让到节点的哪一侧 */
type ConstellationLane = "high" | "low";

interface ConstellationNode extends ConstellationPoint {
  lane: ConstellationLane;
}

interface ConstellationLayout {
  /** 底部中枢：编排者所在的位置 */
  hub: ConstellationPoint;
  /** 按 x 排序后的节点链：连线沿 hub → n0 → n1 … 逐段描画 */
  nodes: ConstellationNode[];
  /** 每段连线的端点对（长度 = nodes.length） */
  edges: { from: ConstellationPoint; to: ConstellationPoint }[];
  /** 星光粒子：位置、大小与错峰延迟 */
  sparkles: { x: number; y: number; size: number; delayMs: number; durationMs: number }[];
}

/** 横向展开比例：节点带在 12%~88% 之间散布，留出边缘呼吸 */
const X_MIN = 12;
const X_SPAN = 76;
/** 上泳道的纵向中心与抖动幅度（坐标系高度 44） */
const HIGH_LANE_Y = 8;
const HIGH_LANE_JITTER = 3.5;
/** 下泳道：与上泳道拉开足够高差，折线才有「星座」的起伏感 */
const LOW_LANE_Y = 21;
const LOW_LANE_JITTER = 3;
/** 中枢位置：底部居中 */
const HUB: ConstellationPoint = { x: 50, y: 40 };

/**
 * 计算星座布局：节点在上下两条泳道间锯齿散布并按 x 排序连成链，
 * 中枢在底部居中，连线逐段（中枢 → 链首 → 链尾）描画。
 * 锯齿分布刻意拉开高差——节点挤在一条横带里时连线近乎共线，
 * 既不似星座也让步骤标签无处避让。
 * 全部坐标由 seed 决定，同一回合的布局稳定一致。
 */
export const constellationLayout = (count: number, seed: string): ConstellationLayout => {
  const rand = createSeededRandom(seed);
  const scattered = Array.from({ length: count }, (_, i) => {
    const high = i % 2 === 0;
    const baseY = high ? HIGH_LANE_Y : LOW_LANE_Y;
    const jitter = high ? HIGH_LANE_JITTER : LOW_LANE_JITTER;
    return {
      x: X_MIN + ((i + 0.35 + rand() * 0.3) / count) * X_SPAN,
      y: baseY + (rand() - 0.5) * 2 * jitter,
      lane: (high ? "high" : "low") as ConstellationLane,
    };
  });
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  const nodes: ConstellationNode[] = [...scattered].sort((a, b) => a.x - b.x);
  const chain = [HUB, ...nodes];
  const edges = nodes.map((to, i) => ({ from: chain[i] ?? HUB, to }));
  const sparkles = Array.from({ length: TC_SPARKLE_COUNT }, (_, i) => ({
    x: 6 + rand() * 88,
    y: 2 + rand() * 30,
    size: 1.6 + rand() * 1.8,
    delayMs: TC_EDGE_FIRST_MS + 160 + Math.round(rand() * 700) + i * 36,
    durationMs: 900 + Math.round(rand() * 500),
  }));
  return { hub: HUB, nodes, edges, sparkles };
};

/* ---------- 余烬相位 ---------- */

interface EmberPhase {
  /** 归属步骤序号（粒子自该徽章升起） */
  stepIndex: number;
  /** 相对徽章中心的水平偏移（px） */
  offsetX: number;
  /** 升起过程中的水平漂移（px） */
  driftX: number;
  /** 粒子直径（px） */
  size: number;
  /** 开始延迟（毫秒）：锚定归属步骤的勾选描画时刻并加抖动 */
  delayMs: number;
  /** 漂浮时长（毫秒） */
  durationMs: number;
}

/**
 * 余烬相位表：总数克制在 6~10 个，轮转分配到各步骤，
 * 相位由 seed 决定（重渲染不洗牌、SSR 不失配）。
 */
export const emberPhases = (stepCount: number, seed: string): EmberPhase[] => {
  const count = Math.min(TC_EMBER_MAX, Math.max(TC_EMBER_MIN, stepCount * 2));
  const rand = createSeededRandom(`${seed}:ember`);
  return Array.from({ length: count }, (_, i) => {
    const stepIndex = i % stepCount;
    const stepCheckMs = TC_STEP_FIRST_MS + stepIndex * TC_STEP_STAGGER_MS + TC_STEP_FLIP_MS * 0.52;
    return {
      stepIndex,
      offsetX: (rand() - 0.5) * 14,
      driftX: (rand() - 0.5) * 22,
      size: 2 + rand() * 1.8,
      delayMs: Math.round(stepCheckMs + rand() * 320),
      durationMs: Math.round(TC_EMBER_MS + rand() * 500),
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

export const TurnCelebration = ({
  turnId,
  completedAt,
  steps,
  variant = "steps",
  durationMs,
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
        <ConstellationView steps={steps} playing={playing} seed={seed} />
      ) : (
        <StepsView steps={steps} playing={playing} seed={seed} />
      )}
    </div>
  );
};
