export const agentFindingsVariants =
  "@container/findings relative isolate box-border w-full min-w-0 overflow-hidden rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [&_*]:box-border";
export const findingButton =
  "m-0 cursor-pointer appearance-none rounded-lg border-0 bg-transparent p-0 text-left font-[inherit] text-inherit outline-none hover:bg-foreground/[0.035] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast)";
export const findingColors = {
  critical: "text-destructive",
  warning: "text-warning",
  note: "text-(--finding-blue)",
};
export const findingStyles = `
[data-slot="agent-findings"] {
  --finding-blue:oklch(from var(--ui-primary,var(--primary)) l c 255);
}
[data-finding-progress="running"] {
  background:linear-gradient(90deg,color-mix(in srgb,var(--finding-blue) 14%,transparent) 80%,color-mix(in srgb,var(--finding-blue) 36%,transparent));
}
@keyframes ui-findings-shine {from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@keyframes ui-findings-glow {50%{opacity:.45}}
@keyframes ui-findings-step {from{transform:translateY(3px);opacity:0}}
@media (prefers-reduced-motion:no-preference) {
  [data-finding-progress] {transition:width calc(2 * var(--ui-duration-slow)) var(--ui-ease-standard)}
  [data-finding-progress="running"]::before {
    content:"";display:block;height:100%;background:linear-gradient(105deg,transparent 25%,var(--ui-card,var(--card)) 50%,transparent 75%);opacity:.75;
    animation:ui-findings-shine calc(4 * var(--ui-duration-slow)) linear infinite;
  }
  [data-finding-progress="running"]::after {
    content:"";position:absolute;inset:0 0 0 auto;width:2px;background:var(--finding-blue);
    animation:ui-findings-glow calc(3 * var(--ui-duration-slow)) ease-in-out infinite;
  }
  [data-finding-step] {animation:ui-findings-step var(--ui-duration-slow) var(--ui-ease-out)}
  [data-slot="agent-findings"] ol {transition:height calc(1.5 * var(--ui-duration-slow)) var(--ui-ease-standard)}
}`;
