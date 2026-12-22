import type {
  RelayAgentStatus,
  RelayAgentTone,
  RelayEndStatus,
  RelaySurface,
} from "./handoff-relay.types.js";

export const relayToneStyles: Record<
  RelayAgentTone,
  {
    fill: string;
    soft: string;
  }
> = {
  blue: {
    fill: "fill-trail-strong",
    soft: "bg-trail/12 ring-trail/25",
  },
  violet: {
    fill: "fill-info",
    soft: "bg-context-file/14 ring-context-file/26",
  },
  orange: {
    fill: "fill-commit-fix",
    soft: "bg-conflict/14 ring-conflict/28",
  },
  green: {
    fill: "fill-success",
    soft: "bg-kept/14 ring-kept/28",
  },
  rose: {
    fill: "fill-commit-release",
    soft: "bg-context-user/14 ring-context-user/26",
  },
};

export const relayStatusBadge: Record<RelayAgentStatus, { label: string; cls: string }> = {
  waiting: {
    label: "等待中",
    cls: "bg-muted text-muted-foreground ring-border",
  },
  working: {
    label: "执行中",
    cls: "bg-trail/14 text-trail-strong ring-trail/28",
  },
  done: {
    label: "已完成",
    cls: "bg-kept/16 text-success ring-kept/30",
  },
};

export const relayEndBadge: Record<RelayEndStatus, { label: string; cls: string }> = {
  approved: {
    label: "已批准",
    cls: "bg-kept/16 text-success ring-kept/30",
  },
  failed: {
    label: "已失败",
    cls: "bg-destructive/14 text-destructive ring-destructive/28",
  },
};

export const relaySurfaceStyles: Record<
  RelaySurface,
  {
    shell: string;
    headerPad: string;
    bodyWell: string;
    controlBtn: string;
    iconBtn: string;
  }
> = {
  clean: {
    shell:
      "@container relative box-border mx-auto flex w-full max-w-[460px] min-w-0 flex-col rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
    headerPad: "px-4 pt-3.5 pb-2.5",
    bodyWell: "flex min-w-0 flex-col",
    controlBtn:
      "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    iconBtn:
      "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  },
  classic: {
    shell:
      "@container relative box-border mx-auto flex w-full max-w-[460px] min-w-0 flex-col rounded-2xl bg-muted/75 p-2 font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
    headerPad: "px-2.5 pt-1.5 pb-2.5",
    bodyWell:
      "flex min-w-0 flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border shadow-2xs",
    controlBtn:
      "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-card-foreground px-3 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/88 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none dark:bg-foreground dark:text-background",
    iconBtn:
      "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-muted text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  },
};

export const relayMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-relay-spark {
    0% { transform: translateX(-120%); opacity: 0; }
    20% { opacity: 0.95; }
    80% { opacity: 0.95; }
    100% { transform: translateX(260%); opacity: 0; }
  }
  @keyframes matt-relay-pixel {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.28; }
  }
  @keyframes matt-relay-shimmer {
    0% { background-position: 180% 0; }
    100% { background-position: -80% 0; }
  }
  @keyframes matt-relay-log-in {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  [data-slot="relay-spark"] {
    animation: matt-relay-spark 2.1s ease-in-out infinite;
  }
  [data-slot="relay-spark"][data-paused="true"] {
    animation-play-state: paused;
  }
  [data-slot="relay-pixel"][data-working="true"] {
    animation: matt-relay-pixel 1.5s ease-in-out infinite;
  }
  [data-slot="relay-agent-name"][data-working="true"] {
    background-image: linear-gradient(90deg, currentColor 0%, currentColor 38%, var(--ui-trail) 50%, currentColor 62%, currentColor 100%);
    background-size: 240% 100%;
    background-clip: text;
    -webkit-background-clip: text;
    animation: matt-relay-shimmer 2.6s linear infinite;
  }
  [data-slot="relay-log-item"] {
    animation: matt-relay-log-in var(--ui-duration-fast) var(--ui-ease-out) both;
  }
}`;
