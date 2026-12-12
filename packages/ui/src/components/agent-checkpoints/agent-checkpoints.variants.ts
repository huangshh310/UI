/**
 * AgentCheckpoints 的样式定义。
 */
export const rowHeight = 30;
export const pathColor = "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_242)]";
export const agentCheckpointsVariants =
  "@container box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-card pb-2.5 font-sans text-[13px] leading-5 text-card-foreground shadow-sm [&_*]:box-border";
export const checkpointButton =
  "group/checkpoint relative flex w-full min-w-0 items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 py-0 text-left font-sans text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

export const checkpointMotion = `
@keyframes ui-checkpoint-shine {from{background-position:100% 0}to{background-position:-100% 0}}
@keyframes ui-checkpoint-in {from{opacity:0;transform:translateY(-3px)}}
@keyframes ui-checkpoint-draw {from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:no-preference){
 [data-slot="agent-checkpoints"] li {animation:ui-checkpoint-in var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot="agent-checkpoints"] path[data-fork] {stroke-dasharray:1;animation:ui-checkpoint-draw var(--ui-duration-slow) var(--ui-ease-out)}
 [data-slot="agent-checkpoints"] [data-running] {
   background:linear-gradient(100deg,currentColor 35%,transparent 50%,currentColor 65%) 0 0/200% 100%;
   background-clip:text;-webkit-text-fill-color:transparent;
   animation:ui-checkpoint-shine calc(5 * var(--ui-duration-slow)) linear infinite;
 }
}`;
