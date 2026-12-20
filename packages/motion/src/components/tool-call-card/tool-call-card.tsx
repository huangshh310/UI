"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown, Wrench } from "lucide-react";
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";
import {
  ErrorBanner,
  formatDurationMs,
  PayloadSection,
  StatusIndicator,
} from "./tool-call-card.parts.js";
import type { ToolCallCardProps, ToolCallGroupProps } from "./tool-call-card.types.js";
import { tccGroupBtn, tccHeaderBtn, tccRoot } from "./tool-call-card.variants.js";

function useLiveElapsed(
  status: ToolCallCardProps["status"],
  startedAt?: number,
  duration?: number,
) {
  const [elapsed, setElapsed] = useState(duration ?? 0);
  useEffect(() => {
    if (status !== "running") return;
    const base = startedAt ?? Date.now();
    const tick = window.setInterval(() => setElapsed(Date.now() - base), 200);
    return () => window.clearInterval(tick);
  }, [status, startedAt]);
  return status === "running" ? elapsed : duration;
}

function stripCardProps(raw: ToolCallCardProps) {
  const {
    name: _n,
    status: _st,
    summary: _sm,
    icon: _i,
    args: _a,
    result: _r,
    error: _e,
    startedAt: _sa,
    duration: _d,
    defaultOpen: _do,
    open: _o,
    onOpenChange: _oc,
    openOnError: _oe,
    onRetry: _or,
    maxCodeHeight: _mh,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function CardBodyPanel({
  raw,
  bodyId,
  classic,
}: {
  raw: ToolCallCardProps;
  bodyId: string;
  classic: boolean;
}) {
  const maxH = raw.maxCodeHeight ?? 220;
  return (
    <div id={bodyId} className="flex flex-col gap-3 border-t border-border/65 px-3 py-3">
      {raw.status === "error" && raw.error && (
        <ErrorBanner error={raw.error} onRetry={raw.onRetry} />
      )}
      {raw.args !== undefined && (
        <PayloadSection
          label={classic ? "Arguments" : "ARGUMENTS"}
          payload={raw.args}
          maxCodeHeight={maxH}
          classic={classic}
        />
      )}
      {raw.result !== undefined && (
        <PayloadSection
          label={classic ? "Result" : "RESULT"}
          payload={raw.result}
          maxCodeHeight={maxH}
          classic={classic}
        />
      )}
      {raw.result === undefined && raw.status === "running" && (
        <p className="m-0 text-xs text-muted-foreground">等待返回结果…</p>
      )}
    </div>
  );
}

function resolveInitialOpen(raw: ToolCallCardProps): boolean {
  if (raw.defaultOpen !== undefined) return raw.defaultOpen;
  return (raw.openOnError ?? true) && raw.status === "error";
}

interface CardHeaderButtonProps {
  raw: ToolCallCardProps;
  bodyId: string;
  isOpen: boolean;
  surface: "clean" | "classic";
  ms: number | undefined;
  onToggle: () => void;
}

function CardHeaderButton({ raw, bodyId, isOpen, surface, ms, onToggle }: CardHeaderButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={bodyId}
      onClick={onToggle}
      className={tccHeaderBtn}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center text-muted-foreground",
            surface === "classic" && "h-6 w-6 rounded-md bg-muted",
          )}
        >
          {raw.icon ?? <Wrench size={14} />}
        </span>
        <span className="shrink-0 font-mono text-xs font-semibold text-card-foreground">
          {raw.name}
        </span>
        {raw.summary && <span className="truncate text-muted-foreground">{raw.summary}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <StatusIndicator
          durationText={formatDurationMs(ms)}
          status={raw.status}
          surface={surface}
        />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "text-muted-foreground transition-transform duration-150 motion-reduce:transition-none",
            isOpen && "rotate-180",
          )}
          size={13}
        />
      </span>
    </button>
  );
}

export function ToolCallCard(raw: ToolCallCardProps) {
  const [internalOpen, setInternalOpen] = useState(() => resolveInitialOpen(raw));
  const isOpen = raw.open ?? internalOpen;
  const bodyId = useId();
  const surface = raw.surface ?? "clean";
  const ms = useLiveElapsed(raw.status, raw.startedAt, raw.duration);
  const toggle = () => {
    const next = !isOpen;
    if (raw.open === undefined) setInternalOpen(next);
    raw.onOpenChange?.(next);
  };

  return (
    <div
      {...stripCardProps(raw)}
      data-slot="tool-call-card"
      data-surface={surface}
      data-status={raw.status}
      className={cn(tccRoot, raw.className)}
    >
      <CardHeaderButton
        bodyId={bodyId}
        isOpen={isOpen}
        ms={ms}
        onToggle={toggle}
        raw={raw}
        surface={surface}
      />
      {isOpen && <CardBodyPanel raw={raw} bodyId={bodyId} classic={surface === "classic"} />}
    </div>
  );
}

function summarizeGroupChildren(children: ToolCallGroupProps["children"]) {
  let count = 0;
  let running = 0;
  let failed = 0;
  let totalMs = 0;
  const icons: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const p = (child as ReactElement<Partial<ToolCallCardProps>>).props;
    if (!p.status) return;
    count += 1;
    if (icons.length < 3) icons.push(p.icon ?? <Wrench size={11} />);
    if (p.status === "running") running += 1;
    if (p.status === "error") failed += 1;
    if (typeof p.duration === "number") totalMs += p.duration;
  });
  return { count, running, failed, totalMs, icons };
}

function resolveGroupMeta(raw: ToolCallGroupProps) {
  const stats = summarizeGroupChildren(raw.children);
  return {
    failed: stats.failed,
    icons: stats.icons,
    durationText: formatDurationMs(raw.duration ?? (stats.totalMs > 0 ? stats.totalMs : undefined)),
    titleText:
      stats.running > 0
        ? (raw.runningLabel ?? "正在调用工具…")
        : (raw.label ?? `已调用 ${stats.count} 个工具`),
  };
}

function stripGroupProps(raw: ToolCallGroupProps) {
  const {
    children: _c,
    label: _l,
    runningLabel: _rl,
    duration: _d,
    defaultOpen: _do,
    open: _o,
    onOpenChange: _oc,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function StackedToolIcons({ icons }: { icons: readonly ReactNode[] }) {
  if (icons.length === 0) return null;
  return (
    <span aria-hidden="true" className="flex items-center -space-x-1.5">
      {icons.map((icon, idx) => (
        <span
          className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-card text-muted-foreground ring-1 ring-border shadow-2xs"
          key={idx}
        >
          {icon}
        </span>
      ))}
    </span>
  );
}

export function ToolCallGroup(raw: ToolCallGroupProps) {
  const [internalOpen, setInternalOpen] = useState(raw.defaultOpen ?? false);
  const isOpen = raw.open ?? internalOpen;
  const listId = useId();
  const meta = resolveGroupMeta(raw);

  const toggle = () => {
    const next = !isOpen;
    if (raw.open === undefined) setInternalOpen(next);
    raw.onOpenChange?.(next);
  };

  return (
    <div
      {...stripGroupProps(raw)}
      data-slot="tool-call-group"
      data-surface={raw.surface ?? "clean"}
      className={cn("flex w-full flex-col gap-2 font-sans", raw.className)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={toggle}
        className={tccGroupBtn}
      >
        <StackedToolIcons icons={meta.icons} />
        <span className="font-medium text-card-foreground">{meta.titleText}</span>
        {meta.failed > 0 && (
          <span className="font-medium text-destructive">· {meta.failed} 失败</span>
        )}
        {meta.durationText && <span className="tabular-nums">· {meta.durationText}</span>}
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-150 motion-reduce:transition-none",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen && (
        <div id={listId} className="flex flex-col gap-2">
          {raw.children}
        </div>
      )}
    </div>
  );
}
