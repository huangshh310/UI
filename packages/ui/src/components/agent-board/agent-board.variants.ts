import type { BoardTone } from "./agent-board.types.js";

export const agentBoardVariants = "@container relative w-full min-w-0 font-sans text-foreground";
export const BOARD_CARD =
  "box-border flex min-w-0 rounded-xl border border-solid border-border bg-card text-card-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
export const BOARD_ROW = "m-0 grid min-w-0 list-none gap-2 p-0";
export const BOARD_META = "m-0 truncate text-[11px] leading-4 text-muted-foreground tabular-nums";
export const BOARD_NAME =
  "m-0 truncate text-[13px] font-medium leading-[18px] tracking-tight text-foreground";
export const BOARD_COLORS: Record<BoardTone, string> = {
  orange: "text-warning",
  violet: "text-info",
  blue: "text-info -hue-rotate-45",
  pink: "text-destructive",
  green: "text-success",
};
export const BOARD_STYLES = `
@keyframes ui-board-spark {
  0% {stroke-dashoffset:.23;opacity:0}
  12%,78% {opacity:1}
  100% {stroke-dashoffset:-1;opacity:0}
}
@keyframes ui-board-update {
  from {opacity:0;transform:translateY(4px);filter:blur(2px)}
  to {opacity:1;transform:none;filter:none}
}
[data-slot="agent-board"] [data-spark] {opacity:0}
@media (prefers-reduced-motion:no-preference) {
  [data-slot="agent-board"] [data-spark] {animation:ui-board-spark calc(3 * var(--ui-duration-slow)) cubic-bezier(.3,0,.5,1) both}
  [data-slot="agent-board"] [data-spark="out"] {animation-delay:calc(2 * var(--ui-duration-slow) + var(--ui-duration-fast))}
  [data-slot="agent-board"] [data-board-change] {animation:ui-board-update var(--ui-duration-slow) ease-out both}
}
`;
