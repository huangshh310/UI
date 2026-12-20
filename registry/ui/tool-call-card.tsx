// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { AlertCircle, Check, ChevronDown, Copy, Loader2, RotateCcw, Wrench } from "lucide-react";
import {
  Children,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";

export const tccRoot = [
  "group/tcc overflow-hidden rounded-xl bg-card font-sans text-card-foreground ring-1 ring-border shadow-2xs",
  "data-[surface=classic]:rounded-lg data-[surface=classic]:shadow-none",
].join(" ");

export const tccHeaderBtn = [
  "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2.5 border-0 bg-transparent px-3 py-2.5 text-start font-sans text-xs",
  "transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tccCodeBox = [
  "m-0 overflow-hidden whitespace-pre-wrap break-words rounded-lg bg-muted/55 p-2.5 font-mono text-[11.5px] leading-5 text-card-foreground",
  "group-data-[surface=classic]/tcc:ring-1 group-data-[surface=classic]/tcc:ring-border",
].join(" ");

export const tccGroupBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1 py-1 font-sans text-xs text-muted-foreground",
  "transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");
export type ToolCallCardStatus = "running" | "success" | "error";
export type ToolCallCardSurface = "clean" | "classic";

export interface ToolCallCardProps extends Omit<ComponentProps<"div">, "children"> {
  name: string;
  status: ToolCallCardStatus;
  summary?: ReactNode;
  icon?: ReactNode;
  args?: unknown;
  result?: unknown;
  error?: string;
  startedAt?: number;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnError?: boolean;
  onRetry?: () => void;
  maxCodeHeight?: number;
  surface?: ToolCallCardSurface;
}

export interface ToolCallGroupProps extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  label?: string;
  runningLabel?: string;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ToolCallCardSurface;
}
function formatDurationMs(ms?: number): string {
  if (ms === undefined || !Number.isFinite(ms)) return "";
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function serializePayload(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function StatusIndicator(props: {
  status: ToolCallCardStatus;
  durationText: string;
  surface: ToolCallCardSurface;
}) {
  const { status, durationText, surface } = props;
  if (status === "running") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-trail-strong tabular-nums">
        <Loader2 size={13} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
        <span>{durationText || "运行中"}</span>
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-destructive">
        <AlertCircle size={13} aria-hidden="true" />
        <span>失败</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground tabular-nums">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-4 w-4 items-center justify-center rounded-full",
          surface === "classic" ? "text-trail-strong" : "bg-trail-strong text-white",
        )}
      >
        <Check size={10} strokeWidth={2.5} />
      </span>
      {durationText && <span>{durationText}</span>}
    </span>
  );
}

function renderJsonLine(line: string, index: number) {
  const kv = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line);
  if (!kv) {
    return (
      <span className="block text-muted-foreground" key={index}>
        {line}
      </span>
    );
  }
  const [, indent, key, colon, rawVal] = kv;
  const val = rawVal ?? "";
  const isStr = val.startsWith('"');
  const isNumOrBool = /^(?:-?\d|true|false|null)/.test(val);
  const valClass = isStr
    ? "text-trail-strong"
    : isNumOrBool
      ? "text-warning"
      : "text-muted-foreground";
  return (
    <span className="block" key={index}>
      <span>{indent}</span>
      <span className="text-card-foreground">{key}</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valClass}>{val}</span>
    </span>
  );
}

function PayloadHeader({
  label,
  classic,
  copied,
  onCopy,
}: {
  label: string;
  classic: boolean;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span
        className={cn(
          "text-[10.5px] font-semibold text-muted-foreground",
          !classic && "tracking-wider uppercase",
        )}
      >
        {label}
      </span>
      <button
        type="button"
        aria-label={copied ? "已复制" : `复制 ${label}`}
        onClick={onCopy}
        className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-2xs transition-colors hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {copied ? <Check size={11} className="text-trail-strong" /> : <Copy size={11} />}
      </button>
    </div>
  );
}

function PayloadSection(props: {
  label: string;
  payload: unknown;
  maxCodeHeight: number;
  classic: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const text = serializePayload(props.payload);
  const lines = text.split("\n");
  const isLong = lines.length > 8 || text.length > 360;
  const handleCopy = () => {
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <PayloadHeader
        classic={props.classic}
        copied={copied}
        label={props.label}
        onCopy={handleCopy}
      />
      <div className="relative">
        <pre
          style={!expanded && isLong ? { maxHeight: props.maxCodeHeight } : undefined}
          className={tccCodeBox}
        >
          <span className="sr-only select-none">{text}</span>
          <code aria-hidden="true" className="block">
            {lines.map(renderJsonLine)}
          </code>
        </pre>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="m-0 mt-1 cursor-pointer appearance-none border-0 bg-transparent p-0 text-[11px] font-medium text-trail-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            {expanded ? "收起内容" : "展开全部"}
          </button>
        )}
      </div>
    </div>
  );
}

function ErrorBanner({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive ring-1 ring-destructive/25">
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <AlertCircle size={13} aria-hidden="true" className="shrink-0" />
        <span className="break-words">{error}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-card px-2 py-1 text-xs font-medium text-card-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <RotateCcw size={11} aria-hidden="true" />
          <span>重试</span>
        </button>
      )}
    </div>
  );
}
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
