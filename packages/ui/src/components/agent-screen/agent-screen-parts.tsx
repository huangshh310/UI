"use client";

/**
 * AgentScreen 内部子部件：虚拟电脑顶栏、加载握手界面、虚拟光标层与底部时间轴回放控制条。
 */
import { cn } from "@matt-ui/utils";
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Hand,
  Monitor,
  MousePointer2,
  Play,
  Radio,
  Terminal,
} from "lucide-react";
import type { ReactNode } from "react";
import type {
  AgentScreenCursor,
  AgentScreenMode,
  AgentScreenStatus,
  AgentScreenStep,
} from "./agent-screen.types.js";
import {
  AGENT_SCREEN_FOCUS_RING,
  AGENT_STATUS_META,
  agentScreenTabVariants,
} from "./agent-screen.variants.js";

const MODE_ICON = {
  browser: Globe,
  terminal: Terminal,
  desktop: Monitor,
} as const;

const STATUS_SWITCH_ITEMS: { id: "working" | "loading"; label: string }[] = [
  { id: "working", label: "运行中" },
  { id: "loading", label: "连接中" },
];

export const AgentScreenLoadingView = ({
  label,
  mode,
}: {
  label: string;
  mode: AgentScreenMode;
}) => (
  <div
    className="relative flex size-full flex-col items-center justify-center gap-3 px-6 text-center"
    style={{
      backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px)",
      backgroundSize: "20px 20px",
    }}
  >
    <div className="relative flex size-10 items-center justify-center rounded-full border border-solid border-white/10 bg-white/[0.03]">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-[1.75px] border-solid border-white/15 border-t-white/90"
      />
    </div>
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-medium tracking-tight text-neutral-200">{label}</span>
      <span className="font-mono text-[10.5px] text-neutral-500">sandbox · isolated {mode}</span>
    </div>
  </div>
);

export const AgentScreenCursorOverlay = ({ cursor }: { cursor: AgentScreenCursor }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute z-20 transition-[left,top] duration-(--ui-duration-slow) ease-out"
    style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
  >
    {cursor.clicking && (
      <span className="absolute -top-2 -left-2 size-6 animate-ping rounded-full bg-white/35" />
    )}
    <MousePointer2 className="size-4 -translate-x-0.5 -translate-y-0.5 fill-white text-zinc-950 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]" />
    {cursor.label && (
      <span className="mt-1 ml-2.5 inline-flex items-center whitespace-nowrap rounded-full border border-solid border-white/15 bg-zinc-950/90 px-2 py-0.5 font-sans text-[10px] font-medium text-white shadow-md backdrop-blur-md">
        {cursor.label}
      </span>
    )}
  </div>
);

interface ChromeHeaderProps {
  title: string;
  mode: AgentScreenMode;
  status: AgentScreenStatus;
  url?: string;
  allowTakeover: boolean;
  actions?: ReactNode;
  onTakeoverToggle: () => void;
}

const TakeoverButton = ({
  isTakeover,
  disabled,
  onClick,
}: {
  isTakeover: boolean;
  disabled: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-pressed={isTakeover}
    onClick={onClick}
    className={cn(
      "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-solid px-2.5 font-sans text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
      isTakeover
        ? "border-amber-500/40 bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
        : "border-border bg-secondary/75 text-foreground hover:bg-secondary dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]",
      AGENT_SCREEN_FOCUS_RING,
    )}
  >
    {isTakeover ? (
      <Play aria-hidden="true" className="size-3" />
    ) : (
      <Hand aria-hidden="true" className="size-3" />
    )}
    <span>{isTakeover ? "交还智能体" : "接管控制"}</span>
  </button>
);

export const AgentScreenChromeHeader = (p: ChromeHeaderProps) => {
  const ModeIcon = MODE_ICON[p.mode];
  const meta = AGENT_STATUS_META[p.status];
  return (
    <div className="flex items-center justify-between gap-2 border-b border-solid border-border/80 bg-muted/40 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.025]">
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="relative flex size-2 shrink-0 items-center justify-center"
        >
          {meta.pulse && (
            <span
              className={cn(
                "absolute inline-flex size-full animate-ping rounded-full opacity-55",
                meta.dotClass,
              )}
            />
          )}
          <span className={cn("relative inline-flex size-1.5 rounded-full", meta.dotClass)} />
        </span>
        <span className="truncate text-xs font-medium tracking-tight text-foreground">
          {p.title}
        </span>
      </div>
      {p.url && (
        <div className="hidden min-w-0 max-w-[46%] flex-1 items-center gap-1.5 rounded-full border border-solid border-border/75 bg-card/85 px-2.5 py-0.5 font-mono text-[10.5px] text-muted-foreground sm:flex dark:border-white/10 dark:bg-black/30">
          <ModeIcon aria-hidden="true" className="size-3 shrink-0 opacity-70" />
          <span className="truncate">{p.url}</span>
        </div>
      )}
      <div className="flex shrink-0 items-center gap-1.5">
        {p.allowTakeover && (
          <TakeoverButton
            isTakeover={p.status === "takeover"}
            disabled={p.status === "loading"}
            onClick={p.onTakeoverToggle}
          />
        )}
        {p.actions}
      </div>
    </div>
  );
};

interface ScrubberProps {
  steps: AgentScreenStep[];
  currentStep: number;
  onStepChange: (index: number) => void;
}

const ScrubberStepButtons = ({
  clamped,
  total,
  onStepChange,
}: {
  clamped: number;
  total: number;
  onStepChange: (index: number) => void;
}) => (
  <div className="inline-flex items-center gap-0.5">
    <button
      type="button"
      aria-label="上一步"
      disabled={clamped <= 0}
      onClick={() => onStepChange(clamped - 1)}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
        AGENT_SCREEN_FOCUS_RING,
      )}
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label="下一步"
      disabled={clamped >= total - 1}
      onClick={() => onStepChange(clamped + 1)}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
        AGENT_SCREEN_FOCUS_RING,
      )}
    >
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const AgentScreenScrubber = ({ steps, currentStep, onStepChange }: ScrubberProps) => {
  const total = steps.length;
  const clamped = Math.max(0, Math.min(total - 1, currentStep));
  const isLive = clamped === total - 1;
  const activeStep = steps[clamped];

  return (
    <div className="flex flex-1 flex-wrap items-center gap-2">
      <ScrubberStepButtons clamped={clamped} total={total} onStepChange={onStepChange} />
      <div className="flex min-w-24 flex-1 items-center gap-1">
        {steps.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            aria-label={`跳转至第 ${idx + 1} 步：${s.label}`}
            aria-current={idx === clamped ? "step" : undefined}
            onClick={() => onStepChange(idx)}
            className={cn(
              "h-1.5 flex-1 cursor-pointer rounded-full border-0 p-0 transition-colors",
              idx <= clamped ? "bg-foreground" : "bg-foreground/15 hover:bg-foreground/30",
              AGENT_SCREEN_FOCUS_RING,
            )}
          />
        ))}
      </div>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {clamped + 1}/{total}
      </span>
      {!isLive ? (
        <button
          type="button"
          onClick={() => onStepChange(total - 1)}
          className={cn(
            "inline-flex h-5 cursor-pointer items-center gap-1 rounded-full border border-solid border-emerald-500/30 bg-emerald-500/12 px-2 font-sans text-[10px] font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
            AGENT_SCREEN_FOCUS_RING,
          )}
        >
          <Radio aria-hidden="true" className="size-2.5" />
          <span>回到实况</span>
        </button>
      ) : (
        activeStep?.timestamp && (
          <span className="hidden font-mono text-[10.5px] text-muted-foreground sm:inline">
            {activeStep.timestamp}
          </span>
        )
      )}
    </div>
  );
};

interface FooterBarProps {
  status: AgentScreenStatus;
  steps?: AgentScreenStep[];
  currentStep?: number;
  onStepChange?: (index: number) => void;
  onStatusChange?: (status: AgentScreenStatus) => void;
}

export const AgentScreenFooterDock = (p: FooterBarProps) => {
  const hasScrubber = Boolean(p.steps && p.steps.length > 1 && p.onStepChange);
  const meta = AGENT_STATUS_META[p.status];
  if (!hasScrubber && !p.onStatusChange) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-solid border-border/80 bg-muted/30 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.02]">
      {hasScrubber ? (
        <AgentScreenScrubber
          steps={p.steps!}
          currentStep={p.currentStep ?? p.steps!.length - 1}
          onStepChange={p.onStepChange!}
        />
      ) : (
        <span className="font-mono text-[11px] text-muted-foreground">{meta.label}</span>
      )}
      {p.onStatusChange && (
        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-solid border-border bg-muted/70 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
          {STATUS_SWITCH_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={p.status === item.id}
              onClick={() => p.onStatusChange?.(item.id)}
              className={cn(
                agentScreenTabVariants({ active: p.status === item.id }),
                AGENT_SCREEN_FOCUS_RING,
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
