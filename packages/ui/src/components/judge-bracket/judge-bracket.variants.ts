export const bracketShell =
  "@container/judge box-border mx-auto w-full min-w-0 max-w-[680px] font-sans text-[13px] leading-5 text-foreground [overflow-wrap:anywhere] [&_*]:box-border";

export const matchButton =
  "relative m-0 flex w-full min-w-0 cursor-pointer appearance-none justify-between gap-1 rounded-xl border-0 bg-transparent p-0 text-left font-sans text-[12.5px] leading-5 font-medium text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-default";

export const contenderSlot =
  "flex h-[40px] w-full min-w-0 items-center gap-1.5 rounded-xl px-2.5 ring-1 ring-border transition-[color,background-color,box-shadow,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none";

export const contenderIcon =
  "inline-flex size-[18px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-card text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5 [&_img]:size-full";

export const bracketPick =
  "m-0 inline-flex min-h-7 max-w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-card transition-colors duration-(--ui-duration-fast) hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/80 pointer-coarse:min-h-11";

// 保持每一轮的席位中心与上轮的对阵中心对齐。窄屏时改为每场占一行。
export const bracketStyles = `
@container judge (min-width: 360px) {
  [data-slot="judge-grid"][data-rounds="1"], [data-slot="judge-grid"][data-rounds="2"] {
    --jb-rounds: row; --jb-match: column; --jb-line: block; --jb-space: 16px; --jb-check: none;
  }
}
@container judge (min-width: 492px) {
  [data-slot="judge-grid"][data-rounds="3"] {
    --jb-rounds: row; --jb-match: column; --jb-line: block; --jb-space: 16px; --jb-check: none;
  }
}
@container judge (min-width: 620px) {
  [data-slot="judge-grid"][data-rounds="4"] {
    --jb-rounds: row; --jb-match: column; --jb-line: block; --jb-space: 16px; --jb-check: none;
  }
}
[data-slot="judge-grid"] { flex-direction: var(--jb-rounds, column); }
[data-slot="judge-round"] { gap: var(--jb-space, 5px); }
[data-slot="judge-match"] { flex-direction: var(--jb-match, row); row-gap: var(--jb-gap); }
[data-slot="judge-links"], [data-slot="judge-score"] { display: var(--jb-line, none); }
[data-slot="judge-compact-check"] { display: var(--jb-check, block); }
@container judge (max-width: 300px) {
  [data-slot="judge-seat"] { padding-inline: 6px; gap: 4px; }
}
[data-slot="judge-line"][data-champion="true"] { stroke: var(--ui-jbc-path, currentColor); }
[data-slot="judge-grid"][data-pinned="true"] [data-slot="judge-match"][aria-pressed="false"] [data-slot="judge-seat"] {
  color: inherit; opacity: var(--ui-jbc-dim, .72); box-shadow: none;
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-judge-shimmer {
    from { mask-position: 100% 0; }
    to { mask-position: 0 0; }
  }
  @keyframes matt-judge-arrive {
    from { opacity: 0; transform: translateX(-10px); }
  }
  @keyframes matt-judge-win {
    from { opacity: 0; transform: scale(.65); }
  }
  @keyframes matt-judge-trace { from { stroke-dashoffset: 1; } }
  [data-slot="judge-match"][data-judging="true"] [data-slot="judge-name"] {
    mask-image: linear-gradient(110deg, currentColor 35%, transparent 50%, currentColor 65%);
    mask-size: 280% 100%;
    animation: matt-judge-shimmer calc(4 * var(--ui-duration-slow)) linear infinite;
  }
  [data-slot="judge-seat"][data-advanced="true"] {
    animation: matt-judge-arrive var(--ui-duration-slow) ease-out;
  }
  [data-slot="judge-cup"] {
    animation: matt-judge-win var(--ui-duration-normal) ease-out var(--jb-delay) backwards;
  }
  [data-slot="judge-line"][data-champion="true"] {
    stroke-dasharray: 1;
    animation: matt-judge-trace var(--ui-duration-normal) linear var(--jb-delay) backwards;
  }
  [data-slot="judge-detail"] { transition: grid-template-rows var(--ui-duration-normal) ease-out; }
  [data-slot="judge-answers"] { animation: matt-judge-arrive var(--ui-duration-normal) ease-out; }
}
`;
