// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TurnDots：3×3 相位状态点阵指示器。
 *
 * 九个点共享同一批纯 CSS 关键帧，相位差异由「关键帧 + 时长 + 负延迟」
 * 的组合表达；多实例共存时没有任何共享时钟或 JS 定时器的开销。
 * 页面不可见（document.hidden）时通过 animation-play-state 暂停动画，
 * 尊重 prefers-reduced-motion：降级为静态帧，相位由冻结图案与语义色区分。
 */

import { cn } from "@/lib/utils";
import { type CSSProperties, type ComponentProps, useEffect, useState } from "react";

/** 每个相位默认的无障碍中文文案 */
export const TURN_DOTS_PHASE_LABELS: Record<TurnDotsPhase, string> = {
  thinking: "思考中",
  execute: "执行中",
  read: "阅读中",
  search: "检索中",
  write: "写入中",
  compacting: "压缩上下文中",
};

/**
 * 每个相位的语义色（使用现有 --ui-* token，深浅主题自动适配）。
 * 动画运行时是相位的第一重编码；prefers-reduced-motion 下降级为
 * 静态帧后，颜色成为区分相位的主要线索。
 */
export const TURN_DOTS_PHASE_COLORS: Record<TurnDotsPhase, string> = {
  thinking: "var(--ui-signal)",
  execute: "var(--ui-success)",
  read: "var(--ui-foreground)",
  search: "var(--ui-warning)",
  write: "var(--ui-destructive)",
  compacting: "var(--ui-muted-foreground)",
};

/** 单个圆点的动画编排参数 */
export interface TurnDotsDotTiming {
  /** 引用的关键帧名 */
  keyframe: string;
  /** 动画时长（毫秒） */
  duration: number;
  /** 负延迟相位偏移（毫秒），让九个点在同一循环中错开 */
  delay: number;
}

/** 一个相位的完整编排：逐点动画参数 + 减弱动效下的静态帧 */
export interface TurnDotsPhaseConfig {
  /** 9 个点各自的动画参数（索引 = row*3+col） */
  dots: TurnDotsDotTiming[];
  /** prefers-reduced-motion 降级时的静态不透明度（冻结帧） */
  staticOpacity: number[];
  /** 减弱动效静态帧的额外位移/缩放（仅 compacting 使用） */
  staticTransform?: string[];
}

/** 外圈顺时针顺序（不含中心点 4） */
const RING_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];

/** 动画基准亮度：静默与点亮两档 */
const DIM = 0.22;

/**
 * thinking：九个点使用互质时长（1840~2200ms）加错开的负延迟，
 * 各点周期互不同步，叠加后呈现缓慢、去相关的明暗呼吸。
 * 更低的频率让「思考」读起来是沉吟而不是焦躁的闪烁。
 */
const thinkingConfig = (): TurnDotsPhaseConfig => {
  const durations = [1980, 2120, 1890, 2200, 1840, 2060, 1940, 2160, 1910];
  return {
    dots: durations.map((duration, i) => ({
      keyframe: "mtd-td-twinkle",
      duration,
      delay: -((i * 211) % duration),
    })),
    staticOpacity: [0.9, 0.32, 0.62, 0.38, 1, 0.5, 0.72, 0.42, 0.84],
  };
};

/**
 * execute：外圈 8 点共享一段带拖尾的追逐关键帧，负延迟按顺时针等差错开 T/8，
 * 任意时刻恰好 2~3 个点处于点亮段，亮度拖尾沿环传递；中心点缓慢脉动。
 */
const executeConfig = (): TurnDotsPhaseConfig => {
  const duration = 1100;
  const dots: TurnDotsDotTiming[] = Array.from({ length: 9 }, () => ({
    keyframe: "mtd-td-core",
    duration,
    delay: 0,
  }));
  RING_ORDER.forEach((dotIndex, k) => {
    dots[dotIndex] = {
      keyframe: "mtd-td-trail",
      duration,
      delay: -Math.round((k * duration) / 8),
    };
  });
  return {
    dots,
    // 静态帧：追逐头部最亮，沿顺时针方向衰减，中心常亮
    staticOpacity: (() => {
      const out = Array<number>(9).fill(DIM);
      out[4] = 0.72;
      RING_ORDER.forEach((dotIndex, k) => {
        out[dotIndex] = k === 0 ? 1 : k === 1 ? 0.6 : k === 2 ? 0.34 : DIM;
      });
      return out;
    })(),
  };
};

/**
 * read：负延迟按 x+y（列+行）对角线分组错开，亮度拖尾沿对角线扫掠。
 */
const readConfig = (): TurnDotsPhaseConfig => {
  const duration = 1500;
  return {
    dots: Array.from({ length: 9 }, (_, i) => {
      const row = Math.floor(i / 3);
      const col = i % 3;
      return {
        keyframe: "mtd-td-trail",
        duration,
        delay: -Math.round(((col + row) * duration) / 7),
      };
    }),
    // 静态帧：冻结在主对角线波峰，沿对角线方向衰减
    staticOpacity: [0.4, 0.75, 0.4, 0.75, 1, 0.75, 0.4, 0.75, 0.4],
  };
};

/**
 * search：mtd-td-scan 在循环边界（0%/100%）达到峰值、中点最暗，
 * 因此负延迟量直接等于峰值的全局时刻。左右两列整周期各点亮一次，
 * 中列半周期双次点亮，整周期内列亮度依次为 左→中→右→中，来回扫描。
 */
const searchConfig = (): TurnDotsPhaseConfig => {
  const duration = 1600;
  return {
    dots: Array.from({ length: 9 }, (_, i) => {
      const col = i % 3;
      if (col === 1) {
        // 中列半周期：在 1/4 与 3/4 处各点亮一次，承接左右两侧的往返
        return { keyframe: "mtd-td-scan", duration: duration / 2, delay: -duration / 4 };
      }
      return {
        keyframe: "mtd-td-scan",
        duration,
        delay: col === 2 ? -duration / 2 : 0,
      };
    }),
    // 静态帧：左列亮起，扫描正从左向右行进
    staticOpacity: [1, 0.55, DIM, 1, 0.55, DIM, 1, 0.55, DIM],
  };
};

/**
 * write：逐格顺序填充。每个点引用自己序号专属的累积关键帧 mtd-td-write-N，
 * 点亮后保持到整盘末尾再同步熄灭，循环往复。动画时长按 9 格均匀切分。
 */
const writeConfig = (): TurnDotsPhaseConfig => {
  const duration = 1800;
  return {
    dots: Array.from({ length: 9 }, (_, i) => ({
      keyframe: `mtd-td-write-${i}`,
      duration,
      delay: 0,
    })),
    // 静态帧：已填 5 格保持点亮，第 6 格正在落下，其余等待
    staticOpacity: [1, 1, 1, 1, 1, 0.75, DIM, DIM, DIM],
  };
};

/**
 * compacting：所有点同步向中心位移再弹回。九个点各自的内联
 * --mtd-tx/--mtd-ty 指明指向中心的方向，关键帧里的 var() 在每点上独立求值。
 */
const compactingConfig = (): TurnDotsPhaseConfig => {
  const duration = 1200;
  return {
    dots: Array.from({ length: 9 }, (_, i) => ({
      keyframe: i === 4 ? "mtd-td-contract-core" : "mtd-td-contract",
      duration,
      delay: 0,
    })),
    // 静态帧：全体半亮，向中心半收拢
    staticOpacity: Array<number>(9).fill(0.6),
    staticTransform: Array.from(
      { length: 9 },
      () => "translate(calc(var(--mtd-tx) * 0.55), calc(var(--mtd-ty) * 0.55))",
    ),
  };
};

/** 各相位的完整编排表 */
export const TURN_DOTS_PHASES: Record<TurnDotsPhase, TurnDotsPhaseConfig> = {
  thinking: thinkingConfig(),
  execute: executeConfig(),
  read: readConfig(),
  search: searchConfig(),
  write: writeConfig(),
  compacting: compactingConfig(),
};

/** 点阵几何：相邻点中心距占整体边长的比例。以 size 为 font-size 时，em 与像素尺寸同步缩放 */
export const TURN_DOTS_GRID_STEP_EM = 0.3778;

/**
 * 逐格填充关键帧：第 i 格在 i/9 处点亮并保持，88.9%（最后一格点亮完毕）
 * 之后整盘同步熄灭，循环重启。点亮沿整盘扫过即「正在写入」。
 */
const writeKeyframe = (i: number): string => {
  const light = ((i / 9) * 100).toFixed(2);
  const settle = ((i / 9 + 0.022) * 100).toFixed(2);
  return (
    `@keyframes mtd-td-write-${i}{` +
    `0%,${light}%{opacity:${DIM}}` +
    `${settle}%,88.88%{opacity:1}` +
    `92%,100%{opacity:${DIM}}}`
  );
};

/**
 * 组件注入的内联样式表。
 * 关键帧只定义一次；动画播放状态由内联 animation-play-state 控制，
 * 页面隐藏时组件把该属性置为 paused，无需重启动画。
 */
export const TURN_DOTS_STYLE_TEXT = `
@keyframes mtd-td-twinkle{
  0%,100%{opacity:${DIM}}
  9%{opacity:1}
  20%{opacity:0.55}
  36%{opacity:${DIM}}
}
@keyframes mtd-td-trail{
  0%{opacity:1}
  9%{opacity:0.6}
  20%{opacity:0.34}
  34%,100%{opacity:${DIM}}
}
@keyframes mtd-td-core{
  0%,100%{opacity:0.3}
  50%{opacity:0.68}
}
@keyframes mtd-td-scan{
  0%,100%{opacity:1}
  15%{opacity:0.55}
  30%,70%{opacity:${DIM}}
  85%{opacity:0.55}
}
${Array.from({ length: 9 }, (_, i) => writeKeyframe(i)).join("\n")}
@keyframes mtd-td-contract{
  0%,100%{opacity:0.55;transform:translate(0,0)}
  42%,58%{opacity:1;transform:translate(calc(var(--mtd-tx,0em) * 0.55),calc(var(--mtd-ty,0em) * 0.55))}
}
@keyframes mtd-td-contract-core{
  0%,100%{opacity:0.5}
  42%,58%{opacity:1}
}
@media (prefers-reduced-motion: reduce){
  .mtd-td-dot{animation: none !important}
}
`.trim();
/**
 * 智能体的工作相位。
 * 每个相位对应一种专属的点阵动画编排与语义色：
 * - thinking：推理沉思，9 点随机错落闪烁（鸢尾紫）
 * - execute：执行运行，外圈 8 点顺时针追逐（翠绿）
 * - read：阅读浏览，沿对角线波次扫掠（墨色）
 * - search：检索查找，左右来回扫描（琥珀）
 * - write：写入编辑，逐格顺序填充（朱红）
 * - compacting：压缩整理，全体向中心收缩再扩散（铅灰）
 */
export type TurnDotsPhase = "thinking" | "execute" | "read" | "search" | "write" | "compacting";

/** 组件内部生成的全部文案（各相位的默认无障碍名称） */
export interface TurnDotsLabels {
  thinking: string;
  execute: string;
  read: string;
  search: string;
  write: string;
  compacting: string;
}

export interface TurnDotsProps extends Omit<ComponentProps<"output">, "children"> {
  /** 当前智能体相位，决定点阵动画编排与语义色 */
  phase: TurnDotsPhase;
  /** 点阵边长（像素），默认 15，适合行内排版 */
  size?: number;
  /** 面向屏幕阅读器的单实例状态描述；省略时使用 labels[phase] 或相位默认文案 */
  label?: string;
  /** 覆盖各相位的默认无障碍文案 */
  labels?: Partial<TurnDotsLabels>;
}
/** 页面不可见时为 true；组件据此暂停 CSS 动画，避免后台空转 */
const useDocumentHidden = (): boolean => {
  const [hidden, setHidden] = useState(() =>
    typeof document === "undefined" ? false : document.hidden,
  );
  useEffect(() => {
    const onVisibilityChange = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);
  return hidden;
};

/** 点阵的网格坐标：索引 = row*3+col */
const positionOf = (index: number): { row: number; col: number } => ({
  row: Math.floor(index / 3),
  col: index % 3,
});

/**
 * 单个圆点的内联样式：动画参数、减弱动效降级用的静态冻结帧，
 * 以及 compacting 相位指向中心的位移方向变量。
 */
const dotStyle = (phase: TurnDotsPhase, index: number, hidden: boolean): CSSProperties => {
  const config = TURN_DOTS_PHASES[phase];
  const timing = config.dots[index]!;
  const { row, col } = positionOf(index);
  const step = TURN_DOTS_GRID_STEP_EM;
  const style = {
    animationName: timing.keyframe,
    animationDuration: `${timing.duration}ms`,
    animationDelay: `${timing.delay}ms`,
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationPlayState: hidden ? "paused" : "running",
    // 减弱动效下关键帧整体禁用，内联的静态帧自然显现
    opacity: config.staticOpacity[index] ?? 1,
    // 指向点阵中心的方向向量，供 compacting 关键帧中的 var() 逐点求值
    "--mtd-tx": `${((1 - col) * step).toFixed(4)}em`,
    "--mtd-ty": `${((1 - row) * step).toFixed(4)}em`,
  } as CSSProperties;
  const staticTransform = config.staticTransform?.[index];
  if (staticTransform) style.transform = staticTransform;
  return style;
};

export const TurnDots = ({
  phase,
  size = 15,
  label,
  labels,
  className,
  style,
  "aria-label": ariaLabelProp,
  ...props
}: TurnDotsProps) => {
  const hidden = useDocumentHidden();
  const ariaLabel = ariaLabelProp ?? label ?? labels?.[phase] ?? TURN_DOTS_PHASE_LABELS[phase];
  const gap = size * 0.133;

  return (
    <output
      aria-label={ariaLabel}
      data-slot="turn-dots"
      data-phase={phase}
      className={cn("inline-grid shrink-0 align-middle", className)}
      style={{
        width: size,
        height: size,
        fontSize: size,
        gap,
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
        color: TURN_DOTS_PHASE_COLORS[phase],
        ...style,
      }}
      {...props}
    >
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-turn-dots">{TURN_DOTS_STYLE_TEXT}</style>
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          data-slot="turn-dots-dot"
          aria-hidden="true"
          className="mtd-td-dot block size-[70%] place-self-center rounded-full bg-current"
          style={dotStyle(phase, index, hidden)}
        />
      ))}
    </output>
  );
};
