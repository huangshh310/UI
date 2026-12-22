export const chatComposerVariants =
  "@container relative isolate box-border w-full max-w-[680px] min-w-0 font-sans text-[16px] leading-6 font-normal text-card-foreground antialiased [&_*]:box-border [&_button]:touch-manipulation [&_svg]:block";
export const chatCard = "rounded-4xl shadow-xs ring-1 ring-foreground/15";
export const chatButton =
  "inline-flex h-[34px] min-w-0 cursor-pointer appearance-none items-center justify-center gap-[7px] rounded-lg border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] font-normal whitespace-nowrap outline-none motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) hover:bg-foreground/[.04] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none data-[popup-open]:bg-foreground/[.04] data-[popup-open]:text-foreground [&_svg]:shrink-0 [&_svg]:stroke-[1.6]";
export const chatIconButton = "w-[34px] shrink-0 text-muted-foreground";
export const chatSendButton =
  "w-[34px] shrink-0 bg-foreground/95 text-background hover:bg-foreground hover:text-background disabled:bg-foreground/[.065] disabled:text-foreground/35";
export const chatPanel =
  "box-border max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl bg-popover p-[5px] font-sans text-[16px] leading-6 text-popover-foreground shadow-lg ring-1 ring-border outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-(--ui-duration-fast) data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:opacity-0 [&_*]:box-border";
export const chatOption =
  "flex min-h-[39px] w-full cursor-pointer appearance-none items-center gap-[11px] rounded-lg border-0 bg-transparent px-[10px] py-1 text-left font-sans text-[length:inherit] leading-5 font-normal text-inherit outline-none data-[highlighted]:bg-foreground/[.055]";
export const chatMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-composer-wave{0%,100%{transform:scaleY(.14)}50%{transform:scaleY(1)}}
@keyframes matt-composer-rise{from{opacity:0;transform:translateY(3px)}}
[data-slot=composer-voice] span{animation:matt-composer-wave calc(var(--ui-duration-slow)*2) var(--ui-ease-in-out) infinite}
[data-slot=composer-voice],[data-slot=composer-heard] b{animation:matt-composer-rise var(--ui-duration-normal) var(--ui-ease-out)}
}`;
