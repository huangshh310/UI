/**
 * MorphingButton 的样式映射表（不依赖 class-variance-authority）。
 */
import type {
  MorphingButtonLabels,
  MorphingButtonRadius,
  MorphingButtonSize,
  MorphingButtonStatus,
  MorphingButtonSuccessTone,
  MorphingButtonVariant,
} from "./morphing-button.types.js";

/** 各阶段的默认文字：中性措辞，具体业务动作由使用者经 labels 提供 */
export const DEFAULT_MORPHING_BUTTON_LABELS: MorphingButtonLabels = {
  idle: "提交",
  loading: "处理中…",
  success: "已完成",
  error: "操作失败",
};

export const MORPHING_BASE_CLASSES =
  "m-0 box-border inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center overflow-hidden border border-solid font-sans font-medium tracking-[-0.01em] whitespace-nowrap select-none transition-[background-color,border-color,color,transform,box-shadow] duration-(--ui-duration-normal) ease-out active:scale-[0.98] motion-reduce:active:scale-100 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 data-[status=loading]:cursor-progress [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

const IDLE_VARIANT_CLASSES: Record<MorphingButtonVariant, string> = {
  primary: "border-transparent bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
  signal: "border-transparent bg-signal text-signal-foreground shadow-xs hover:bg-signal/92",
  outline:
    "border-transparent bg-card text-foreground shadow-xs hover:bg-accent/60 hover:shadow-sm",
};

const SUCCESS_TONE_CLASSES: Record<MorphingButtonSuccessTone, string> = {
  primary: "border-transparent bg-primary text-primary-foreground shadow-xs",
  signal: "border-transparent bg-signal text-signal-foreground shadow-xs",
  emerald: "border-transparent bg-success text-success-foreground shadow-xs",
};

const ERROR_CLASSES = "border-transparent bg-destructive-soft text-destructive";

export const MORPHING_SIZE_CLASSES: Record<MorphingButtonSize, string> = {
  sm: "h-7 px-3 text-xs",
  md: "h-8 px-3.5 text-[13px]",
  lg: "h-9 px-4 text-sm",
};

export const MORPHING_RADIUS_CLASSES: Record<MorphingButtonRadius, string> = {
  pill: "rounded-full",
  default: "rounded-lg",
};

/** 根据当前阶段与主题变体解析表面色调 */
export const resolveMorphingTone = (
  status: MorphingButtonStatus,
  variant: MorphingButtonVariant,
  successTone: MorphingButtonSuccessTone,
): string => {
  if (status === "success") return SUCCESS_TONE_CLASSES[successTone];
  if (status === "error") return ERROR_CLASSES;
  return IDLE_VARIANT_CLASSES[variant];
};
