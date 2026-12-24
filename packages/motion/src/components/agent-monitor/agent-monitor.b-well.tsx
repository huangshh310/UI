"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FileText,
  Globe,
  Minimize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Terminal,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  buildFooterButtons,
  formatMonitorClock,
  formatMonitorCost,
  formatMonitorDuration,
  resolveMonitorStateLabel,
} from "./agent-monitor.a-model.js";
import type {
  MonitorAvatarProps,
  MonitorFooterProps,
  MonitorHeaderProps,
  MonitorStepKind,
  MonitorWellProps,
  StepKindGlyphProps,
} from "./agent-monitor.types.js";
import {
  AM_CLS,
  amStateBadgeClass,
  amStateDotClass,
  amWellClass,
} from "./agent-monitor.variants.js";

const KIND_ICONS: Record<MonitorStepKind, LucideIcon> = {
  read: FileText,
  search: Search,
  edit: Pencil,
  run: Terminal,
  think: Sparkles,
  web: Globe,
};

export function StepKindGlyph({ kind, icon, size = 12 }: StepKindGlyphProps) {
  if (icon) return <span className="inline-flex items-center justify-center">{icon}</span>;
  const Icon = kind ? KIND_ICONS[kind] : Terminal;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export function MonitorAvatar({ agent, compact = false }: MonitorAvatarProps) {
  const initial = (agent.name.trim().slice(0, 1) || "A").toUpperCase();
  const style = agent.color ? { backgroundColor: agent.color, color: "var(--ui-card)" } : undefined;
  return (
    <span
      data-slot="am-avatar"
      className={compact ? AM_CLS.avatarCompact : AM_CLS.avatar}
      style={style}
    >
      {agent.avatar ?? initial}
    </span>
  );
}

export function MonitorHeader({
  agent,
  state,
  cost,
  labels,
  collapseBtnRef,
  onFold,
}: MonitorHeaderProps) {
  const isLive = state === "running" || state === "waiting";
  return (
    <header data-slot="am-header" className="flex items-center gap-2">
      <MonitorAvatar agent={agent} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
          {agent.name}
        </div>
        {agent.role ? (
          <div className="truncate text-[11px] leading-3.5 text-muted-foreground">{agent.role}</div>
        ) : null}
      </div>
      <span
        data-slot={state === "running" ? "am-shimmer" : "am-cost"}
        className={`${AM_CLS.monoMuted} font-medium`}
      >
        {formatMonitorCost(cost)}
      </span>
      <output data-slot="am-state-badge" className={amStateBadgeClass(state)}>
        <span
          data-slot={isLive ? "am-dot-pulse" : "am-dot"}
          className={amStateDotClass(state)}
          aria-hidden="true"
        />
        <span>{resolveMonitorStateLabel(state, labels)}</span>
      </output>
      <button
        ref={collapseBtnRef}
        type="button"
        aria-label={labels.collapse}
        aria-expanded={true}
        onClick={onFold}
        className={AM_CLS.iconBtn}
      >
        <Minimize2 size={12} strokeWidth={1.9} aria-hidden="true" />
      </button>
    </header>
  );
}

function WellWaiting({ data, activeStep }: MonitorWellProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <AlertTriangle size={13} className="shrink-0 text-warning" aria-hidden="true" />
        <span className="truncate text-xs font-medium text-foreground">
          {data.ask?.title ?? activeStep?.label ?? ""}
        </span>
      </div>
      {data.ask?.command ? (
        <code data-slot="am-ask-command" className={AM_CLS.askCmd}>
          {data.ask.command}
        </code>
      ) : null}
    </div>
  );
}

function WellFinished({ data, elapsedSec, labels }: MonitorWellProps) {
  const { added, removed } = data.outcome ?? {};
  const hasDiff = typeof added === "number" || typeof removed === "number";
  return (
    <>
      <span className={AM_CLS.wellBoxOk}>
        <Check size={13} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
        {labels.finishedIn(formatMonitorDuration(elapsedSec))}
      </span>
      {hasDiff ? (
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium tabular-nums">
          {typeof added === "number" ? <span className="text-success">+{added}</span> : null}
          {typeof removed === "number" ? (
            <span className="text-destructive">-{removed}</span>
          ) : null}
        </span>
      ) : null}
    </>
  );
}

function WellRunning({ activeStep, elapsedSec, labels }: MonitorWellProps) {
  return (
    <>
      <span className={AM_CLS.wellBoxInfo}>
        <StepKindGlyph kind={activeStep?.kind} icon={activeStep?.icon} size={13} />
      </span>
      <span data-slot="am-shimmer" className="min-w-0 flex-1 truncate text-xs font-medium">
        {activeStep?.label ?? labels.stateRunning}
      </span>
      <span className={AM_CLS.monoMuted}>{formatMonitorClock(elapsedSec)}</span>
    </>
  );
}

function WellFailed({ data, activeStep, labels }: MonitorWellProps) {
  const err =
    data.outcome?.error ?? activeStep?.detail ?? activeStep?.label ?? labels.failedFallback;
  return (
    <>
      <span className={AM_CLS.wellBoxErr}>
        <XCircle size={13} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-destructive">{err}</span>
    </>
  );
}

function WellPassive({ data, activeStep, elapsedSec, labels }: MonitorWellProps) {
  const paused = data.state === "paused";
  const cancelled = data.state === "cancelled";
  const text = paused
    ? `${labels.pausedPrefix} · ${activeStep?.label ?? labels.statePaused}`
    : cancelled
      ? labels.cancelledAfter(formatMonitorDuration(elapsedSec))
      : labels.idleHint;
  return (
    <>
      {paused ? (
        <Pause size={13} className="shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : null}
      {cancelled ? (
        <Square size={12} className="shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : null}
      <span
        className={
          paused
            ? "min-w-0 flex-1 truncate text-xs text-foreground"
            : "min-w-0 flex-1 truncate text-xs text-muted-foreground"
        }
      >
        {text}
      </span>
      {paused ? <span className={AM_CLS.monoMuted}>{formatMonitorClock(elapsedSec)}</span> : null}
    </>
  );
}

export function MonitorWell(props: MonitorWellProps) {
  const { state } = props.data;
  const passive = state === "paused" || state === "cancelled" || state === "idle";
  return (
    <div data-slot="am-well" data-state={state} className={amWellClass(state)}>
      {state === "running" ? <WellRunning {...props} /> : null}
      {state === "waiting" ? <WellWaiting {...props} /> : null}
      {state === "finished" ? <WellFinished {...props} /> : null}
      {state === "failed" ? <WellFailed {...props} /> : null}
      {passive ? <WellPassive {...props} /> : null}
    </div>
  );
}

const FOOTER_ICONS = { pause: Pause, play: Play, retry: RotateCcw } as const;

export function MonitorFooter({ data, done, total, labels, actions }: MonitorFooterProps) {
  const buttons = buildFooterButtons(data, labels, actions);
  return (
    <footer
      data-slot="am-footer"
      className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/70 pt-2"
    >
      <div className="flex items-center gap-1.5">
        {buttons.map((btn) => {
          const Icon = btn.icon ? FOOTER_ICONS[btn.icon] : null;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={btn.onClick}
              className={btn.primary ? AM_CLS.primaryBtn : AM_CLS.ghostBtn}
            >
              {Icon ? <Icon size={11} aria-hidden="true" /> : null}
              <span>{btn.label}</span>
              {btn.kbd ? (
                <span className={AM_CLS.kbd} aria-hidden="true">
                  {btn.kbd}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <span data-slot="am-step-counter" className={AM_CLS.monoMuted}>
          {done}/{total}
        </span>
        {actions.onOpenLogs ? (
          <button type="button" onClick={actions.onOpenLogs} className={AM_CLS.linkBtn}>
            <span>{labels.logs}</span>
            <ArrowUpRight size={11} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </footer>
  );
}
