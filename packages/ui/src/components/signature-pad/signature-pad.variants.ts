/**
 * SignaturePad 的样式定义：发丝边框画布、禁用/只读态与占位提示。
 */
import { cva } from "class-variance-authority";
import type { SignaturePadLabels } from "./signature-pad.types.js";

export const signaturePadRootVariants = cva(
  "relative flex w-full flex-col overflow-hidden rounded-xl border border-solid border-border/80 bg-card font-sans transition-colors duration-(--ui-duration-fast) focus-within:border-ring dark:border-white/12",
  {
    variants: {
      disabled: {
        true: "opacity-50",
        false: "",
      },
    },
    defaultVariants: {
      disabled: false,
    },
  },
);

export const signaturePadCanvasVariants = cva(
  "block size-full touch-none outline-none select-none",
  {
    variants: {
      interactive: {
        true: "cursor-crosshair focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        false: "cursor-default",
      },
    },
    defaultVariants: {
      interactive: true,
    },
  },
);

export const signaturePadPlaceholderVariants = cva(
  "pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-sans text-sm text-muted-foreground/50 select-none",
);

/** SignaturePad 默认读屏文案 */
export const DEFAULT_SIGNATURE_PAD_LABELS: SignaturePadLabels = {
  canvas: "签名板",
  description: "使用鼠标或触控笔书写签名；Command 或 Ctrl+Z 撤销，加 Shift 重做",
};
