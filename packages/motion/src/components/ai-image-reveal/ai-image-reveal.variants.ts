import type { AiImageRevealRadius, AiImageRevealVariant } from "./ai-image-reveal.types.js";

export const REVEAL_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const REVEAL_EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const REVEAL_SHELL_VARIANT: Record<AiImageRevealVariant, string> = {
  default: "group",
  framed: "group rounded-[22px] border border-solid border-border/90 bg-card p-2.5 shadow-sm",
  glass:
    "group rounded-[22px] border border-solid border-border/80 bg-card/75 p-2.5 shadow-sm backdrop-blur-xl",
};

export const REVEAL_STAGE_RADIUS: Record<AiImageRevealRadius, string> = {
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-[16px]",
};

export const REVEAL_MEDIA_CHIP =
  "border border-solid border-border/30 bg-foreground/75 text-background shadow-xs backdrop-blur-md";

export const REVEAL_WAIT_CHIP =
  "border border-solid border-border/80 bg-background/85 text-foreground shadow-xs backdrop-blur-md";
