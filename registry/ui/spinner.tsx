// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import { cn } from "@/lib/utils";
import { type CSSProperties } from "react";

export const SPINNER_RING_SIZE: Record<SpinnerSize, string> = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-7",
};

export const SPINNER_DOT_SIZE: Record<SpinnerSize, string> = {
  xs: "size-1",
  sm: "size-1.5",
  md: "size-1.5",
  lg: "size-2",
};

export const SPINNER_BARS_WRAP_SIZE: Record<SpinnerSize, string> = {
  xs: "h-3 gap-[2px]",
  sm: "h-3.5 gap-[2.5px]",
  md: "h-4.5 gap-[3px]",
  lg: "h-6 gap-[3.5px]",
};

export const SPINNER_BAR_WIDTH: Record<SpinnerSize, string> = {
  xs: "w-[2px]",
  sm: "w-[2.5px]",
  md: "w-[3px]",
  lg: "w-[3.5px]",
};
export type SpinnerSize = "xs" | "sm" | "md" | "lg";
export type SpinnerVariant = "ring" | "dots" | "bars";

export interface SpinnerProps {
  /** 尺寸预设 */
  size?: SpinnerSize;
  /** 视觉样式：环形 / 脉冲点阵 / 律动柱条 */
  variant?: SpinnerVariant;
  /** 面向屏幕阅读器的加载状态描述（配合 showLabel 可同步显示文案） */
  label?: string;
  /** 是否在图标右侧显示可见的 label 文本 */
  showLabel?: boolean;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
const RingIndicator = ({ size }: { size: SpinnerSize }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    className={cn("animate-spin motion-reduce:animate-none", SPINNER_RING_SIZE[size])}
  >
    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2.5" />
    <path
      d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const DotsIndicator = ({ size }: { size: SpinnerSize }) => (
  <span aria-hidden="true" className="inline-flex items-center gap-1">
    <span
      className={cn(
        "rounded-full bg-current animate-pulse [animation-delay:-0.3s] motion-reduce:animate-none",
        SPINNER_DOT_SIZE[size],
      )}
    />
    <span
      className={cn(
        "rounded-full bg-current animate-pulse [animation-delay:-0.15s] motion-reduce:animate-none",
        SPINNER_DOT_SIZE[size],
      )}
    />
    <span
      className={cn(
        "rounded-full bg-current animate-pulse motion-reduce:animate-none",
        SPINNER_DOT_SIZE[size],
      )}
    />
  </span>
);

const BarsIndicator = ({ size }: { size: SpinnerSize }) => (
  <span aria-hidden="true" className={cn("inline-flex items-center", SPINNER_BARS_WRAP_SIZE[size])}>
    <span
      className={cn(
        "h-[65%] rounded-full bg-current animate-pulse [animation-delay:-0.3s] motion-reduce:animate-none",
        SPINNER_BAR_WIDTH[size],
      )}
    />
    <span
      className={cn(
        "h-full rounded-full bg-current animate-pulse [animation-delay:-0.15s] motion-reduce:animate-none",
        SPINNER_BAR_WIDTH[size],
      )}
    />
    <span
      className={cn(
        "h-[65%] rounded-full bg-current animate-pulse motion-reduce:animate-none",
        SPINNER_BAR_WIDTH[size],
      )}
    />
  </span>
);

const renderIndicator = (variant: SpinnerVariant, size: SpinnerSize) => {
  if (variant === "dots") return <DotsIndicator size={size} />;
  if (variant === "bars") return <BarsIndicator size={size} />;
  return <RingIndicator size={size} />;
};

export const Spinner = ({
  size = "md",
  variant = "ring",
  label = "加载中",
  showLabel = false,
  className,
  style,
}: SpinnerProps) => (
  <output
    aria-label={label}
    data-slot="spinner"
    data-size={size}
    data-variant={variant}
    style={style}
    className={cn("inline-flex items-center justify-center gap-2 text-signal", className)}
  >
    {renderIndicator(variant, size)}
    {showLabel && (
      <span
        data-slot="spinner-label"
        className="font-sans text-xs font-medium text-muted-foreground"
      >
        {label}
      </span>
    )}
  </output>
);
