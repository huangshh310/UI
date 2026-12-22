export const agentCursorsVariants =
  "@container box-border w-full min-w-0 font-sans text-[13px] text-foreground [&_*]:box-border";
export const cursorControl =
  "cursor-pointer border-0 bg-transparent p-0 font-sans text-xs text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card disabled:cursor-default";
export const cursorSurface =
  "isolate overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border";
export const cursorBody =
  "flow-root min-w-0 px-5 pt-6 pb-12 text-[14px] leading-[22px] [overflow-wrap:anywhere] @min-[520px]:px-11 @min-[520px]:pt-9";
export const cellTone = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
  neutral: "bg-muted text-muted-foreground",
  destructive: "bg-destructive/10 text-destructive",
};
export const cursorAnimations = `
@media(prefers-reduced-motion:no-preference){
 [data-slot="agent-cursors"] [data-agent-pointer]{transition:transform var(--ui-duration-slow) var(--ui-ease-out), opacity var(--ui-duration-normal);animation:ui-pointer-in var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot="agent-cursors"] [data-typing]{transition-duration:var(--ui-duration-instant)}
 [data-slot="agent-cursors"] [data-caret]{animation:ui-caret-blink calc(4 * var(--ui-duration-normal)) steps(2) infinite}
}
@keyframes ui-pointer-in {from{opacity:0;scale:.85}}
@keyframes ui-caret-blink {50%{opacity:.2}}
`;
