/**
 * DiffTimeline 的样式定义：卡片容器、语义色变量、焦点环与 reduced-motion 动效。
 */
import { cva } from "class-variance-authority";

export const diffTimelineVariants = cva(
  [
    "@container box-border w-full min-w-0 rounded-xl border border-solid border-border/40 bg-card",
    "font-sans text-[13px] leading-[18px] text-card-foreground shadow-sm",
    "dark:border-border [&_*]:box-border",
    "[--dt-add:var(--ui-kept,var(--kept))]",
    "[--dt-del:var(--ui-destructive,var(--destructive))]",
  ].join(" "),
  {
    variants: {},
    defaultVariants: {},
  },
);

/** 图表区域的键盘焦点环，偏移色与卡片背景一致 */
export const DIFF_TIMELINE_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card";

/** 列表滚动区焦点环 */
export const DIFF_TIMELINE_SCROLL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 轻量统计徽标：新增 / 删除各用语义色 */
export const DIFF_TIMELINE_BADGE =
  "inline-flex h-5 shrink-0 items-center rounded-[5px] px-1.5 text-xs leading-none font-medium tabular-nums";

/** 像素标记的六种语义色调，由 agent.id 稳定选取 */
export const DIFF_TIMELINE_MARK_TONES = [
  "bg-trail",
  "bg-kept",
  "bg-warning",
  "bg-context-file",
  "bg-context-user",
  "bg-info",
] as const;

/** 图表几何常量（用户单位；线宽通过 non-scaling-stroke 保持像素级清晰） */
export const DIFF_TIMELINE_CHART = {
  width: 1000,
  height: 156,
  rowHeight: 30,
  popoverWidth: 236,
  samples: 200,
} as const;

/** 动效只在用户未要求减少动态效果时启用；容器查询与尾线过渡在组件内另附降级 */
export const DIFF_TIMELINE_MOTION = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-dt-twinkle {
    0%, 100% { opacity: var(--dt-on, 1); }
    50% { opacity: 0.25; }
  }
  @keyframes matt-dt-halo {
    0% { transform: scale(1); opacity: 0.55; }
    72%, 100% { transform: scale(2.35); opacity: 0; }
  }
  @keyframes matt-dt-row-in {
    from { transform: translateY(6px); }
    to { transform: none; }
  }
  @keyframes matt-dt-bar-grow {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  @keyframes matt-dt-piece-in {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  @keyframes matt-dt-pop {
    from { opacity: 0; transform: translateY(3px) scale(0.985); }
    to { opacity: 1; transform: none; }
  }
  [data-slot="diff-timeline-mark"][data-live="true"] i {
    animation: matt-dt-twinkle calc(var(--ui-duration-slow) * 5) ease-in-out infinite;
    animation-delay: calc(var(--dt-i, 0) * var(--ui-duration-fast));
  }
  [data-slot="diff-timeline-end"][data-live="true"]::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 9999px;
    background: inherit;
    animation: matt-dt-halo calc(var(--ui-duration-slow) * 4) ease-out infinite;
  }
  [data-slot="diff-timeline-file"] {
    animation: matt-dt-row-in var(--ui-duration-slow) var(--ui-ease-out);
  }
  [data-slot="diff-timeline-bar"] {
    transform-origin: left center;
    animation: matt-dt-bar-grow var(--ui-duration-slow) var(--ui-ease-out);
  }
  [data-slot="diff-timeline-bar-piece"] {
    transform-origin: left center;
    animation: matt-dt-piece-in var(--ui-duration-normal) var(--ui-ease-out);
  }
  [data-slot="diff-timeline-popover-body"] {
    animation: matt-dt-pop var(--ui-duration-fast) var(--ui-ease-out);
  }
}
`;
