import { cn } from "@matt-ui/utils";
import { Check, Hand, Lock, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { BuiltinBrowserCanvas, WmAgentPixelMark } from "./workflow-monitor.b-page.js";
import type {
  MonitorAgentConfig,
  MonitorControlMode,
  MonitorCursorState,
  WorkflowMonitorLabels,
} from "./workflow-monitor.types.js";
import { wmStatusBadgeClass, wmTakeoverBtnClass } from "./workflow-monitor.variants.js";

export { WmAgentPixelMark };

function WmStatusPill({
  mode,
  reducedMotion,
  labels,
}: {
  mode: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
}) {
  if (mode === "done") {
    return (
      <span aria-live="polite" data-wm-state="done" className={wmStatusBadgeClass("done")}>
        <Check size={11} strokeWidth={2.3} aria-hidden="true" />
        <span>{labels.statusDone}</span>
      </span>
    );
  }
  if (mode === "you") {
    return (
      <span aria-live="polite" data-wm-state="you" className={wmStatusBadgeClass("you")}>
        <Hand size={11} strokeWidth={2} aria-hidden="true" />
        <span>{labels.statusYou}</span>
      </span>
    );
  }
  return (
    <span aria-live="polite" data-wm-state="working" className={wmStatusBadgeClass("working")}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-2.5 rounded-full border-[1.5px] border-info/30 border-t-info",
          !reducedMotion && "animate-spin",
        )}
      />
      <span>{labels.statusWorking}</span>
    </span>
  );
}

const cursorMotionTransition = (reducedMotion: boolean) =>
  reducedMotion
    ? { duration: 0 }
    : {
        left: { type: "spring" as const, stiffness: 190, damping: 24 },
        top: { type: "spring" as const, stiffness: 190, damping: 24 },
        scale: { duration: 0.16 },
        opacity: { duration: 0.25 },
      };

function WmCursorRipple({ show, rippleKey }: { show: boolean; rippleKey: string }) {
  if (!show) return null;
  return (
    <motion.span
      key={rippleKey}
      initial={{ scale: 0.4, opacity: 0.75 }}
      animate={{ scale: 2.3, opacity: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="absolute -top-1.5 -left-1.5 size-5 rounded-full border-2 border-palette-pink"
    />
  );
}

function WmCursorPointerSvg() {
  return (
    <svg width="16" height="18" viewBox="0 0 16 18" fill="none" className="shrink-0 drop-shadow-xs">
      <path
        d="M2 1.5L14 10.2L8.4 11.2L6.2 16.5L2 1.5Z"
        fill="var(--ui-foreground)"
        stroke="var(--ui-card)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WmCursorFlag({
  name,
  cursor,
  parked,
  reducedMotion,
}: {
  name: string;
  cursor: MonitorCursorState;
  parked: boolean;
  reducedMotion: boolean;
}) {
  const left = parked ? 8 : cursor.x;
  const top = parked ? 82 : cursor.y;
  const clicking = Boolean(cursor.clicking) && !parked;

  return (
    <motion.div
      aria-hidden="true"
      data-wm-cursor=""
      data-parked={parked ? "true" : undefined}
      data-clicking={clicking ? "true" : undefined}
      animate={{
        left: `${left}%`,
        top: `${top}%`,
        opacity: parked ? 0.35 : 1,
        scale: clicking && !reducedMotion ? 0.86 : 1,
      }}
      transition={cursorMotionTransition(reducedMotion)}
      className="pointer-events-none absolute z-10 flex items-start gap-1"
    >
      <WmCursorRipple show={clicking && !reducedMotion} rippleKey={`${left}-${top}`} />
      <WmCursorPointerSvg />
      <span className="mt-3 rounded-[9px] bg-foreground px-2.5 py-1 text-[11.5px] leading-4 font-medium whitespace-nowrap text-background shadow-sm">
        {name}
      </span>
    </motion.div>
  );
}

export interface WmBrowserStageProps {
  agent: MonitorAgentConfig;
  control: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onToggleControl: () => void;
}

function WmBrowserChromeBar({ url }: { url: string }) {
  return (
    <div className="grid h-6 grid-cols-[44px_minmax(0,1fr)_44px] items-center border-b border-border/70 bg-secondary/75 px-2.5">
      <div aria-hidden="true" className="flex items-center gap-1">
        <span className="size-2 rounded-full bg-foreground/15" />
        <span className="size-2 rounded-full bg-foreground/15" />
        <span className="size-2 rounded-full bg-foreground/15" />
      </div>
      <div className="mx-auto flex h-4 max-w-[260px] items-center gap-1 rounded-[4px] bg-card px-2 text-[10px] leading-none text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Lock size={9} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{url}</span>
      </div>
      <span aria-hidden="true" />
    </div>
  );
}

function WmStageHeader({
  agent,
  control,
  reducedMotion,
  labels,
}: {
  agent: WmBrowserStageProps["agent"];
  control: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
}) {
  return (
    <div className="flex h-5 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <WmAgentPixelMark busy={control === "working"} reducedMotion={reducedMotion} />
        <span className="truncate text-[13px] font-medium text-foreground">{agent.name}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
          <Sparkles
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
            className="text-palette-orange"
          />
          <span>{agent.model}</span>
        </span>
      </div>
      <WmStatusPill mode={control} reducedMotion={reducedMotion} labels={labels} />
    </div>
  );
}

export function WmBrowserStage(p: WmBrowserStageProps) {
  const isYou = p.control === "you";
  const cursor = p.agent.cursor ?? { x: 46, y: 78 };

  return (
    <div className="flex flex-col gap-3 p-3.5">
      <WmStageHeader
        agent={p.agent}
        control={p.control}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
      />
      <div
        data-control={p.control}
        className="overflow-hidden rounded-md bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.05)]"
      >
        <WmBrowserChromeBar url={p.agent.url} />
        <div className="relative min-h-[280px] bg-card @[540px]/wm:aspect-[2/1]">
          {p.agent.children ? (
            p.agent.children
          ) : p.agent.page ? (
            <BuiltinBrowserCanvas page={p.agent.page} reducedMotion={p.reducedMotion} />
          ) : null}
          <WmCursorFlag
            name={p.agent.name}
            cursor={cursor}
            parked={isYou}
            reducedMotion={p.reducedMotion}
          />
          {p.control !== "done" ? (
            <div className="absolute right-4 bottom-4 z-20">
              <button
                type="button"
                data-wm-takeover=""
                onClick={p.onToggleControl}
                className={wmTakeoverBtnClass(isYou)}
              >
                <Hand size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>{isYou ? p.labels.handBack : p.labels.takeOver}</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
