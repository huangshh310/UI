/**
 * TurnCelebration 的 steps 变体视图：横向流式步骤清单。
 *
 * 编排（纯 CSS 关键帧驱动，错峰由内联 animation-delay 表达）：
 * 编号徽章自下方弹起 → 数字退场同时徽章填充 success → 勾选描画 →
 * 余烬粒子自徽章升起飘散。完成态就是动画的收尾帧，播放结束无任何跳变。
 */
import type { CSSProperties } from "react";
import type { TurnCelebrationStep } from "./turn-celebration.types.js";
import type { EmberPhase } from "./turn-celebration-choreography.js";
import { emberPhases } from "./turn-celebration-choreography.js";
import {
  TC_STEP_FIRST_MS,
  TC_STEP_FLIP_MS,
  TC_STEP_STAGGER_MS,
  turnCelebrationBadgeVariants,
  turnCelebrationCheckVariants,
  turnCelebrationLabelVariants,
  turnCelebrationListVariants,
  turnCelebrationNumberVariants,
  turnCelebrationStepVariants,
} from "./turn-celebration.variants.js";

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
export const StepsView = ({ steps, playing, seed }: StepsViewProps) => {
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
