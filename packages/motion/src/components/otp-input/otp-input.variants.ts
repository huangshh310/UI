/**
 * OtpInput 的样式定义：四种槽位形态（独立描边 / 紧凑连体分组 / 柔灰填充 / 极简下划线）与三档尺寸。
 */
import type {
  OtpInputLabels,
  OtpInputSize,
  OtpInputStatus,
  OtpInputVariant,
} from "./otp-input.types.js";

/** 默认文案 */
export const DEFAULT_OTP_INPUT_LABELS: OtpInputLabels = {
  group: "一次性验证码",
  slot: (position) => `第 ${position} 位`,
};

export const OTP_SLOT_BASE =
  "box-border appearance-none border border-solid text-center font-mono font-semibold text-foreground tabular-nums transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) outline-none focus-visible:z-10 data-disabled:pointer-events-none data-disabled:opacity-50";

export const OTP_SIZE_CLASSES: Record<OtpInputSize, string> = {
  sm: "h-10 w-9 text-sm",
  md: "h-12 w-10.5 text-base",
  lg: "h-14 w-12 text-lg",
};

export const OTP_VARIANT_CLASSES: Record<OtpInputVariant, string> = {
  default:
    "rounded-lg border-transparent bg-card shadow-xs hover:shadow-sm focus-visible:border-border-strong focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-filled:border-border-strong",
  grouped:
    "rounded-none border-border bg-card shadow-xs hover:border-border-strong focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-filled:bg-secondary/40",
  filled:
    "rounded-lg border-transparent bg-secondary/80 hover:bg-secondary focus-visible:border-border-strong focus-visible:bg-card data-filled:bg-secondary",
  underline:
    "rounded-none border-x-0 border-t-0 border-b-2 border-border bg-transparent hover:border-foreground/45 focus-visible:border-ring data-filled:border-foreground",
};

export const OTP_STATUS_CLASSES: Record<OtpInputStatus, string> = {
  default: "",
  success: "border-success/70 bg-success-soft hover:border-success focus-visible:border-success",
  error:
    "border-destructive bg-destructive-soft hover:border-destructive focus-visible:border-destructive",
};
