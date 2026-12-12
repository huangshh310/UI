/**
 * AgentConsensus 的样式定义。
 */
export const agentConsensusVariants =
  "@container box-border w-full min-w-0 rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const consensusColors = [255, 294, 359, 55, 178].map(
  (hue) => `oklch(from var(--ui-primary,var(--primary)) calc(l + 0.07) c ${hue})`,
);
export const consensusBadge =
  "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-success/10 px-1.5 py-0.5 text-[11px] font-medium leading-4 text-success";
export const consensusMotion = `
@keyframes ui-consensus-reveal {from{clip-path:inset(-2px 100% -2px -2px)}to{clip-path:inset(-2px)}}
@keyframes ui-consensus-enter {from{opacity:0;transform:translateY(3px)}}
@keyframes ui-consensus-think {50%{opacity:.25}}
@media (prefers-reduced-motion:no-preference){
  [data-slot="consensus-lines"] path {
    transition:opacity var(--ui-duration-normal);
    animation:ui-consensus-reveal calc(var(--ui-duration-slow) + var(--ui-duration-fast)) var(--ui-ease-out);
  }
  [data-slot="agent-consensus"] [data-arrival] {animation:ui-consensus-enter var(--ui-duration-normal) var(--ui-ease-out)}
  [data-slot="agent-consensus"] [data-thinking] {animation:ui-consensus-think calc(3 * var(--ui-duration-slow)) ease-in-out infinite}
}`;
