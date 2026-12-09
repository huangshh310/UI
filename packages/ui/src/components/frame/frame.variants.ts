/**
 * Frame 的样式定义。
 *
 * 复刻自 reui Frame 的契约模型：外壳统一持有 --frame-panel-bg /
 * --frame-panel-border-color / --frame-panel-radius 等 CSS 变量，
 * 面板在 shell 的圆角内侧同心嵌套（半径 = 外壳半径 - 内边距 - 边框 1px），
 * 因此 inverse / ghost 等变体只需在一个地方改指向，所有 panel 自动跟随。
 * stacked 把相邻面板的接缝合并成连续边框，dense 让面板与外边框齐平。
 * spacing 只调整 panel/body 与 header/footer 的内边距分级。
 */
import { cva } from "class-variance-authority";

export const frameVariants = cva(
  [
    "relative flex flex-col rounded-(--frame-radius) border border-solid border-border bg-muted/50",
    "gap-(--frame-gap) px-(--frame-px) py-(--frame-py)",
    "[--frame-radius:var(--ui-radius-2xl)]",
    "[--frame-gap:0.1875rem] [--frame-px:0.1875rem] [--frame-py:0.1875rem]",
    "[--frame-panel-header-gap:0rem] [--frame-panel-footer-gap:0.25rem]",
    "[--frame-panel-bg:var(--ui-card)] [--frame-panel-border-color:var(--ui-border)]",
    // 面板圆角同心嵌套：半径比外壳小一圈内边距加边框宽度，保持弧线平行
    "[--frame-panel-radius:calc(var(--frame-radius)-var(--frame-px)-1px)]",
  ],
  {
    variants: {
      variant: {
        default: "",
        inverse:
          "[--frame-panel-bg:color-mix(in_oklch,var(--ui-muted)_55%,transparent)] border-border bg-card",
        ghost:
          "border-transparent bg-transparent [--frame-panel-radius:calc(var(--frame-radius)-var(--frame-px))]",
      },
      spacing: {
        xs: "[--frame-panel-px:0.5rem] [--frame-panel-py:0.5rem] [--frame-panel-header-px:0.5rem] [--frame-panel-header-py:0.125rem] [--frame-panel-footer-px:0.5rem] [--frame-panel-footer-py:0.125rem]",
        sm: "[--frame-panel-px:0.75rem] [--frame-panel-py:0.875rem] [--frame-panel-header-px:0.75rem] [--frame-panel-header-py:0.375rem] [--frame-panel-footer-px:0.75rem] [--frame-panel-footer-py:0.375rem]",
        default:
          "[--frame-panel-px:1rem] [--frame-panel-py:1rem] [--frame-panel-header-px:1rem] [--frame-panel-header-py:0.5rem] [--frame-panel-footer-px:1rem] [--frame-panel-footer-py:0.5rem]",
        lg: "[--frame-panel-px:1.25rem] [--frame-panel-py:1.25rem] [--frame-panel-header-px:1.25rem] [--frame-panel-header-py:0.625rem] [--frame-panel-footer-px:1.25rem] [--frame-panel-footer-py:0.625rem]",
      },
      stacked: {
        // 相邻面板合并接缝：上面板去底角去伪阴影，下面板去顶角共享边框
        true: [
          "gap-0",
          "*:has-[+[data-slot=frame-panel]]:rounded-b-none",
          "*:has-[+[data-slot=frame-panel]]:before:hidden",
          "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:rounded-t-none",
          "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:border-t-0",
        ],
        false: "",
      },
      dense: {
        // 面板与外边框齐平：负外边距吞掉外壳 padding，圆角与外壳一致
        true: "p-0 gap-0 [--frame-panel-radius:var(--frame-radius)] [&_[data-slot=frame-panel]]:-mx-px [&_[data-slot=frame-panel]]:before:hidden [&_[data-slot=frame-panel]:last-child]:-mb-px [&:not(:has([data-slot=frame-panel-header]))_[data-slot=frame-panel]:first-child]:-mt-px",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      spacing: "default",
      stacked: false,
      dense: false,
    },
  },
);
