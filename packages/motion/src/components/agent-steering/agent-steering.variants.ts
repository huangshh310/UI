export const agentSteeringVariants =
  "@container relative box-border w-full max-w-[460px] rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [--steer-blue:var(--ui-palette-blue)] [--steer-pad:14px] [&_*]:box-border";
export const steerButton =
  "inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 disabled:cursor-default disabled:opacity-35 motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-9 pointer-coarse:min-w-9";
export const steerKey =
  "inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-card px-0.5 font-sans text-[10px] leading-4 text-muted-foreground shadow-2xs ring-1 ring-border";
export const steerSpring = { type: "spring", stiffness: 360, damping: 32, mass: 1 } as const;
export const steerMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-steer-spin{to{transform:rotate(360deg)}}
@keyframes matt-steer-pulse{from{opacity:.45;transform:scale(1)}to{opacity:0;transform:scale(2.6)}}
@keyframes matt-steer-scan{from{background-position:120% 0}to{background-position:-20% 0}}
@keyframes matt-steer-pick{from{background-color:color-mix(in oklch,var(--steer-blue) 12%,transparent)}}
[data-slot=steer-spinner]{animation:matt-steer-spin calc(var(--ui-duration-slow)*2.5) linear infinite}
[data-slot=steer-pulse]{animation:matt-steer-pulse calc(var(--ui-duration-slow)*4) ease-out infinite}
[data-slot=steer-current]{background-image:linear-gradient(105deg, currentColor 42%, var(--steer-blue) 50%, currentColor 58%);background-size:260% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:matt-steer-scan calc(var(--ui-duration-slow)*6) linear infinite}
[data-slot=steer-picked]{animation:matt-steer-pick calc(var(--ui-duration-slow)*3) ease-out}
}`;
