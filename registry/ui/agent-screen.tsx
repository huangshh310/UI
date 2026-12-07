// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentScreen：智能体实时操作屏幕视口容器，
 * 集成虚拟浏览器顶栏、人机接管控制、虚拟光标叠加层、连接握手界面与步骤时间轴回放底栏。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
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
import { type ComponentProps, type ReactNode } from "react";

export const AGENT_SCREEN_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const agentScreenShellVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-2xl border border-solid bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_36px_-16px_rgba(15,23,42,0.16)] transition-colors duration-(--ui-duration-fast) dark:bg-card dark:shadow-[0_16px_42px_-16px_rgba(0,0,0,0.75)]",
  {
    variants: {
      takeover: {
        true: "border-amber-500/55 ring-1 ring-amber-500/20 dark:border-amber-400/45 dark:ring-amber-400/20",
        false: "border-border/90 dark:border-white/10",
      },
    },
    defaultVariants: {
      takeover: false,
    },
  },
);

export const agentScreenViewportVariants = cva(
  "relative w-full overflow-hidden bg-[#0c0c0f] text-neutral-100",
);

export const agentScreenTabVariants = cva(
  "cursor-pointer rounded-full border border-solid px-2.5 py-0.5 font-sans text-[11px] font-medium transition-colors",
  {
    variants: {
      active: {
        true: "border-border bg-card text-foreground shadow-2xs dark:border-white/14 dark:bg-white/12 dark:text-white",
        false: "border-transparent bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export const AGENT_STATUS_META: Record<
  AgentScreenStatus,
  { label: string; dotClass: string; pulse: boolean }
> = {
  working: { label: "实况运行", dotClass: "bg-emerald-500", pulse: true },
  loading: { label: "连接中", dotClass: "bg-sky-500", pulse: true },
  paused: { label: "已暂停", dotClass: "bg-zinc-400", pulse: false },
  takeover: { label: "人工接管", dotClass: "bg-amber-500", pulse: true },
};
/** 智能体屏幕运行状态：working 实况工作中、loading 建立连接中、paused 已暂停、takeover 人工接管中 */
export type AgentScreenStatus = "working" | "loading" | "paused" | "takeover";

/** 沙盒环境模式：browser 浏览器、terminal 终端、desktop 桌面 */
export type AgentScreenMode = "browser" | "terminal" | "desktop";

export interface AgentScreenCursor {
  /** 光标在视口内的横向百分比位置（0–100） */
  x: number;
  /** 光标在视口内的纵向百分比位置（0–100） */
  y: number;
  /** 可选光标旁实时动作标签（如「点击筛选」） */
  label?: string;
  /** 是否处于点击脉冲态 */
  clicking?: boolean;
}

export interface AgentScreenStep {
  /** 步骤唯一标识 */
  id: string;
  /** 步骤简短动作说明 */
  label: string;
  /** 可选该步骤对应的地址栏 URL 或命令路径 */
  url?: string;
  /** 可选耗时或时间戳标记 */
  timestamp?: string;
}

export interface AgentScreenProps extends Omit<ComponentProps<"section">, "title"> {
  /** 当前屏幕状态，默认 "loading" */
  status?: AgentScreenStatus;
  /** 顶栏标题，默认 "智能体屏幕" */
  title?: string;
  /** 沙盒环境模式，默认 "browser" */
  mode?: AgentScreenMode;
  /** 顶栏中央展示的实时地址栏 URL 或工作目录路径 */
  url?: string;
  /** 连接中态的居中提示文案，默认 "正在连接智能体屏幕" */
  loadingLabel?: string;
  /** 视口左下角可选实况步骤说明（如正在浏览的页面或动作） */
  activityLabel?: string;
  /** 可选智能体实时虚拟光标叠加层 */
  cursor?: AgentScreenCursor;
  /** 可选步骤回放时间轴列表（支持逐帧回溯与回到实况） */
  steps?: AgentScreenStep[];
  /** 当前展示的步骤索引（0-based） */
  currentStep?: number;
  /** 视口宽高比，默认 "16 / 10" */
  aspectRatio?: string;
  /** 顶栏右侧可选扩展操作按钮 */
  actions?: ReactNode;
  /** 是否显示「接管控制 / 交还智能体」内置人机接管按钮 */
  allowTakeover?: boolean;
  /** 状态切换回调；传入时在底栏显示「运行中 / 连接中」切换器 */
  onStatusChange?: (status: AgentScreenStatus) => void;
  /** 点击接管或交还控制时的回调 */
  onTakeoverChange?: (takingOver: boolean) => void;
  /** 拖动或点击时间轴切换步骤索引时的回调 */
  onStepChange?: (index: number) => void;
}
const MODE_ICON = {
  browser: Globe,
  terminal: Terminal,
  desktop: Monitor,
} as const;

const STATUS_SWITCH_ITEMS: { id: "working" | "loading"; label: string }[] = [
  { id: "working", label: "运行中" },
  { id: "loading", label: "连接中" },
];

const AgentScreenLoadingView = ({ label, mode }: { label: string; mode: AgentScreenMode }) => (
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

const AgentScreenCursorOverlay = ({ cursor }: { cursor: AgentScreenCursor }) => (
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

const AgentScreenChromeHeader = (p: ChromeHeaderProps) => {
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

const AgentScreenFooterDock = (p: FooterBarProps) => {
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
const TakeoverBanner = () => (
  <div className="flex items-center justify-center gap-1.5 border-b border-solid border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500" />
    <span>你正在手动控制屏幕 · 完成后点击右上角交还智能体</span>
  </div>
);

const ActivityPill = ({ label, isTakeover }: { label: string; isTakeover: boolean }) => (
  <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-solid border-white/14 bg-zinc-950/78 px-2.5 py-1 text-[11px] font-medium text-neutral-100 shadow-sm backdrop-blur-md">
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 rounded-full",
        isTakeover ? "bg-amber-400" : "animate-pulse bg-emerald-400",
      )}
    />
    <span>{label}</span>
  </div>
);

const extractScreenOpts = (props: AgentScreenProps) => {
  const {
    status = "loading",
    title = "智能体屏幕",
    mode = "browser",
    url,
    loadingLabel = "正在连接智能体屏幕",
    activityLabel,
    cursor,
    steps,
    currentStep,
    aspectRatio = "16 / 10",
    actions,
    allowTakeover = false,
    onStatusChange,
    onTakeoverChange,
    onStepChange,
    children,
    className,
    ...rest
  } = props;
  return {
    status,
    title,
    mode,
    url,
    loadingLabel,
    activityLabel,
    cursor,
    steps,
    currentStep,
    aspectRatio,
    actions,
    allowTakeover,
    onStatusChange,
    onTakeoverChange,
    onStepChange,
    children,
    className,
    rest,
  };
};

type ExtractedScreenOpts = ReturnType<typeof extractScreenOpts>;

const AgentScreenViewport = ({
  o,
  isTakeover,
  resolvedActivity,
}: {
  o: ExtractedScreenOpts;
  isTakeover: boolean;
  resolvedActivity?: string;
}) => (
  <div style={{ aspectRatio: o.aspectRatio }} className={agentScreenViewportVariants()}>
    {o.status === "loading" ? (
      <AgentScreenLoadingView label={o.loadingLabel} mode={o.mode} />
    ) : (
      <div className="relative size-full overflow-hidden">
        {o.children}
        {o.cursor && !isTakeover && <AgentScreenCursorOverlay cursor={o.cursor} />}
        {resolvedActivity && <ActivityPill label={resolvedActivity} isTakeover={isTakeover} />}
      </div>
    )}
  </div>
);

export const AgentScreen = (props: AgentScreenProps) => {
  const o = extractScreenOpts(props);
  const isTakeover = o.status === "takeover";
  const stepItem = o.steps && o.currentStep !== undefined ? o.steps[o.currentStep] : undefined;
  const resolvedUrl = stepItem?.url ?? o.url;
  const resolvedActivity = o.activityLabel ?? stepItem?.label;

  const handleTakeoverToggle = () => {
    const next = !isTakeover;
    o.onTakeoverChange?.(next);
    o.onStatusChange?.(next ? "takeover" : "working");
  };

  return (
    <section
      aria-label={o.title}
      data-slot="agent-screen"
      data-status={o.status}
      data-mode={o.mode}
      className={cn(agentScreenShellVariants({ takeover: isTakeover }), o.className)}
      {...o.rest}
    >
      <AgentScreenChromeHeader
        title={o.title}
        mode={o.mode}
        status={o.status}
        url={resolvedUrl}
        allowTakeover={o.allowTakeover}
        actions={o.actions}
        onTakeoverToggle={handleTakeoverToggle}
      />
      {isTakeover && <TakeoverBanner />}
      <AgentScreenViewport o={o} isTakeover={isTakeover} resolvedActivity={resolvedActivity} />
      <AgentScreenFooterDock
        status={o.status}
        steps={o.steps}
        currentStep={o.currentStep}
        onStepChange={o.onStepChange}
        onStatusChange={o.onStatusChange}
      />
    </section>
  );
};
