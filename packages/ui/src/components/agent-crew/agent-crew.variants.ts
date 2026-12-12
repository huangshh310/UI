/**
 * AgentCrew 的样式定义。
 */
export const agentCrewVariants =
  "@container box-border flex w-full min-w-0 flex-col gap-4 font-sans text-[13px] leading-4 text-foreground [&_*]:box-border";
export const crewFocus =
  "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
export const crewCardClass =
  "absolute flex flex-col justify-between gap-1 overflow-hidden rounded-lg border border-solid border-border bg-card p-[9px] text-left font-sans text-[13px] leading-4 text-card-foreground shadow-xs transition-shadow duration-(--ui-duration-fast) hover:shadow-sm data-popup-open:ring-1 data-popup-open:ring-input";
export const crewPalette = [255, 295, 225, 160, 40, 345].map(
  (hue) => `oklch(from var(--ui-primary,var(--primary)) calc(l + 0.07) c ${hue})`,
);
export const crewStatus = {
  active: { name: "工作中", style: "bg-primary/10 text-info" },
  idle: { name: "空闲", style: "bg-muted text-muted-foreground" },
  paused: { name: "已暂停", style: "bg-muted text-muted-foreground" },
  waiting: { name: "待确认", style: "bg-warning/10 text-warning" },
  done: { name: "已完成", style: "bg-success/10 text-success" },
  failed: { name: "失败", style: "bg-destructive/10 text-destructive" },
};

export const crewMotion = `
@keyframes ui-crew-in {from{opacity:0;transform:translateY(5px)}}
@keyframes ui-crew-draw {from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes ui-crew-light {from{stroke-dashoffset:.24}to{stroke-dashoffset:-1}}
@keyframes ui-crew-glow {0%,100%{opacity:0;transform:scaleY(0)}35%{opacity:.3;transform:scaleY(1)}}
@keyframes ui-crew-shine {from{background-position:100% 0}to{background-position:-100% 0}}
@media(prefers-reduced-motion:no-preference){
 [data-slot="agent-crew"] [data-crew-card]{animation:ui-crew-in var(--ui-duration-slow) var(--ui-ease-out) both}
 [data-slot="agent-crew"] [data-crew-link]{stroke-dasharray:1;animation:ui-crew-draw var(--ui-duration-slow) var(--ui-ease-out) both}
 [data-slot="agent-crew"] [data-crew-light]{animation:ui-crew-light var(--ui-duration-slow) linear both}
 [data-slot="agent-crew"] [data-crew-glow]{animation:ui-crew-glow calc(2 * var(--ui-duration-slow)) var(--ui-ease-out)}
 [data-slot="agent-crew"] [data-crew-busy]{
   background:linear-gradient(100deg,currentColor 36%,color-mix(in oklab,currentColor 50%,transparent) 50%,currentColor 64%) 0 0/200% 100%;
   background-clip:text;-webkit-text-fill-color:transparent;
   animation:ui-crew-shine calc(6 * var(--ui-duration-slow)) linear infinite;
 }
}`;
