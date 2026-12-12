import type { AgentActivityEntry } from "./agent-activity-log.types.js";

export const agentActivityLogVariants =
  "@container relative box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-card font-sans text-card-foreground shadow-sm";

export const ACTIVITY_KINDS: Record<AgentActivityEntry["kind"], string> = {
  read: "读取",
  edit: "编辑",
  tool: "工具调用",
  message: "消息",
  test: "测试",
  ask: "提问",
  done: "完成",
  error: "错误",
};

export const ACTIVITY_FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";
export const ANSWER_BUTTON =
  "inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-transparent px-2.5 text-xs font-medium motion-safe:transition-colors";

export const ACTIVITY_STYLES = `
[data-slot="agent-activity-log"]:has([data-slot="activity-viewport"]:focus-visible) {
  outline:2px solid var(--ui-ring);outline-offset:2px;
}
[data-slot="activity-viewport"] {
  mask-image:linear-gradient(transparent,#000 var(--activity-top,0px),#000 calc(100% - var(--activity-bottom,0px)),transparent);
}
[data-slot="activity-viewport"][data-above] { --activity-top:14px }
[data-slot="activity-viewport"][data-below] { --activity-bottom:14px }
@keyframes ui-activity-arrive {
  from {opacity:0;transform:translateY(3px)}
  to {opacity:1;transform:translateY(0)}
}
@keyframes ui-activity-shine {
  from {background-position:100% 50%}
  to {background-position:0% 50%}
}
@media (prefers-reduced-motion:no-preference) {
  [data-slot="agent-activity-log"] [data-activity-body] {
    animation:ui-activity-arrive var(--ui-duration-normal) ease-out;
  }
  [data-slot="agent-activity-log"] [data-running] [data-activity-action] {
    background:linear-gradient(105deg,var(--ui-muted-foreground) 38%,var(--ui-info) 50%,var(--ui-muted-foreground) 62%) 100% 50% / 230% 100% text;
    color:transparent;
    animation:ui-activity-shine 2s linear infinite;
  }
}
@media (forced-colors:active) {
  [data-slot="agent-activity-log"] [data-running] [data-activity-action] {color:CanvasText}
}
`;
