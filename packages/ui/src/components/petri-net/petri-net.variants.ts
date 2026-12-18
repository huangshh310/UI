export const petriSurfaces = {
  clean: {
    root: "rounded-2xl bg-card ring-1 ring-border",
    heading: "font-medium",
    control: "rounded-lg",
    board: "rounded-b-2xl",
    step: "rounded-2xl bg-card shadow-xs ring-1 ring-border",
    label: "font-medium",
    badge: "",
    action: "rounded-lg",
  },
  classic: {
    root: "rounded-3xl bg-muted px-1 pb-1",
    heading: "font-semibold",
    control: "rounded-full shadow-xs ring-1 ring-border",
    board: "rounded-2xl bg-card shadow-sm ring-1 ring-border",
    step: "rounded-xl bg-muted/60 ring-1 ring-border ring-inset",
    label: "font-semibold",
    badge: "rounded-full bg-current/5 px-1.5 font-semibold",
    action: "rounded-full",
  },
};

export const petriStates = {
  waiting: { label: "等待输入", tone: "text-muted-foreground" },
  ready: { label: "可触发", tone: "text-trail-strong" },
  approval: { label: "等待审批", tone: "text-warning" },
  starting: { label: "启动中", tone: "text-trail-strong" },
  working: { label: "工作中", tone: "text-trail-strong" },
  sending: { label: "交付中", tone: "text-trail-strong" },
  done: { label: "已完成", tone: "text-success" },
};

export const petriAgentColors = [
  "text-context-tool",
  "text-context-user",
  "text-context-file",
  "text-trail",
  "text-context-tools",
  "text-kept",
];

export const petriMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-petri-token {
    from { offset-distance: 0%; }
    to { offset-distance: 100%; }
  }
  @keyframes matt-petri-work {
    from { transform: translateX(-100%); }
    to { transform: translateX(100%); }
  }
  [data-slot="petri-flow"] {
    animation: matt-petri-token var(--ui-petri-pace) ease-in-out both;
  }
  [data-slot="petri-work"] {
    animation: matt-petri-work calc(2 * var(--ui-petri-pace)) ease-in-out both;
  }
  [data-slot="petri-net"][data-paused="true"] :is([data-slot="petri-flow"], [data-slot="petri-work"]) {
    animation-play-state: paused;
  }
}`;
