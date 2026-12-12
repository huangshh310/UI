/**
 * TurnCelebration 的 constellation 变体视图：星座网络描画。
 *
 * 编排（纯 CSS 关键帧驱动，零 rAF）：
 * 底部中枢亮起 → 连线自中枢逐段描画、亮头沿连线行驶 →
 * 节点依次点亮并扩散一圈涟漪，星光克制散布。
 * 网络是「完成的作品」常驻不撤，一次性的只是描画过程本身。
 *
 * 坐标空间为 viewBox 0 0 100 44 的非等比拉伸坐标系：
 * HTML 节点以百分比定位与 SVG 连线共用同一套布局坐标，无需测量 DOM。
 */
import type { CSSProperties } from "react";
import type { ConstellationLayout, ConstellationPoint } from "./turn-celebration-choreography.js";
import { constellationLayout } from "./turn-celebration-choreography.js";
import type { TurnCelebrationStep } from "./turn-celebration.types.js";
import {
  TC_EDGE_DRAW_MS,
  TC_EDGE_FIRST_MS,
  TC_EDGE_STAGGER_MS,
  TC_HUB_MS,
  TC_NODE_POP_MS,
  turnCelebrationLabelVariants,
  turnCelebrationStepVariants,
} from "./turn-celebration.variants.js";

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
export const ConstellationView = ({ steps, playing, seed }: ConstellationViewProps) => {
  const layout = constellationLayout(steps.length, seed);
  return (
    <>
      <NetworkSvg layout={layout} playing={playing} />
      <DecorLayer layout={layout} playing={playing} />
      <StepLabels steps={steps} layout={layout} />
    </>
  );
};
