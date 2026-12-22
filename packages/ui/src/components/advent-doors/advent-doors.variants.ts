/**
 * AdventDoors 的样式定义。门面颜色与雪花层只使用 Token；动效关键帧随组件注入并遵循减少动态效果偏好。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AdventDoorColor, AdventDoorsLabels } from "./advent-doors.types.js";

export const DEFAULT_ADVENT_DOORS_LABELS: AdventDoorsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有可以开启的小门",
  remaining: (count) => `还有 ${count} 扇门可开`,
  locked: (daysLeft) => `还没到时间 · 再等 ${daysLeft} 天`,
  door: (day, state) =>
    state === "locked"
      ? `第 ${day} 扇门，未到日期`
      : `第 ${day} 扇门，${state === "open" ? "已打开" : "可以打开"}`,
};

/** 门面默认色板：语义色 Token 与对应前景色成对，深浅主题下编号均满足对比度要求 */
export const DEFAULT_ADVENT_DOORS_PALETTE: readonly AdventDoorColor[] = [
  { background: "var(--ui-destructive)", foreground: "var(--ui-destructive-foreground)" },
  { background: "var(--ui-success)", foreground: "var(--ui-success-foreground)" },
  { background: "var(--ui-trail)", foreground: "var(--ui-trail-foreground)" },
  { background: "var(--ui-warning)", foreground: "var(--ui-warning-foreground)" },
  { background: "var(--ui-signal)", foreground: "var(--ui-signal-foreground)" },
  { background: "var(--ui-info)", foreground: "var(--ui-info-foreground)" },
];

export const ADVENT_DOORS_KEYFRAMES = `
@keyframes matt-advent-snow { to { background-position: 20px 60px, -10px 74px; } }
@keyframes matt-advent-shake { 20%, 60% { transform: rotate(-4deg); } 40%, 80% { transform: rotate(4deg); } }
`;

export const adventRoot = [
  "group/advent @container/advent relative box-border flex w-full max-w-[22rem] min-w-0 flex-col gap-3 overflow-hidden rounded-[1.75rem] border border-border bg-card p-4 font-sans text-card-foreground shadow-sm",
  "data-[size=sm]:max-w-[18rem] data-[size=sm]:gap-2 data-[size=sm]:p-3 data-[size=lg]:max-w-[28rem] data-[size=lg]:p-5",
].join(" ");

export const adventSnow = [
  "pointer-events-none absolute inset-0 opacity-60",
  "bg-[radial-gradient(circle,color-mix(in_srgb,var(--ui-muted-foreground)_45%,transparent)_1px,transparent_1.5px),radial-gradient(circle,color-mix(in_srgb,var(--ui-muted-foreground)_25%,transparent)_1px,transparent_1.5px)] bg-[length:60px_60px,37px_37px]",
  "motion-safe:animate-[matt-advent-snow_calc(var(--ui-duration-slow)*25)_linear_infinite]",
].join(" ");

export const adventGrid =
  "relative grid gap-2 [perspective:700px] group-data-[size=sm]/advent:gap-1.5 group-data-[size=lg]/advent:gap-2.5";

export const adventGridColumns = {
  3: "grid-cols-3",
  4: "grid-cols-4",
  6: "grid-cols-6",
} as const;

export const adventCell =
  "relative flex aspect-square min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-muted p-1 text-center shadow-[inset_0_3px_8px_color-mix(in_srgb,var(--ui-foreground)_18%,transparent)]";

export const adventCellLabel =
  "line-clamp-2 text-[10px] leading-tight font-semibold text-foreground group-data-[size=lg]/advent:text-xs";

export const adventDoor = [
  "absolute inset-0 grid cursor-pointer place-items-center rounded-xl border-0 p-0 font-sans text-xl font-black origin-left [backface-visibility:hidden]",
  "shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--ui-card)_25%,transparent)]",
  "transition-transform duration-(--ui-duration-slow) ease-(--ui-ease-out)",
  "data-[state=open]:[transform:rotateY(-112deg)] data-[state=locked]:cursor-not-allowed",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[size=sm]/advent:text-base group-data-[size=lg]/advent:text-2xl",
].join(" ");

export const adventDoorShake =
  "motion-safe:animate-[matt-advent-shake_var(--ui-duration-slow)_var(--ui-ease-in-out)]";

export const adventMessage =
  "relative flex min-h-6 items-center justify-center rounded-full bg-muted px-3 text-xs font-semibold text-foreground transition-opacity duration-(--ui-duration-normal) data-[visible=false]:opacity-0";
