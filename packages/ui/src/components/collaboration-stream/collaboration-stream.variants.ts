export const collaborationStreamVariants =
  "@container relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 font-normal text-foreground antialiased [&_*]:box-border [&_button]:touch-manipulation";
export const streamButton =
  "inline-flex cursor-pointer appearance-none items-center border-0 bg-transparent p-0 font-sans text-inherit outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-default";
export const streamBubble =
  "relative flex w-fit min-w-0 max-w-[min(100%,560px)] flex-col gap-[7px] rounded-xl px-3 pt-[10px] pb-[11px] motion-safe:transition-shadow motion-safe:duration-(--ui-duration-fast) group-hover:shadow-sm";
export const streamTray =
  "flex w-fit max-w-full min-w-0 flex-col items-start gap-px rounded-lg py-1 pr-[10px] pl-2 text-left text-[11.5px] leading-4 text-muted-foreground";
export const streamMotion = `@media(prefers-reduced-motion:no-preference){
@keyframes matt-stream-write{from{background-position:100% 0}to{background-position:-100% 0}}
@keyframes matt-stream-enter{from{opacity:0;transform:translateY(4px)}}
[data-slot=stream-typing]{background:linear-gradient(100deg,currentColor 35%,var(--ui-foreground,var(--foreground)) 50%,currentColor 65%) 0 0/200% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:matt-stream-write calc(var(--ui-duration-slow)*4) linear infinite}
[data-slot=stream-detail]{animation:matt-stream-enter var(--ui-duration-normal) var(--ui-ease-out)}
}`;
