/**
 * IconTile 的样式定义。
 *
 * CSS 变量架构：根节点持有四个变量，让盒体、图标、圆角与内缩边距
 * 始终成比例，并可从单个 className 整体覆盖：
 *
 *   --icon-tile-size       盒体边长
 *   --icon-tile-icon-size  内部 SVG 图标尺寸
 *   --icon-tile-radius     圆角（同时驱动 frame/soft 的内层卡片）
 *   --icon-tile-inset      外层环与内层卡片之间的间距
 *
 * frame 与 soft 变体用 ::after 伪元素绘制内层卡片而不是额外节点：
 * isolate 使根节点成为层叠上下文，负 z-index 的伪元素画在根背景之上、
 * 图标之下，不需要多余 DOM。
 *
 * 色调：soft 与 solid 的填充、描边全部派生自 currentColor，
 * 默认 text-primary；消费方一个文字色类即可整体换色。
 */
import { cva } from "class-variance-authority";

export const iconTileVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center align-middle",
    "size-(--icon-tile-size) rounded-[var(--icon-tile-radius,min(var(--radius-md),calc(var(--icon-tile-size)/3)))]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-(--icon-tile-icon-size)",
  ],
  {
    variants: {
      variant: {
        /** 朴素描边表面：列表行与工具栏的安静默认形态 */
        outline: "border border-solid border-border bg-background dark:bg-input/32",
        /** 哑色凸起填充加页面色描边环，读起来像一枚实体芯片 */
        elevated:
          "border-2 border-solid border-background bg-muted text-accent-foreground shadow-[0_1px_3px_0_rgb(0_0_0/0.14)] dark:border",
        /**
         * 着色双层容器：无描边的半透明外环包着描边内卡，全部派生自 currentColor。
         * 是 frame 的安静彩色兄弟，用一个文字色类换色。
         */
        soft: [
          "isolate p-(--icon-tile-inset) bg-current/10 text-primary",
          "after:absolute after:inset-(--icon-tile-inset) after:-z-10",
          "after:rounded-[calc(var(--icon-tile-radius,min(var(--radius-md),calc(var(--icon-tile-size)/3)))-var(--icon-tile-inset))]",
          "after:border after:border-solid after:border-current/20 after:bg-current/5",
        ],
        /** 实心色调配反白图标；用 bg-* 与文字色类换色 */
        solid: "bg-primary text-primary-foreground",
        /** 双层画框：哑色外环包内嵌卡片，与 Frame 原语呼应 */
        frame: [
          "isolate border border-solid border-border bg-muted/50 p-(--icon-tile-inset)",
          "after:absolute after:inset-(--icon-tile-inset) after:-z-10",
          "after:rounded-[calc(var(--icon-tile-radius,min(var(--radius-md),calc(var(--icon-tile-size)/3)))-var(--icon-tile-inset))]",
          "after:border after:border-solid after:border-border after:bg-card after:shadow-xs",
        ],
      },
      size: {
        xs: "[--icon-tile-size:--spacing(6)] [--icon-tile-icon-size:--spacing(3.5)] [--icon-tile-inset:--spacing(0.5)]",
        sm: "[--icon-tile-size:--spacing(8)] [--icon-tile-icon-size:--spacing(4)] [--icon-tile-inset:--spacing(0.5)]",
        default:
          "[--icon-tile-size:--spacing(10)] [--icon-tile-icon-size:--spacing(4.5)] [--icon-tile-inset:--spacing(0.75)]",
        lg: "[--icon-tile-size:--spacing(12)] [--icon-tile-icon-size:--spacing(5.5)] [--icon-tile-inset:--spacing(0.75)]",
        xl: "[--icon-tile-size:--spacing(14)] [--icon-tile-icon-size:--spacing(7)] [--icon-tile-inset:--spacing(1)]",
      },
      /**
       * default：跟随主题圆角，钳制为盒体三分之一以内，
       * 避免小尺寸因圆角达到半径一半而变成圆形、吞掉 full 变体的意义。
       */
      radius: {
        default: "[--icon-tile-radius:min(var(--radius-md),calc(var(--icon-tile-size)/3))]",
        full: "[--icon-tile-radius:calc(infinity*1px)]",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "default",
      radius: "default",
    },
  },
);
