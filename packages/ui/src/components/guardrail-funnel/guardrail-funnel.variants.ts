import type { GuardrailSurface, GuardrailTone } from "./guardrail-funnel.types.js";

export const guardrailFunnelVariants =
  "@container relative box-border mx-auto flex w-full max-w-[540px] min-w-0 flex-col rounded-2xl bg-card p-5 font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border @max-[430px]:p-3.5";

export const guardrailToneClasses: Record<
  GuardrailTone,
  {
    icon: string;
    wing: string;
    band: string;
    changed: string;
    chip: string;
    bar: string;
  }
> = {
  neutral: {
    icon: "text-trail-strong",
    wing: "bg-trail/16 ring-trail/28",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-trail/45 ring-trail/55",
    chip: "bg-trail/14 text-trail-strong ring-trail/22",
    bar: "bg-trail",
  },
  success: {
    icon: "text-success",
    wing: "bg-kept/20 ring-kept/35",
    band: "bg-gradient-to-b from-kept/26 to-kept/12 ring-kept/34 dark:from-kept/34 dark:to-kept/18 dark:ring-kept/45",
    changed: "bg-kept/45 ring-kept/55",
    chip: "bg-kept/16 text-success ring-kept/28",
    bar: "bg-kept",
  },
  rose: {
    icon: "text-commit-release",
    wing: "bg-context-user/22 ring-context-user/35 dark:bg-context-user/28 dark:ring-context-user/45",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-context-user/40 ring-context-user/55",
    chip: "bg-context-user/14 text-commit-release ring-context-user/24",
    bar: "bg-context-user",
  },
  violet: {
    icon: "text-info",
    wing: "bg-context-file/22 ring-context-file/35 dark:bg-context-file/28 dark:ring-context-file/45",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed:
      "bg-context-file/40 ring-context-file/55 dark:bg-context-file/52 dark:ring-context-file/65",
    chip: "bg-info/14 text-info ring-info/24",
    bar: "bg-context-file",
  },
  orange: {
    icon: "text-commit-fix",
    wing: "bg-conflict/24 ring-conflict/38 dark:bg-conflict/30 dark:ring-conflict/48",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-conflict/42 ring-conflict/55",
    chip: "bg-conflict/16 text-commit-fix ring-conflict/26",
    bar: "bg-conflict",
  },
  amber: {
    icon: "text-warning",
    wing: "bg-context-tools/24 ring-context-tools/38 dark:bg-context-tools/30 dark:ring-context-tools/48",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-context-tools/42 ring-context-tools/55",
    chip: "bg-context-tools/18 text-warning ring-context-tools/28",
    bar: "bg-context-tools",
  },
  danger: {
    icon: "text-destructive",
    wing: "bg-destructive/20 ring-destructive/35 dark:bg-destructive/28 dark:ring-destructive/45",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-destructive/42 ring-destructive/55",
    chip: "bg-destructive/14 text-destructive ring-destructive/25",
    bar: "bg-destructive",
  },
};

export const guardrailSurfaceClasses: Record<
  GuardrailSurface,
  {
    rangeTrack: string;
    rangeActive: string;
    rangeIdle: string;
    detailCard: string;
    actionBtn: string;
  }
> = {
  clean: {
    rangeTrack: "inline-flex items-center gap-0.5 rounded-lg p-0.5",
    rangeActive: "bg-muted text-foreground font-semibold",
    rangeIdle: "bg-transparent text-muted-foreground hover:text-foreground",
    detailCard: "rounded-xl bg-card ring-1 ring-border shadow-2xs",
    actionBtn:
      "m-0 inline-flex h-7 max-w-[40%] shrink-0 cursor-pointer appearance-none items-center justify-center truncate rounded-lg border-0 bg-card px-2.5 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  },
  classic: {
    rangeTrack: "inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5 ring-1 ring-border/70",
    rangeActive: "bg-card text-foreground font-semibold shadow-2xs ring-1 ring-border/80",
    rangeIdle: "bg-transparent text-muted-foreground hover:text-foreground",
    detailCard: "rounded-xl bg-muted/75 ring-1 ring-border/70",
    actionBtn:
      "m-0 inline-flex h-7 max-w-[40%] shrink-0 cursor-pointer appearance-none items-center justify-center truncate rounded-full border-0 bg-card-foreground px-3 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/88 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[.98] motion-reduce:transition-none dark:bg-foreground dark:text-background dark:hover:bg-foreground/90",
  },
};

export const guardrailFunnelMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-funnel-expand {
    from { opacity: 0.35; transform: scaleX(0.24); }
    to { opacity: 1; transform: scaleX(1); }
  }
  @keyframes matt-funnel-sheen {
    0%, 72% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
    82% { opacity: 0.55; }
    100% { transform: translateX(240%) skewX(-18deg); opacity: 0; }
  }
  @keyframes matt-funnel-live-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.84); }
  }
  @keyframes matt-funnel-pixel {
    0%, 100% { opacity: 0.9; }
    50% { opacity: 0.32; }
  }
  [data-slot="guardrail-band"] {
    transform-origin: center;
    animation: matt-funnel-expand var(--ui-duration-slow) var(--ui-ease-out) both;
  }
  [data-slot="guardrail-sheen"] {
    animation: matt-funnel-sheen 6.4s linear infinite;
  }
  [data-slot="guardrail-live-dot"] {
    animation: matt-funnel-live-dot 2.2s ease-in-out infinite;
  }
  [data-slot="guardrail-agent-pixel"][data-live="true"] {
    animation: matt-funnel-pixel 2.4s ease-in-out infinite;
  }
}`;
