import { cva } from "class-variance-authority";

export const TC_STEP_FIRST_MS = 220;
export const TC_STEP_STAGGER_MS = 320;
export const TC_STEP_FLIP_MS = 660;
export const TC_EMBER_MS = 700;
export const TC_EMBER_MIN = 6;
export const TC_EMBER_MAX = 10;
export const TC_HUB_MS = 80;
export const TC_EDGE_FIRST_MS = 350;
export const TC_EDGE_STAGGER_MS = 210;
export const TC_EDGE_DRAW_MS = 620;
export const TC_NODE_POP_MS = 720;
export const TC_SPARKLE_COUNT = 10;

export const turnCelebrationRootVariants = cva("grid w-full min-w-0 gap-5 font-sans", {
  variants: {
    variant: {
      steps: "text-success",
      constellation: "text-info",
    },
  },
});

export const turnCelebrationListVariants = cva("m-0 grid list-none gap-y-6 p-0");
export const turnCelebrationStepVariants = cva(
  "relative flex min-w-0 flex-col items-center gap-3 text-center",
);
export const turnCelebrationLabelVariants = cva(
  "max-w-full px-1 text-xs leading-5 font-medium text-balance text-foreground [overflow-wrap:anywhere]",
);
export const turnCelebrationBadgeVariants = cva(
  "relative inline-flex size-7 items-center justify-center rounded-full bg-success text-success-foreground ring-4 ring-success/10",
);
export const turnCelebrationNumberVariants = cva(
  "font-mono text-xs leading-none font-medium tabular-nums opacity-0",
);
export const turnCelebrationCheckVariants = cva("absolute inset-0 m-auto size-4");

export const TURN_CELEBRATION_STYLE_TEXT = `
@keyframes mtc-badge {
  0%,18% { background:var(--ui-muted);color:var(--ui-muted-foreground);box-shadow:none }
  24% { transform:scale(.85) }
  38%,100% { background:var(--ui-success);color:var(--ui-success-foreground) }
  45% { transform:scale(1.18) }
  70% { transform:scale(.97) }
  100% { transform:scale(1) }
}
@keyframes mtc-number {
  0%,14% { opacity:1;transform:translateY(0) }
  35%,100% { opacity:0;transform:translateY(-5px) scale(.7) }
}
@keyframes mtc-check {
  0%,30% { opacity:0;stroke-dashoffset:12 }
  31% { opacity:1 }
  75%,100% { opacity:1;stroke-dashoffset:0 }
}
@keyframes mtc-track {
  from { transform:scaleX(0) }
  to { transform:scaleX(1) }
}
@keyframes mtc-ember {
  0% { opacity:0;transform:translateY(-8px) scale(.4) }
  22% { opacity:1 }
  58% { opacity:1;transform:translate(var(--mtc-drift-x),-32px) rotate(35deg) }
  100% { opacity:0;transform:translate(var(--mtc-drift-x),-26px) scale(.2) rotate(90deg) }
}
@keyframes mtc-edge-draw {
  from { stroke-dashoffset:1 }
  to { stroke-dashoffset:0 }
}
@keyframes mtc-edge-pulse {
  0% { stroke-dashoffset:.12;opacity:0 }
  20%,80% { opacity:1 }
  100% { stroke-dashoffset:-1;opacity:0 }
}
@keyframes mtc-node {
  0% { opacity:0;transform:scale(.4) rotate(-32deg) }
  38% { opacity:1;transform:scale(1.2) rotate(6deg) }
  72% { transform:scale(.96) rotate(0deg) }
  100% { opacity:1;transform:scale(1) }
}
@keyframes mtc-ring {
  0% { opacity:0;transform:scale(.7) }
  32% { opacity:.55 }
  100% { opacity:0;transform:scale(2.1) }
}
@keyframes mtc-sparkle {
  0%,100% { opacity:0;transform:scale(.1) rotate(-30deg) }
  35% { opacity:1;transform:scale(1.25) rotate(25deg) }
  65% { opacity:.7;transform:scale(.85) rotate(55deg) }
}
@media (prefers-reduced-motion:reduce) {
  [data-slot="turn-celebration"] * { animation:none !important }
}
`;
