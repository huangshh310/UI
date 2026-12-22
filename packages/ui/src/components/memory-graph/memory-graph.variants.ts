export const graphStyle = {
  root: "@container/mg relative isolate mx-auto box-border w-full min-w-0 max-w-[760px] font-sans text-[13px] leading-[18px] text-foreground [&_*]:box-border",
  stage:
    "relative flex flex-col gap-3 pt-2 pb-1 @min-[640px]/mg:block @min-[640px]/mg:h-[592px] @min-[640px]/mg:p-0",
  list: "relative m-0 grid min-w-0 list-none gap-2 p-0 pl-7 @min-[640px]/mg:static @min-[640px]/mg:block @min-[640px]/mg:pl-0",
  item: "relative min-w-0 @min-[640px]/mg:absolute @min-[640px]/mg:top-(--mg-y) @min-[640px]/mg:left-(--mg-x) @min-[640px]/mg:w-[27.368421%]",
  card: "relative m-0 flex h-[74px] w-full min-w-0 cursor-pointer appearance-none flex-col justify-center gap-0.5 overflow-hidden rounded-lg border-0 bg-card px-[11px] py-2 text-left font-sans text-[13px] leading-[18px] font-normal text-card-foreground shadow-xs ring-1 ring-border outline-none hover:shadow-sm hover:ring-trail/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[lit=true]:bg-trail/10 data-[lit=true]:ring-trail/60 data-[muted=true]:bg-muted data-[muted=true]:text-muted-foreground data-popup-open:ring-trail motion-safe:transition-[box-shadow,background-color] motion-safe:duration-(--ui-duration-fast)",
  agent:
    "order-first m-0 flex h-[100px] w-full max-w-[264px] min-w-0 cursor-pointer appearance-none flex-col justify-center gap-3 rounded-lg border-0 bg-card px-3.5 text-left font-sans text-[13px] leading-[18px] font-normal text-card-foreground shadow-sm ring-1 ring-border outline-none hover:shadow-md hover:ring-trail/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:ring-trail @min-[640px]/mg:absolute @min-[640px]/mg:top-[246px] @min-[640px]/mg:left-[35.263158%] @min-[640px]/mg:w-[29.473684%]",
  hint: "block min-w-0 truncate text-xs leading-4 text-muted-foreground",
  panel:
    "box-border max-h-(--available-height) w-[280px] max-w-[calc(100vw-24px)] overflow-auto rounded-xl bg-popover p-3 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [&_*]:box-border",
};

export const graphCss = `
@container mg (width < 640px) {
 [data-mg-list]::before { content:''; position:absolute; left:16px; top:-12px; bottom:37px; width:1px; background:currentColor; opacity:.5 }
 [data-mg-list]:has(~ [data-mg-list])::before {bottom:-12px}
 [data-mg-item]::before {content:''; position:absolute; right:100%; bottom:50%; width:11px; height:9px; border:solid currentColor; border-width:0 0 1px 1px; border-bottom-left-radius:var(--ui-radius-md, var(--radius)); opacity:.65 }
}
@media (prefers-reduced-motion:no-preference) {
 @keyframes matt-mg-flow{to{stroke-dashoffset:-18}}
 @keyframes matt-mg-pulse{0%{stroke-dashoffset:.3;opacity:0}25%,75%{opacity:1}100%{stroke-dashoffset:-1;opacity:0}}
 @keyframes matt-mg-in{from{opacity:0;translate:0 5px}}
 @keyframes matt-mg-lift{from{translate:0 4px}}
 @keyframes matt-mg-bloom{0%,100%{opacity:0}35%{opacity:1}}
 @keyframes matt-mg-light{50%{opacity:.2}}
 [data-mg-active]{animation:matt-mg-flow calc(3*var(--ui-duration-slow)) linear infinite}
 [data-mg-pulse]{opacity:0;animation:matt-mg-pulse calc(1.6*var(--ui-duration-slow)) linear var(--mg-delay) both}
 [data-mg-glow]{animation:matt-mg-bloom calc(2*var(--ui-duration-slow)) ease-out var(--mg-delay) both}
 [data-mg-item]:has([data-mg-glow]) button {animation:matt-mg-lift var(--ui-duration-slow) var(--ui-ease-out) var(--mg-delay) backwards}
 [data-mg-working] rect{animation:matt-mg-light calc(3*var(--ui-duration-slow)) ease-in-out infinite}
 [data-mg-working] rect:nth-child(odd){animation-delay:calc(-1*var(--ui-duration-slow))}
 [data-mg-working] rect:nth-child(3n){animation-delay:calc(-2*var(--ui-duration-slow))}
 @keyframes matt-mg-status{50%{color:var(--ui-trail-strong,var(--trail-strong))}}
 [data-mg-status]{animation:matt-mg-status calc(5*var(--ui-duration-slow)) ease-in-out infinite}
 [data-slot=memory-graph-panel]{animation:matt-mg-in var(--ui-duration-normal) var(--ui-ease-out)}
}`;
