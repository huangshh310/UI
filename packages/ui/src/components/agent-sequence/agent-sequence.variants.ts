export const agentSequenceVariants =
  "relative isolate box-border w-full min-w-0 font-sans text-xs leading-4 text-foreground [--seq-column:100px] [--seq-gutter:40px] [--seq-lightness:0.46] max-sm:[--seq-column:84px] max-sm:[--seq-gutter:32px] dark:[--seq-lightness:0.8] [&_*]:box-border";
export const seqChip =
  "relative mx-auto inline-flex h-7 max-w-[calc(100%-4px)] shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-solid border-border bg-card px-2 py-0 font-sans text-xs font-medium text-card-foreground shadow-xs outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:ring-1 aria-expanded:ring-ring pointer-coarse:before:absolute pointer-coarse:before:-inset-y-2 pointer-coarse:before:inset-x-0";
export const seqRow =
  "group relative m-0 block size-full cursor-pointer appearance-none rounded-md border-0 bg-transparent p-0 text-start font-sans text-xs leading-4 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:transition-opacity motion-safe:duration-(--ui-duration-fast)";
export const seqLabel =
  "absolute block max-w-[min(224px,80%)] truncate rounded-md bg-[color-mix(in_oklab,currentColor_9%,var(--ui-card,var(--card)))] px-1.5 py-px font-normal group-hover:ring-1 group-hover:ring-current/25 group-aria-expanded:ring-1 group-aria-expanded:ring-current/40";
export const seqPanel =
  "fixed inset-auto z-(--ui-z-popover) m-0 box-border w-[248px] overflow-auto rounded-xl border border-solid border-border bg-popover p-2.5 text-left font-sans text-xs leading-4 wrap-anywhere text-popover-foreground shadow-lg";
export const seqTag =
  "inline-block rounded-md bg-muted px-1.5 py-px text-[11px] leading-4 text-muted-foreground";
export const seqMotion = `
@keyframes matt-seq-in {from {opacity:0;transform:translateY(3px)}}
@keyframes matt-seq-draw {from {clip-path:inset(0 100% 0 0)} to {clip-path:inset(0)}}
@keyframes matt-seq-tip {from {left:0;opacity:1} 82% {opacity:1} to {left:100%;opacity:0}}
@keyframes matt-seq-ripple {from {opacity:.65;transform:scale(.3)} to {opacity:0;transform:scale(1.7)}}
@keyframes matt-seq-flash {50% {opacity:.28}}
@keyframes matt-seq-sweep {from {transform:translateY(-100%)} to {transform:translateY(300%)}}
@keyframes matt-seq-note {from {stroke-dashoffset:1}}
@media (prefers-reduced-motion:no-preference){
  [data-slot=sequence-row] [data-slot=sequence-label], [data-slot=sequence-detail] {animation:matt-seq-in var(--ui-duration-normal) var(--ui-ease-out,ease-out) backwards}
  [data-slot=sequence-line] {animation:matt-seq-draw var(--ui-duration-slow) ease-out backwards}
  [data-slot=sequence-tip] {animation:matt-seq-tip var(--ui-duration-slow) ease-out both}
  [data-slot=sequence-ripple] {animation:matt-seq-ripple var(--ui-duration-slow) ease-out var(--ui-duration-slow) both}
  [data-slot=sequence-note] {stroke-dasharray:1;animation:matt-seq-note var(--ui-duration-slow) ease-out backwards}
  [data-slot=sequence-active] {animation:matt-seq-sweep calc(var(--ui-duration-slow)*5) linear infinite}
  [data-slot=sequence-working] rect {animation:matt-seq-flash calc(var(--ui-duration-slow)*3) ease-in-out infinite}
  [data-slot=sequence-working] rect:nth-child(2n) {animation-delay:calc(-1 * var(--ui-duration-slow))}
  [data-slot=sequence-working] rect:nth-child(3n) {animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
