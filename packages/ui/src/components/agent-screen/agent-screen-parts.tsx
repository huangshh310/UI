"use client";

/**
 * AgentScreen 内部子部件：虚拟电脑顶栏、加载握手界面与虚拟光标叠加层。
 */
import { cn } from "@matt-ui/utils";
import { Globe, Hand, Monitor, MousePointer2, Play, Terminal } from "lucide-react";
import type { ReactNode } from "react";
import type {
  AgentScreenCursor,
  AgentScreenLabels,
  AgentScreenMode,
  AgentScreenStatus,
} from "./agent-screen.types.js";
import { AGENT_SCREEN_FOCUS_RING, AGENT_STATUS_META } from "./agent-screen.variants.js";

const MODE_ICON = {
  browser: Globe,
  terminal: Terminal,
  desktop: Monitor,
} as const;

export const AgentScreenLoadingView = ({
  label,
  mode,
  labels,
}: {
  label: string;
  mode: AgentScreenMode;
  labels: AgentScreenLabels;
}) => (
  <div
    data-slot="agent-screen-loading"
    className="relative flex size-full flex-col items-center justify-center gap-3 px-6 text-center"
    style={{
      backgroundImage:
        "radial-gradient(circle, color-mix(in srgb, currentColor 10%, transparent) 1px, transparent 1px)",
      backgroundSize: "20px 20px",
    }}
  >
    <div className="relative flex size-10 items-center justify-center rounded-full border border-solid border-background/15 bg-background/5">
      <span
        aria-hidden="true"
        className="size-5 motion-safe:animate-spin rounded-full border-[1.75px] border-solid border-background/20 border-t-background/90"
      />
    </div>
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-medium tracking-tight text-background">{label}</span>
      <span className="font-mono text-[10.5px] text-background/60">{labels.sandboxMode(mode)}</span>
    </div>
  </div>
);

export const AgentScreenCursorOverlay = ({ cursor }: { cursor: AgentScreenCursor }) => (
  <div
    aria-hidden="true"
    data-slot="agent-screen-cursor"
    className="pointer-events-none absolute z-(--ui-z-base) transition-[left,top] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
    style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
  >
    {cursor.clicking && (
      <span className="absolute -top-2 -left-2 size-6 motion-safe:animate-ping rounded-full bg-background/35" />
    )}
    <MousePointer2 className="size-4 -translate-x-0.5 -translate-y-0.5 fill-background text-foreground drop-shadow-sm" />
    {cursor.label && (
      <span className="mt-1 ml-2.5 inline-flex items-center whitespace-nowrap rounded-full border border-solid border-background/20 bg-foreground/90 px-2 py-0.5 font-sans text-[10px] font-medium text-background shadow-md backdrop-blur-md">
        {cursor.label}
      </span>
    )}
  </div>
);

interface ChromeHeaderProps {
  titleId: string;
  title: ReactNode;
  mode: AgentScreenMode;
  status: AgentScreenStatus;
  url?: string;
  allowTakeover: boolean;
  actions?: ReactNode;
  labels: AgentScreenLabels;
  onTakeoverToggle: () => void;
}

const TakeoverButton = ({
  isTakeover,
  disabled,
  labels,
  onClick,
}: {
  isTakeover: boolean;
  disabled: boolean;
  labels: AgentScreenLabels;
  onClick: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-pressed={isTakeover}
    onClick={onClick}
    className={cn(
      "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-solid px-2.5 font-sans text-[11px] font-medium transition-colors duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-40",
      isTakeover
        ? "border-warning/40 bg-warning/15 text-warning hover:bg-warning/20"
        : "border-border bg-secondary text-secondary-foreground hover:bg-accent",
      AGENT_SCREEN_FOCUS_RING,
    )}
  >
    {isTakeover ? (
      <Play aria-hidden="true" className="size-3" />
    ) : (
      <Hand aria-hidden="true" className="size-3" />
    )}
    <span>{isTakeover ? labels.handBack : labels.takeover}</span>
  </button>
);

export const AgentScreenChromeHeader = (p: ChromeHeaderProps) => {
  const ModeIcon = MODE_ICON[p.mode];
  const meta = AGENT_STATUS_META[p.status];
  return (
    <div
      data-slot="agent-screen-header"
      className="flex items-center justify-between gap-2 border-b border-solid border-border bg-muted/40 px-3 py-2"
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="relative flex size-2 shrink-0 items-center justify-center"
        >
          {meta.pulse && (
            <span
              className={cn(
                "absolute inline-flex size-full motion-safe:animate-ping rounded-full opacity-55",
                meta.dotClass,
              )}
            />
          )}
          <span className={cn("relative inline-flex size-1.5 rounded-full", meta.dotClass)} />
        </span>
        <span
          id={p.titleId}
          className="truncate text-xs font-medium tracking-tight text-foreground"
        >
          {p.title}
        </span>
      </div>
      {p.url && (
        <div className="hidden min-w-0 max-w-[46%] flex-1 items-center gap-1.5 rounded-full border border-solid border-border bg-card px-2.5 py-0.5 font-mono text-[10.5px] text-muted-foreground sm:flex">
          <ModeIcon aria-hidden="true" className="size-3 shrink-0 opacity-70" />
          <span className="truncate">{p.url}</span>
        </div>
      )}
      <div className="flex shrink-0 items-center gap-1.5">
        {p.allowTakeover && (
          <TakeoverButton
            isTakeover={p.status === "takeover"}
            disabled={p.status === "loading"}
            labels={p.labels}
            onClick={p.onTakeoverToggle}
          />
        )}
        {p.actions}
      </div>
    </div>
  );
};
