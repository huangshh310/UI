// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AI 错误堆栈与源码上下文排查面板：
 * 支持终端退出码条、一键「请求修复」、红线高亮出错源码上下文、框架帧折叠与 Caused by 根因链。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertCircle, Check, ChevronDown, Copy, FileCode2, Terminal, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const aiStackTraceContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "rounded-2xl border border-solid border-border/85 bg-card p-4 shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] sm:p-5 dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const STACK_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const STACK_DEFAULT_COMMAND: AiStackCommand = {
  command: "curl -sf localhost:3000/api/users",
  exitCode: 22,
  duration: "1.8s",
};

export const STACK_DEFAULT_FRAMES: AiStackFrame[] = [
  {
    id: "f-undici",
    location: "node:internal/deps/undici/undici:13510:13",
  },
  {
    id: "f-users",
    fn: "async getUsers",
    location: "lib/users.ts:10:26",
    snippet: {
      file: "lib/users.ts",
      lines: [
        {
          lineNumber: 7,
          content: 'const ACCOUNTS_URL = process.env.ACCOUNTS_URL ?? "http://127.0.0.1:8787";',
        },
        { lineNumber: 8, content: "" },
        { lineNumber: 9, content: "export async function getUsers(): Promise<User[]> {" },
        {
          lineNumber: 10,
          content: "  const response = await fetch(`${ACCOUNTS_URL}/users`, {",
          highlight: true,
        },
        { lineNumber: 11, content: "    next: { revalidate: 60 }," },
        { lineNumber: 12, content: "  });" },
        { lineNumber: 13, content: "  const rows: UserRow[] = await response.json();" },
        { lineNumber: 14, content: "  return rows.map(toUser);" },
        { lineNumber: 15, content: "}" },
      ],
    },
  },
  {
    id: "f-route",
    fn: "async GET",
    location: "app/api/users/route.ts:8:17",
  },
  {
    id: "f-fw-1",
    fn: "AppRouteRouteModule.do",
    location: "next/dist/server/route-modules/app-route/module.js:412:21",
    framework: true,
    frameworkLabel: "next",
  },
  {
    id: "f-fw-2",
    fn: "AppRouteRouteModule.handle",
    location: "next/dist/server/route-modules/app-route/module.js:518:30",
    framework: true,
    frameworkLabel: "next",
  },
  {
    id: "f-fw-3",
    fn: "NextNodeServer.handleCatchallRenderRequest",
    location: "next/dist/server/next-server.js:304:19",
    framework: true,
    frameworkLabel: "next",
  },
];

export const STACK_DEFAULT_CAUSE: AiStackCause = {
  name: "Error",
  code: "ECONNREFUSED",
  message: "connect ECONNREFUSED 127.0.0.1:8787",
};
export type AiStackTraceVariant = "card" | "seamless";

export interface AiStackCommand {
  /** 执行的命令文本 */
  command: string;
  /** 退出码（非 0 显示红色 exit N） */
  exitCode?: number;
  /** 执行耗时（如 1.8s） */
  duration?: string;
}

export interface AiStackCodeLine {
  lineNumber: number;
  content: string;
  highlight?: boolean;
}

export interface AiStackCodeSnippet {
  file: string;
  lines: AiStackCodeLine[];
}

export interface AiStackFrame {
  id: string;
  /** 函数名（可选，如 async getUsers） */
  fn?: string;
  /** 文件与行列位置（如 lib/users.ts:10:26） */
  location: string;
  /** 是否属于框架/运行时内部帧（默认折叠归组） */
  framework?: boolean;
  /** 框架名分组标识（如 next） */
  frameworkLabel?: string;
  /** 内嵌源码上下文预览 */
  snippet?: AiStackCodeSnippet;
}

export interface AiStackCause {
  name: string;
  code?: string;
  message: string;
}

export interface AiStackTraceProps {
  /** 可选顶部命令执行摘要行（如 Ran curl -sf ... exit 22） */
  command?: AiStackCommand | null;
  /** 错误类型名（如 TypeError） */
  errorName?: string;
  /** 错误消息（如 fetch failed） */
  errorMessage?: string;
  /** 调用栈帧列表 */
  frames?: AiStackFrame[];
  /** 折叠框架帧总数提示（默认按 framework 帧数计算） */
  frameworkFrameCount?: number;
  /** 框架分组标签（如 next） */
  frameworkGroupLabel?: string;
  /** 底层根因链（Caused by） */
  cause?: AiStackCause | null;
  /** 是否默认展开堆栈卡片，默认 true */
  defaultOpen?: boolean;
  /** 容器风格：card 或 seamless */
  variant?: AiStackTraceVariant;
  /** 点击“请求修复”回调 */
  onAskFix?: (payload: { name: string; message: string }) => void;
  /** 点击复制堆栈回调 */
  onCopy?: (rawTrace: string) => void;
  /** 自定义类名 */
  className?: string;
}
function SnippetCodeLine({ line }: { line: AiStackCodeSnippet["lines"][number] }) {
  return (
    <div
      className={cn(
        "relative flex items-start px-3 py-0.5",
        line.highlight
          ? "bg-rose-500/12 text-foreground dark:bg-rose-500/16"
          : "text-foreground/88",
      )}
    >
      {line.highlight ? (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-rose-500" />
      ) : null}
      <span
        className={cn(
          "mr-4 w-6 shrink-0 text-right tabular-nums select-none",
          line.highlight
            ? "font-semibold text-rose-700 dark:text-rose-300"
            : "text-muted-foreground/70",
        )}
      >
        {line.lineNumber}
      </span>
      <span className="min-w-0 break-all whitespace-pre-wrap">{line.content || " "}</span>
    </div>
  );
}

function StackCodeSnippet({ snippet }: { snippet: AiStackCodeSnippet }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const handleCopySnippet = () => {
    const code = snippet.lines.map((l) => l.content).join("\n");
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };

  return (
    <div className="my-2 overflow-hidden rounded-xl border border-solid border-border/85 bg-muted/20 dark:border-white/10 dark:bg-black/30">
      <div className="flex items-center justify-between gap-2 border-b border-solid border-border/70 bg-muted/45 px-3 py-1.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground/80">
          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          {snippet.file}
        </span>
        <button
          type="button"
          onClick={handleCopySnippet}
          aria-label={`复制 ${snippet.file} 代码片段`}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            STACK_FOCUS_RING,
          )}
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
      <div className="py-1.5 font-mono text-[11.5px] leading-5">
        {snippet.lines.map((line) => (
          <SnippetCodeLine key={line.lineNumber} line={line} />
        ))}
      </div>
    </div>
  );
}

function FrameworkFramesToggle({
  frames,
  count,
  label,
}: {
  frames: AiStackFrame[];
  count: number;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  if (frames.length === 0) return null;

  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-border/90 bg-muted/35 px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground dark:border-white/14 dark:bg-white/[0.03]",
          STACK_FOCUS_RING,
        )}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-normal)",
            !open && "-rotate-90",
          )}
        />
        <span>{count} 个框架帧</span>
        <span className="rounded bg-background/90 px-1.5 py-0.5 text-[10px] text-foreground/75 dark:bg-white/10">
          {label}
        </span>
      </button>

      {open ? (
        <div className="mt-2 ml-2.5 space-y-1 border-l border-solid border-border/75 pl-3 font-mono text-[11px] text-muted-foreground dark:border-white/10">
          {frames.map((frame) => (
            <div key={frame.id} className="truncate">
              {frame.fn ? <span className="mr-2 text-foreground/85">{frame.fn}</span> : null}
              <span>{frame.location}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function StackCauseFooter({ cause }: { cause: AiStackCause }) {
  return (
    <div className="border-t border-solid border-border/75 bg-amber-500/[0.04] px-4 py-3 font-mono text-xs dark:border-white/10 dark:bg-amber-500/[0.06]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Caused by
        </span>
        <span className="font-semibold text-foreground">{cause.name}</span>
        {cause.code ? (
          <span className="rounded-md border border-solid border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-rose-700 dark:text-rose-300">
            {cause.code}
          </span>
        ) : null}
      </div>
      <p className="m-0 mt-1 text-[11.5px] text-muted-foreground">{cause.message}</p>
    </div>
  );
}
function CommandExitBadge({ exitCode }: { exitCode?: number }) {
  if (typeof exitCode !== "number") return null;
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-medium",
        exitCode === 0
          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
          : "bg-rose-500/12 text-rose-700 dark:text-rose-300",
      )}
    >
      exit {exitCode}
    </span>
  );
}

function CommandHeader({
  command,
  open,
  onToggle,
}: {
  command: AiStackCommand;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-3 rounded-xl border border-solid border-border/80 bg-muted/40 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="shrink-0">已执行</span>
        <code className="truncate font-mono text-[11.5px] font-medium text-foreground/90">
          {command.command}
        </code>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <CommandExitBadge exitCode={command.exitCode} />
        {command.duration ? (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {command.duration}
          </span>
        ) : null}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? "折叠错误堆栈" : "展开错误堆栈"}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            STACK_FOCUS_RING,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              open && "rotate-180",
            )}
          />
        </button>
      </div>
    </div>
  );
}

function FrameRow({ frame }: { frame: AiStackFrame }) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11.5px] leading-relaxed">
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-1.5 shrink-0 -translate-y-0.5 rounded-full",
            frame.snippet ? "bg-rose-500" : "bg-muted-foreground/45",
          )}
        />
        {frame.fn ? <span className="font-semibold text-foreground">{frame.fn}</span> : null}
        <span className="break-all text-muted-foreground">{frame.location}</span>
      </div>
      {frame.snippet ? <StackCodeSnippet snippet={frame.snippet} /> : null}
    </div>
  );
}

function TraceCardHeader(p: {
  errorName: string;
  errorMessage: string;
  copied: boolean;
  onAskFix: () => void;
  onCopy: () => void;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 bg-rose-500/[0.04] px-4 py-3 dark:border-white/10 dark:bg-rose-500/[0.07]">
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-xs">
          <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span className="rounded bg-rose-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 dark:text-rose-300">
            失败
          </span>
          <span className="font-mono font-semibold text-foreground">{p.errorName}</span>
        </div>
        <p className="m-0 pl-6 text-[13.5px] font-medium text-foreground">{p.errorMessage}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={p.onAskFix}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
            STACK_FOCUS_RING,
          )}
        >
          <Wrench className="size-3" aria-hidden="true" />
          请求修复
        </button>
        <button
          type="button"
          onClick={p.onCopy}
          aria-label="复制错误堆栈"
          className={cn(
            "inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-solid border-border/80 bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground dark:border-white/12 dark:bg-white/[0.05]",
            STACK_FOCUS_RING,
          )}
        >
          {p.copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function formatRawTrace(
  name: string,
  message: string,
  frames: AiStackFrame[],
  cause?: AiStackCause | null,
) {
  const causeLine = cause
    ? [`Caused by ${cause.name}${cause.code ? ` ${cause.code}` : ""}: ${cause.message}`]
    : [];
  return [
    `${name}: ${message}`,
    ...frames.map((f) => `  at ${f.fn ? `${f.fn} ` : ""}${f.location}`),
    ...causeLine,
  ].join("\n");
}

const resolveOptionalDefault = <T,>(
  provided: T | null | undefined,
  previewDefault: T,
  isPreview: boolean,
) => (provided !== undefined ? provided : isPreview ? previewDefault : null);

const resolveStackConfig = (props: AiStackTraceProps) => {
  const isPreview =
    props.errorName === undefined && props.errorMessage === undefined && props.frames === undefined;
  return {
    command: resolveOptionalDefault(props.command, STACK_DEFAULT_COMMAND, isPreview),
    errorName: props.errorName ?? "TypeError",
    errorMessage: props.errorMessage ?? "fetch failed",
    frames: props.frames ?? (isPreview ? STACK_DEFAULT_FRAMES : []),
    frameworkGroupLabel: props.frameworkGroupLabel ?? "next",
    cause: resolveOptionalDefault(props.cause, STACK_DEFAULT_CAUSE, isPreview),
    defaultOpen: props.defaultOpen ?? true,
    variant: props.variant ?? ("card" as const),
  };
};

const useCopyStatus = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const trigger = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, trigger };
};

export function AiStackTrace(props: AiStackTraceProps) {
  const cfg = resolveStackConfig(props);
  const [open, setOpen] = useState(cfg.defaultOpen);
  const { copied, trigger } = useCopyStatus();
  const appFrames = cfg.frames.filter((f) => !f.framework);
  const fwFrames = cfg.frames.filter((f) => f.framework);
  const fwCount =
    props.frameworkFrameCount ?? (cfg.frames === STACK_DEFAULT_FRAMES ? 8 : fwFrames.length);

  const handleCopyTrace = () => {
    const text = formatRawTrace(cfg.errorName, cfg.errorMessage, cfg.frames, cfg.cause);
    props.onCopy?.(text);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    trigger();
  };

  return (
    <div
      data-slot="ai-stack-trace"
      data-variant={cfg.variant}
      className={cn(aiStackTraceContainerVariants({ variant: cfg.variant }), props.className)}
    >
      {cfg.command ? (
        <CommandHeader command={cfg.command} open={open} onToggle={() => setOpen((v) => !v)} />
      ) : null}
      {open ? (
        <div className="overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-xs dark:border-white/10">
          <TraceCardHeader
            errorName={cfg.errorName}
            errorMessage={cfg.errorMessage}
            copied={copied}
            onAskFix={() => props.onAskFix?.({ name: cfg.errorName, message: cfg.errorMessage })}
            onCopy={handleCopyTrace}
          />
          <div className="space-y-2.5 px-4 py-3.5">
            {appFrames.map((frame) => (
              <FrameRow key={frame.id} frame={frame} />
            ))}
            <FrameworkFramesToggle
              frames={fwFrames}
              count={fwCount}
              label={cfg.frameworkGroupLabel}
            />
          </div>
          {cfg.cause ? <StackCauseFooter cause={cfg.cause} /> : null}
        </div>
      ) : null}
    </div>
  );
}
