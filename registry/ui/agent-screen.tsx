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
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const DEFAULT_AGENT_SCREEN_LABELS: AgentScreenLabels = {
  title: "智能体屏幕",
  loading: "正在连接智能体屏幕",
  sandboxMode: (mode) => `sandbox · isolated ${mode}`,
  statusWorking: "实况运行",
  statusLoading: "连接中",
  statusPaused: "已暂停",
  statusTakeover: "人工接管",
  takeover: "接管控制",
  handBack: "交还智能体",
  takeoverBanner: "你正在手动控制屏幕 · 完成后点击右上角交还智能体",
  prevStep: "上一步",
  nextStep: "下一步",
  jumpToStep: (stepNumber, label) => `跳转至第 ${stepNumber} 步：${label}`,
  backToLive: "回到实况",
  switchWorking: "运行中",
  switchLoading: "连接中",
};

export const screenStatusLabel = (status: AgentScreenStatus, labels: AgentScreenLabels) =>
  ({
    working: labels.statusWorking,
    loading: labels.statusLoading,
    paused: labels.statusPaused,
    takeover: labels.statusTakeover,
  })[status];

export const AGENT_SCREEN_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentScreenShellVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-2xl border border-solid bg-card shadow-md transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      takeover: {
        true: "border-warning/55 ring-1 ring-warning/20",
        false: "border-border",
      },
    },
    defaultVariants: {
      takeover: false,
    },
  },
);

export const agentScreenViewportVariants = cva(
  "relative w-full overflow-hidden bg-foreground/95 text-background",
);

export const agentScreenTabVariants = cva(
  "cursor-pointer rounded-full border border-solid px-2.5 py-0.5 font-sans text-[11px] font-medium transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      active: {
        true: "border-border bg-card text-foreground shadow-2xs",
        false: "border-transparent bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export const AGENT_STATUS_META: Record<AgentScreenStatus, { dotClass: string; pulse: boolean }> = {
  working: { dotClass: "bg-success", pulse: true },
  loading: { dotClass: "bg-info", pulse: true },
  paused: { dotClass: "bg-muted-foreground", pulse: false },
  takeover: { dotClass: "bg-warning", pulse: true },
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
  /** 可选光标旁实时动作标签 */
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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentScreenLabels {
  title: string;
  loading: string;
  sandboxMode: (mode: AgentScreenMode) => string;
  statusWorking: string;
  statusLoading: string;
  statusPaused: string;
  statusTakeover: string;
  takeover: string;
  handBack: string;
  takeoverBanner: string;
  prevStep: string;
  nextStep: string;
  jumpToStep: (stepNumber: number, label: string) => string;
  backToLive: string;
  switchWorking: string;
  switchLoading: string;
}

export interface AgentScreenProps extends Omit<ComponentProps<"section">, "title"> {
  /** 受控的当前屏幕状态 */
  status?: AgentScreenStatus;
  /** 非受控的初始屏幕状态，默认 "loading" */
  defaultStatus?: AgentScreenStatus;
  /** 顶栏标题，默认取 labels.title */
  title?: ReactNode;
  /** 沙盒环境模式，默认 "browser" */
  mode?: AgentScreenMode;
  /** 顶栏中央展示的实时地址栏 URL 或工作目录路径 */
  url?: string;
  /** 连接中态的居中提示文案；省略时使用 labels.loading */
  loadingLabel?: string;
  /** 视口左下角可选实况步骤说明 */
  activityLabel?: string;
  /** 可选智能体实时虚拟光标叠加层 */
  cursor?: AgentScreenCursor;
  /** 可选步骤回放时间轴列表 */
  steps?: readonly AgentScreenStep[];
  /** 受控的当前步骤索引（0-based） */
  currentStep?: number;
  /** 非受控的初始步骤索引（0-based），默认停留在最新步骤 */
  defaultCurrentStep?: number;
  /** 视口宽高比，默认 "16 / 10" */
  aspectRatio?: string;
  /** 顶栏右侧可选扩展操作按钮 */
  actions?: ReactNode;
  /** 是否显示「接管控制 / 交还智能体」人机接管按钮 */
  allowTakeover?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentScreenLabels>;
  /** 状态切换回调；传入时在底栏显示状态切换器 */
  onStatusChange?: (status: AgentScreenStatus) => void;
  /** 点击接管或交还控制时的回调 */
  onTakeoverChange?: (takingOver: boolean) => void;
  /** 切换步骤索引时的回调 */
  onStepChange?: (index: number) => void;
}
const MODE_ICON = {
  browser: Globe,
  terminal: Terminal,
  desktop: Monitor,
} as const;

const AgentScreenLoadingView = ({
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

const AgentScreenCursorOverlay = ({ cursor }: { cursor: AgentScreenCursor }) => (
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

const AgentScreenChromeHeader = (p: ChromeHeaderProps) => {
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
const ScrubberStepButtons = ({
  clamped,
  total,
  labels,
  onStepChange,
}: {
  clamped: number;
  total: number;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => (
  <div className="inline-flex items-center gap-0.5">
    <button
      type="button"
      aria-label={labels.prevStep}
      disabled={clamped <= 0}
      onClick={() => onStepChange(clamped - 1)}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
        AGENT_SCREEN_FOCUS_RING,
      )}
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={labels.nextStep}
      disabled={clamped >= total - 1}
      onClick={() => onStepChange(clamped + 1)}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
        AGENT_SCREEN_FOCUS_RING,
      )}
    >
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const ScrubberBars = ({
  steps,
  clamped,
  labels,
  onStepChange,
}: {
  steps: readonly AgentScreenStep[];
  clamped: number;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => (
  <div className="flex min-w-24 flex-1 items-center gap-1">
    {steps.map((s, idx) => (
      <button
        key={s.id}
        type="button"
        aria-label={labels.jumpToStep(idx + 1, s.label)}
        aria-current={idx === clamped ? "step" : undefined}
        onClick={() => onStepChange(idx)}
        className={cn(
          "h-1.5 flex-1 cursor-pointer rounded-full border-0 p-0 transition-colors duration-(--ui-duration-fast)",
          idx <= clamped ? "bg-foreground" : "bg-foreground/15 hover:bg-foreground/30",
          AGENT_SCREEN_FOCUS_RING,
        )}
      />
    ))}
  </div>
);

const ScrubberTail = ({
  isLive,
  total,
  timestamp,
  labels,
  onStepChange,
}: {
  isLive: boolean;
  total: number;
  timestamp?: string;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => {
  if (!isLive) {
    return (
      <button
        type="button"
        onClick={() => onStepChange(total - 1)}
        className={cn(
          "inline-flex h-5 cursor-pointer items-center gap-1 rounded-full border border-solid border-success/30 bg-success/12 px-2 font-sans text-[10px] font-medium text-success hover:bg-success/20",
          AGENT_SCREEN_FOCUS_RING,
        )}
      >
        <Radio aria-hidden="true" className="size-2.5" />
        <span>{labels.backToLive}</span>
      </button>
    );
  }
  if (!timestamp) return null;
  return (
    <span className="hidden font-mono text-[10.5px] text-muted-foreground sm:inline">
      {timestamp}
    </span>
  );
};

const AgentScreenScrubber = ({
  steps,
  currentStep,
  labels,
  onStepChange,
}: {
  steps: readonly AgentScreenStep[];
  currentStep: number;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => {
  const total = steps.length;
  const clamped = Math.max(0, Math.min(total - 1, currentStep));
  return (
    <div data-slot="agent-screen-scrubber" className="flex flex-1 flex-wrap items-center gap-2">
      <ScrubberStepButtons
        clamped={clamped}
        total={total}
        labels={labels}
        onStepChange={onStepChange}
      />
      <ScrubberBars steps={steps} clamped={clamped} labels={labels} onStepChange={onStepChange} />
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {clamped + 1}/{total}
      </span>
      <ScrubberTail
        isLive={clamped === total - 1}
        total={total}
        timestamp={steps[clamped]?.timestamp}
        labels={labels}
        onStepChange={onStepChange}
      />
    </div>
  );
};

interface FooterBarProps {
  status: AgentScreenStatus;
  steps?: readonly AgentScreenStep[];
  currentStep?: number;
  labels: AgentScreenLabels;
  onStepSelect: (index: number) => void;
  showStatusSwitch: boolean;
  onStatusSelect: (status: AgentScreenStatus) => void;
}

const AgentScreenFooterDock = (p: FooterBarProps) => {
  const hasScrubber = Boolean(p.steps && p.steps.length > 1);
  if (!hasScrubber && !p.showStatusSwitch) return null;
  const switchItems: { id: "working" | "loading"; label: string }[] = [
    { id: "working", label: p.labels.switchWorking },
    { id: "loading", label: p.labels.switchLoading },
  ];

  return (
    <div
      data-slot="agent-screen-footer"
      className="flex flex-wrap items-center justify-between gap-2.5 border-t border-solid border-border bg-muted/30 px-3 py-2"
    >
      {hasScrubber ? (
        <AgentScreenScrubber
          steps={p.steps!}
          currentStep={p.currentStep ?? p.steps!.length - 1}
          labels={p.labels}
          onStepChange={p.onStepSelect}
        />
      ) : (
        <span className="font-mono text-[11px] text-muted-foreground">
          {screenStatusLabel(p.status, p.labels)}
        </span>
      )}
      {p.showStatusSwitch && (
        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-solid border-border bg-muted p-0.5">
          {switchItems.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={p.status === item.id}
              onClick={() => p.onStatusSelect(item.id)}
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
const TakeoverBanner = ({ label }: { label: string }) => (
  <div
    data-slot="agent-screen-banner"
    className="flex items-center justify-center gap-1.5 border-b border-solid border-warning/25 bg-warning/10 px-3 py-1.5 text-[11px] font-medium text-warning"
  >
    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-warning" />
    <span>{label}</span>
  </div>
);

const ActivityPill = ({ label, isTakeover }: { label: string; isTakeover: boolean }) => (
  <div
    data-slot="agent-screen-activity"
    className="pointer-events-none absolute bottom-3 left-3 z-(--ui-z-base) inline-flex items-center gap-1.5 rounded-full border border-solid border-background/15 bg-foreground/80 px-2.5 py-1 text-[11px] font-medium text-background shadow-sm backdrop-blur-md"
  >
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 rounded-full",
        isTakeover ? "bg-warning" : "motion-safe:animate-pulse bg-success",
      )}
    />
    <span>{label}</span>
  </div>
);

function nativeSectionProps(props: AgentScreenProps) {
  const {
    status: _status,
    defaultStatus: _defaultStatus,
    title: _title,
    mode: _mode,
    url: _url,
    loadingLabel: _loadingLabel,
    activityLabel: _activityLabel,
    cursor: _cursor,
    steps: _steps,
    currentStep: _currentStep,
    defaultCurrentStep: _defaultCurrentStep,
    aspectRatio: _aspectRatio,
    actions: _actions,
    allowTakeover: _allowTakeover,
    labels: _labels,
    onStatusChange: _onStatusChange,
    onTakeoverChange: _onTakeoverChange,
    onStepChange: _onStepChange,
    children: _children,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useScreenStatus(props: AgentScreenProps) {
  const [innerStatus, setInnerStatus] = useState<AgentScreenStatus>(
    props.defaultStatus ?? "loading",
  );
  const status = props.status ?? innerStatus;
  const setStatus = (next: AgentScreenStatus) => {
    if (props.status === undefined) setInnerStatus(next);
    props.onStatusChange?.(next);
  };
  const toggleTakeover = () => {
    const next = status !== "takeover";
    props.onTakeoverChange?.(next);
    setStatus(next ? "takeover" : "working");
  };
  return { status, isTakeover: status === "takeover", setStatus, toggleTakeover };
}

function useScreenStep(props: AgentScreenProps) {
  const initialStep = props.defaultCurrentStep ?? Math.max(0, (props.steps?.length ?? 1) - 1);
  const [innerStep, setInnerStep] = useState<number>(initialStep);
  const currentStep = props.currentStep ?? innerStep;
  const stepItem = props.steps?.[currentStep];
  const setStep = (index: number) => {
    if (props.currentStep === undefined) setInnerStep(index);
    props.onStepChange?.(index);
  };
  return {
    currentStep,
    resolvedUrl: stepItem?.url ?? props.url,
    resolvedActivity: props.activityLabel ?? stepItem?.label,
    setStep,
  };
}

function useScreenModel(props: AgentScreenProps) {
  return {
    ...useScreenStatus(props),
    ...useScreenStep(props),
    mode: props.mode ?? "browser",
  };
}

const AgentScreenViewport = ({
  props,
  status,
  labels,
  isTakeover,
  resolvedActivity,
}: {
  props: AgentScreenProps;
  status: AgentScreenStatus;
  labels: AgentScreenLabels;
  isTakeover: boolean;
  resolvedActivity?: string;
}) => (
  <div
    data-slot="agent-screen-viewport"
    style={{ aspectRatio: props.aspectRatio ?? "16 / 10" }}
    className={agentScreenViewportVariants()}
  >
    {status === "loading" ? (
      <AgentScreenLoadingView
        label={props.loadingLabel ?? labels.loading}
        mode={props.mode ?? "browser"}
        labels={labels}
      />
    ) : (
      <div className="relative size-full overflow-hidden">
        {props.children}
        {props.cursor && !isTakeover && <AgentScreenCursorOverlay cursor={props.cursor} />}
        {resolvedActivity && <ActivityPill label={resolvedActivity} isTakeover={isTakeover} />}
      </div>
    )}
  </div>
);

export const AgentScreen = (props: AgentScreenProps) => {
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const model = useScreenModel(props);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={model.status === "loading" || undefined}
      data-slot="agent-screen"
      data-status={model.status}
      data-mode={model.mode}
      className={cn(agentScreenShellVariants({ takeover: model.isTakeover }), props.className)}
      {...nativeSectionProps(props)}
    >
      <AgentScreenChromeHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        mode={model.mode}
        status={model.status}
        url={model.resolvedUrl}
        allowTakeover={props.allowTakeover ?? false}
        actions={props.actions}
        labels={labels}
        onTakeoverToggle={model.toggleTakeover}
      />
      {model.isTakeover && <TakeoverBanner label={labels.takeoverBanner} />}
      <AgentScreenViewport
        props={props}
        status={model.status}
        labels={labels}
        isTakeover={model.isTakeover}
        resolvedActivity={model.resolvedActivity}
      />
      <AgentScreenFooterDock
        status={model.status}
        steps={props.steps}
        currentStep={model.currentStep}
        labels={labels}
        onStepSelect={model.setStep}
        showStatusSwitch={Boolean(props.onStatusChange)}
        onStatusSelect={model.setStatus}
      />
    </section>
  );
};
