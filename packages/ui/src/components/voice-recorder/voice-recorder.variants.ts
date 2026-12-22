/**
 * VoiceRecorder 的样式定义与波形几何常量。
 *
 * 波形是右对齐的流动窗口：最新电平永远落在最右侧竖条，
 * 历史电平依次向左排开，溢出容器裁切。
 * 竖条的几何映射（电平 → scaleY/不透明度）与 Tailwind 类名集中在此，
 * rAF 绘制循环只负责把这些参数直写进 DOM style。
 */
import { cva } from "class-variance-authority";
import type { VoiceRecorderLabels, VoiceRecorderState } from "./voice-recorder.types.js";

/** VoiceRecorder 默认文案 */
export const DEFAULT_VOICE_RECORDER_LABELS: VoiceRecorderLabels = {
  idle: "待录音",
  recording: (duration) => `正在录音 ${duration}`,
  error: "录音失败，请重试",
  cancel: "取消录音",
  confirm: "确认录音",
};

/** 静默基线：无电平输入时竖条的 scaleY 高度 */
export const VOICE_BAR_REST_SCALE = 0.14;
/** 竖条基准不透明度与电平增益幅度 */
export const VOICE_BAR_BASE_OPACITY = 0.35;
export const VOICE_BAR_OPACITY_GAIN = 0.55;

/** 电平 → scaleY：静音也有可见的基线细条，最大电平拉满整高 */
export const levelToScale = (level: number, reduced: boolean): number => {
  if (reduced) return Math.max(0.3, Math.min(1, level));
  return Math.max(VOICE_BAR_REST_SCALE, Math.min(1, level));
};

/** 电平 → 不透明度：响亮的电平更实，安静的电平更虚 */
export const levelToOpacity = (level: number): number =>
  Math.min(1, VOICE_BAR_BASE_OPACITY + level * VOICE_BAR_OPACITY_GAIN);

/** 根容器：composer 内嵌的胶囊条 */
export const voiceRecorderRootVariants = cva(
  "flex h-9 w-full min-w-0 items-center gap-2 rounded-full px-2 font-sans ring-1 ring-border ring-inset data-disabled:opacity-50",
  {
    variants: {
      state: {
        idle: "bg-muted/50",
        recording: "bg-muted/50",
        error: "bg-destructive/6 text-destructive ring-destructive/25",
      } satisfies Record<VoiceRecorderState, string>,
    },
    defaultVariants: { state: "idle" },
  },
);

/** 波形容器：右对齐的流动窗口，溢出裁切 */
export const voiceRecorderWaveformVariants = cva(
  "flex h-6 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden",
);

/** 单根竖条：变换原点居中，scaleY 由 rAF 直写；reduced-motion 下取消过渡 */
export const voiceRecorderBarVariants = cva(
  "h-full w-0.5 shrink-0 origin-center rounded-full transition-[transform,opacity] duration-(--ui-duration-instant) ease-out motion-reduce:transition-none",
  {
    variants: {
      state: {
        idle: "bg-muted-foreground/50",
        recording: "bg-foreground",
        error: "bg-destructive",
      } satisfies Record<VoiceRecorderState, string>,
    },
    defaultVariants: { state: "idle" },
  },
);

/** 状态行（role=status）：录音文案 + tabular-nums 等宽计时 */
export const voiceRecorderStatusVariants = cva(
  "flex shrink-0 items-center gap-1.5 text-sm leading-none font-medium text-muted-foreground tabular-nums",
);

/** 录音中的红色指示点（静态圆点，动画闪烁由波形本身承担） */
export const voiceRecorderDotVariants = cva(
  "inline-block size-1.5 shrink-0 rounded-full bg-destructive",
);

/** 错误文案（role=alert） */
export const voiceRecorderErrorVariants = cva(
  "shrink-0 text-sm leading-none font-medium text-destructive",
);

/** 圆形操作按钮：取消为次级，确认为主色 */
export const voiceRecorderButtonVariants = cva(
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1",
  {
    variants: {
      tone: {
        cancel: "bg-secondary text-secondary-foreground hover:bg-accent",
        confirm: "bg-primary text-primary-foreground hover:bg-primary/90",
      },
    },
    defaultVariants: { tone: "cancel" },
  },
);
