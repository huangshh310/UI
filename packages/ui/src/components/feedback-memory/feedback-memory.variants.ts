export const feedbackMemoryVariants =
  "@container/memory mx-auto box-border w-full max-w-[680px] min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";

export const memoryColors = [
  "text-window-system",
  "text-palette-purple",
  "text-context-user",
  "text-context-tool",
  "text-conflict",
];
export const memoryBoard =
  "grid grid-cols-[minmax(0,1fr)] items-center gap-y-2.5 p-4 @min-[560px]/memory:grid-cols-[minmax(0,1fr)_92px_minmax(0,1fr)]";
export const memoryHeading =
  "flex h-[18px] min-w-0 items-center gap-1.5 text-xs leading-4 font-medium text-muted-foreground";
export const memoryList = "m-0 grid min-w-0 list-none gap-2 p-0";
export const memoryCard =
  "relative flex h-[60px] min-w-0 flex-col justify-center rounded-xl px-3 motion-safe:animate-[memory-card-in_var(--ui-duration-slow)_var(--ui-ease-out)]";
export const memoryPort =
  "absolute top-1/2 hidden size-1.5 -translate-y-1/2 rounded-full bg-current ring-2 ring-card @min-[560px]/memory:block";
export const memoryButton =
  "relative m-0 inline-flex h-[22px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2 font-sans text-xs leading-[22px] font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) before:absolute before:-inset-y-2.5 before:-inset-x-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-accent";
export const memoryBadge =
  "inline-block max-w-full truncate rounded-sm px-1.5 text-[11.5px] leading-[18px] font-medium";
export const memoryMotion = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes memory-card-in { from { opacity: 0; transform: translateY(4px) } }
  @keyframes memory-rule-in { from { background-color: color-mix(in srgb,currentColor 14%,transparent) } }
  @keyframes memory-draw { from { stroke-dashoffset: 1 } }
  @keyframes memory-scan { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
  @keyframes memory-ping { from { transform: scale(1); opacity: .45 } to { transform: scale(3.6); opacity: 0 } }
}`;
