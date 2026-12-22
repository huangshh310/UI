export const agentFlameGraphVariants =
  "relative isolate box-border w-full min-w-0 rounded-2xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const flameButton =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const flameStyles = `
[data-slot="agent-flame-graph"] {
 container:flame / inline-size;
 --fg-ink:var(--ui-card-foreground,var(--card-foreground));
 --fg-line:var(--ui-border,var(--border));
 --fg-blue:oklch(from var(--ui-info,var(--primary)) l c 255);
 --fg-surface:var(--ui-card,var(--card));
}
[data-flame-box] {container:spanblock / inline-size;position:absolute;height:20px;min-width:1px}
[data-flame-kind=agent] {--fg-tone:var(--fg-ink);--fg-mix:5%}
[data-flame-kind=llm] {--fg-tone:oklch(from var(--ui-info,var(--primary)) l c 277);--fg-mix:9%}
[data-flame-kind=tool] {--fg-tone:oklch(from var(--ui-success,var(--primary)) l c 210);--fg-mix:10%}
[data-flame-kind=failed] {--fg-tone:var(--ui-destructive,var(--destructive));--fg-mix:10%}
[data-flame-kind] {
 --fg-color:var(--fg-custom,var(--fg-tone));
 color:var(--fg-color);background:color-mix(in srgb,var(--fg-color) var(--fg-mix),var(--fg-surface));
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg-color) var(--fg-mix),transparent);
}
[data-flame-kind]:is(:hover,:focus-visible,[data-match=true]) {box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg-color) 75%,transparent)}
[data-flame-kind]:focus-visible {outline:2px solid var(--ui-ring,var(--ring));outline-offset:-2px}
[data-flame-kind][data-match=false] {opacity:.34}
[data-flame-kind][data-match=false]:is(:hover,:focus-visible){opacity:1}
[data-flame-kind][data-live]::after {content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(95deg,transparent 39%,var(--fg-surface) 50%,transparent 61%);opacity:.65}
[data-flame-box] [data-caption], [data-flame-box] [data-amount] {display:none}
@container spanblock (min-width:40px){[data-flame-box] [data-caption]{display:flex}}
@container spanblock (min-width:150px){[data-flame-box] [data-amount]{display:block}}
@keyframes ui-flame-live {from{transform:translateX(-70%)}to{transform:translateX(70%)}}
@media(prefers-reduced-motion:no-preference){
 [data-flame-box]{transition-property:left,width,top;transition-duration:var(--ui-duration-slow);transition-timing-function:var(--ui-ease-out)}
 [data-flame-kind][data-live]::after{animation:ui-flame-live calc(6 * var(--ui-duration-slow)) linear infinite}
}
@media(prefers-reduced-motion:reduce){[data-flame-kind][data-live]::after{display:none}}
@container flame (max-width:540px){
 [data-flame-tick]:nth-child(even){display:none}
 [data-flame-tick]{max-width:calc(100% - 2px);font-size:11px}
 [data-flame-top]{flex-wrap:wrap;gap:12px;padding:12px}
 [data-flame-top] [role=radiogroup]{width:100%}
 [data-flame-top] [role=radiogroup] label{flex:1}
 [data-flame-top] [data-open-search]{display:flex}
 [data-flame-tools] [data-search]:not([data-open]),[data-flame-tools]:has([data-open]) nav,[data-flame-tools] [data-hint], [data-flame-tools] [data-middle]{display:none}
 [data-flame-tools] [data-search]{flex:1;width:auto}
 [data-flame-tools] [data-ellipsis]{display:flex}
}
`;
