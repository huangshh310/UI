// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentChatProgressScreen：对话与内嵌执行进度面板并排工作台（分步清单、产物输出预览与分类上下文来源芯片）。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUp,
  Blocks,
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleAlert,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Globe,
  Loader2,
  Mic,
  PanelRight,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Square,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const agentChatProgressRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[740px] min-h-[560px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentChatProgressStepStatusVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentChatProgressRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        idle: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
        paused: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentChatProgressContextChipVariants = cva(
  "box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-1.5 py-0.5 text-left text-[11px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        false: "bg-secondary/60 text-foreground/85 hover:bg-secondary hover:text-foreground",
        true: "bg-signal/12 font-medium text-signal shadow-[0_0_0_0.5px_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const progressComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const progressScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const progressIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const progressTextareaClass =
  "box-border max-h-28 min-h-[42px] w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground";

export const progressPrimaryButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const progressSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-secondary/75 px-2 text-[11.5px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 整体任务执行状态 */
export type AgentChatProgressRunStatus = "idle" | "running" | "paused" | "completed" | "failed";

/** 分步清单单步状态 */
export type AgentChatProgressStepStatus = "pending" | "running" | "completed" | "failed";

/** 上下文来源分类 */
export type AgentChatProgressContextCategory = "file" | "app" | "web" | "skill";

/** 左侧对话区消息项 */
export interface AgentChatProgressMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  stepId?: string;
  stepLabel?: string;
}

/** 右侧进度栏分步执行项 */
export interface AgentChatProgressStep {
  id: string;
  title: string;
  status: AgentChatProgressStepStatus;
  durationMs?: number;
  durationLabel?: string;
  detail?: string;
}

/** 右侧产物输出条目 */
export interface AgentChatProgressArtifact {
  id: string;
  title: string;
  kind: string;
  summary?: string;
  previewText?: string;
  meta?: string;
  href?: string;
  ready?: boolean;
}

/** 上下文来源芯片条目 */
export interface AgentChatProgressContextSource {
  id: string;
  category: AgentChatProgressContextCategory;
  label: string;
  meta?: string;
  href?: string;
  icon?: ReactNode;
}

/** AgentChatProgressScreen 完整数据模型 */
export interface AgentChatProgressData {
  title?: string;
  subtitle?: string;
  runStatus?: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  messages?: readonly AgentChatProgressMessage[];
  steps?: readonly AgentChatProgressStep[];
  artifacts?: readonly AgentChatProgressArtifact[];
  contextSources?: readonly AgentChatProgressContextSource[];
  suggestedPrompts?: readonly string[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentChatProgressLabels extends DataStateLabels {
  chatRegionLabel: string;
  progressPanelLabel: string;
  progressHeading: string;
  stepsHeading: string;
  artifactsHeading: string;
  artifactPreviewHeading: string;
  contextHeading: string;
  openProgressLabel: string;
  closeProgressLabel: string;
  composerPlaceholder: string;
  composerAriaLabel: string;
  sendAction: string;
  stopAction: string;
  userRoleLabel: string;
  assistantRoleLabel: string;
  openArtifactLink: string;
  blockedLinkNotice: string;
  generatingLabel: string;
  readyLabel: string;
  statusIdle: string;
  statusRunning: string;
  statusPaused: string;
  statusCompleted: string;
  statusFailed: string;
  stepPending: string;
  stepRunning: string;
  stepCompleted: string;
  stepFailed: string;
  categoryFile: string;
  categoryApp: string;
  categoryWeb: string;
  categorySkill: string;
  stepsSummary: (done: string, total: string) => string;
}

export interface AgentChatProgressBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时传递给 AppShell 的外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中步骤 ID */
  selectedStepId?: string;
  /** 非受控初始选中步骤 ID */
  defaultSelectedStepId?: string;
  /** 点击分步执行清单或消息内步骤锚点回调 */
  onSelectStep?: (stepId: string) => void;
  /** 受控当前选中产物 ID */
  selectedArtifactId?: string;
  /** 非受控初始选中产物 ID */
  defaultSelectedArtifactId?: string;
  /** 点击产物输出列表项进行预览或选择时触发 */
  onSelectArtifact?: (artifactId: string) => void;
  /** 点击通过协议白名单校验的产物链接回调 */
  onOpenArtifactLink?: (artifactId: string, href: string) => void;
  /** 受控当前选中上下文来源 ID */
  selectedContextId?: string;
  /** 非受控初始选中上下文来源 ID */
  defaultSelectedContextId?: string;
  /** 点击上下文来源芯片回调 */
  onSelectContextSource?: (sourceId: string) => void;
  /** 受控右侧进度栏展开态 */
  progressOpen?: boolean;
  /** 非受控右侧进度栏初始展开态 */
  defaultProgressOpen?: boolean;
  /** 切换右侧进度栏展开态回调 */
  onProgressOpenChange?: (open: boolean) => void;
  /** 发送对话消息回调 */
  onSendMessage?: (content: string) => void;
  /** 停止当前运行任务回调 */
  onStopRun?: () => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentChatProgressLabels>;
}

export type AgentChatProgressScreenProps<TSource = AgentChatProgressData> =
  AgentChatProgressBaseProps & DataSourceProps<AgentChatProgressData, TSource>;
export const DEFAULT_AGENT_CHAT_PROGRESS_LABELS: AgentChatProgressLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatRegionLabel: "任务对话流",
  progressPanelLabel: "任务执行进度面板",
  progressHeading: "执行进度",
  stepsHeading: "分步执行清单",
  artifactsHeading: "产物输出",
  artifactPreviewHeading: "产物预览",
  contextHeading: "上下文来源",
  openProgressLabel: "展开执行进度面板",
  closeProgressLabel: "收起执行进度面板",
  composerPlaceholder: "补充指令、调整目标或追问当前步骤…",
  composerAriaLabel: "任务对话输入框",
  sendAction: "发送",
  stopAction: "停止执行",
  userRoleLabel: "我",
  assistantRoleLabel: "执行助手",
  openArtifactLink: "打开完整产物",
  blockedLinkNotice: "链接协议受限，已阻止跳转",
  generatingLabel: "生成中",
  readyLabel: "已就绪",
  statusIdle: "待启动",
  statusRunning: "执行中",
  statusPaused: "已暂停",
  statusCompleted: "已完成",
  statusFailed: "执行异常",
  stepPending: "待执行",
  stepRunning: "进行中",
  stepCompleted: "已完成",
  stepFailed: "失败",
  categoryFile: "上传文件",
  categoryApp: "已连应用",
  categoryWeb: "联网检索",
  categorySkill: "调用技能",
  stepsSummary: (done, total) => `已完成 ${done} / ${total} 步`,
};

const PROGRESS_CONTEXT_ORDER: readonly AgentChatProgressContextCategory[] = [
  "file",
  "app",
  "web",
  "skill",
];

const isSafeProgressHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const progressListLen = (items?: readonly unknown[]): number => items?.length ?? 0;

const firstProgressItemId = <T extends { id: string }>(items?: readonly T[]): string =>
  items?.[0]?.id ?? "";

const isAgentChatProgressDataEmpty = (data?: AgentChatProgressData): boolean => {
  if (!data) return true;
  const total =
    progressListLen(data.messages) +
    progressListLen(data.steps) +
    progressListLen(data.artifacts) +
    progressListLen(data.contextSources);
  return total === 0;
};

const formatProgressNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatProgressDuration = (
  step: AgentChatProgressStep,
  formatter?: (num: number) => string,
): string => {
  if (step.durationLabel) return step.durationLabel;
  if (step.durationMs === undefined) return "";
  if (step.durationMs < 1000) return `${formatProgressNumber(step.durationMs, formatter)}ms`;
  const seconds = Math.round(step.durationMs / 100) / 10;
  return `${formatProgressNumber(seconds, formatter)}s`;
};

const computeProgressMetrics = (steps: readonly AgentChatProgressStep[]) => {
  const total = steps.length;
  const completed = steps.filter((step) => step.status === "completed").length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, percent };
};

const groupProgressContextSources = (
  sources: readonly AgentChatProgressContextSource[],
): readonly {
  category: AgentChatProgressContextCategory;
  items: readonly AgentChatProgressContextSource[];
}[] => {
  const map = new Map<AgentChatProgressContextCategory, AgentChatProgressContextSource[]>();
  for (const source of sources) {
    const bucket = map.get(source.category) ?? [];
    bucket.push(source);
    map.set(source.category, bucket);
  }
  return PROGRESS_CONTEXT_ORDER.filter((category) => map.has(category)).map((category) => ({
    category,
    items: map.get(category) ?? [],
  }));
};

const resolveRunStatusLabel = (
  status: AgentChatProgressRunStatus,
  labels: AgentChatProgressLabels,
): string => {
  const table: Record<AgentChatProgressRunStatus, string> = {
    idle: labels.statusIdle,
    running: labels.statusRunning,
    paused: labels.statusPaused,
    completed: labels.statusCompleted,
    failed: labels.statusFailed,
  };
  return table[status];
};

const resolveContextCategoryLabel = (
  category: AgentChatProgressContextCategory,
  labels: AgentChatProgressLabels,
): string => {
  const table: Record<AgentChatProgressContextCategory, string> = {
    file: labels.categoryFile,
    app: labels.categoryApp,
    web: labels.categoryWeb,
    skill: labels.categorySkill,
  };
  return table[category];
};

const useProgressControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripProgressScreenProps = (
  props: AgentChatProgressBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    selectedStepId: _ssi,
    defaultSelectedStepId: _dssi,
    onSelectStep: _oss,
    selectedArtifactId: _sai,
    defaultSelectedArtifactId: _dsai,
    onSelectArtifact: _osa,
    onOpenArtifactLink: _ooal,
    selectedContextId: _sci,
    defaultSelectedContextId: _dsci,
    onSelectContextSource: _oscs,
    progressOpen: _po,
    defaultProgressOpen: _dpo,
    onProgressOpenChange: _opoc,
    onSendMessage: _osm,
    onStopRun: _osr,
    ...domProps
  } = props;
  return domProps;
};
const ProgressToolStepBar = ({
  stepId,
  stepLabel,
  timestamp,
  active,
  onSelect,
}: {
  stepId: string;
  stepLabel?: string;
  timestamp?: string;
  active: boolean;
  onSelect: (stepId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={() => onSelect(stepId)}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-3 py-1.5 text-left text-[12px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      active
        ? "bg-secondary/65 text-foreground shadow-[0_0_0_0.5px_var(--ui-signal)]"
        : "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <Terminal className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate font-medium">{stepLabel ?? stepId}</span>
    </span>
    <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
      <CheckCircle2 className="size-3.5 text-signal" aria-hidden="true" />
      {timestamp && <span className="font-mono tabular-nums">{timestamp}</span>}
      <ChevronDown className="size-3 text-muted-foreground/70" aria-hidden="true" />
    </span>
  </button>
);

const ProgressMessageRow = (p: {
  message: AgentChatProgressMessage;
  selectedStepId: string;
  onSelectStep: (stepId: string) => void;
}) => {
  if (p.message.role === "user") {
    return (
      <article data-role="user" className="flex flex-col items-end">
        <div className="box-border max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
          <p className="m-0 whitespace-pre-line">{p.message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article data-role="assistant" className="flex flex-col items-start gap-2.5">
      {p.message.stepId && (
        <ProgressToolStepBar
          stepId={p.message.stepId}
          stepLabel={p.message.stepLabel}
          timestamp={p.message.timestamp}
          active={p.message.stepId === p.selectedStepId}
          onSelect={p.onSelectStep}
        />
      )}
      <p className="m-0 w-full text-[13px] leading-[1.65] whitespace-pre-line text-foreground">
        {p.message.content}
      </p>
    </article>
  );
};

interface ProgressComposerToolbarProps {
  canSubmit: boolean;
  isRunning: boolean;
  labels: AgentChatProgressLabels;
  onStopRun?: () => void;
}

const ProgressComposerToolbar = (p: ProgressComposerToolbarProps) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <span className="inline-flex h-7 items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </span>
      {p.isRunning && p.onStopRun && (
        <button type="button" onClick={p.onStopRun} className={progressSecondaryButtonClass}>
          <Square className="size-3" aria-hidden="true" />
          <span>{p.labels.stopAction}</span>
        </button>
      )}
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="submit"
        disabled={!p.canSubmit}
        aria-label={p.labels.sendAction}
        className={progressPrimaryButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

interface ProgressComposerProps {
  value: string;
  isRunning: boolean;
  labels: AgentChatProgressLabels;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onStopRun?: () => void;
}

const ProgressComposer = (p: ProgressComposerProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      p.onSubmit();
    }
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        p.onSubmit();
      }}
      data-slot="agent-chat-progress-composer"
      className="shrink-0 bg-card px-6 pt-1 pb-4"
    >
      <div className={cn("mx-auto max-w-[580px]", progressComposerCardClass)}>
        <textarea
          rows={2}
          value={p.value}
          onChange={(event) => p.onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={p.labels.composerPlaceholder}
          aria-label={p.labels.composerAriaLabel}
          className={progressTextareaClass}
        />
        <ProgressComposerToolbar
          canSubmit={p.value.trim().length > 0}
          isRunning={p.isRunning}
          labels={p.labels}
          onStopRun={p.onStopRun}
        />
      </div>
    </form>
  );
};

const ProgressSuggestedPrompts = ({
  prompts,
  onPick,
}: {
  prompts: readonly string[];
  onPick: (prompt: string) => void;
}) => {
  if (prompts.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPick(prompt)}
          className="box-border cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-left text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface ProgressChatPaneProps {
  title: string;
  subtitle?: string;
  runStatus: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  messages: readonly AgentChatProgressMessage[];
  suggestedPrompts: readonly string[];
  selectedStepId: string;
  progressOpen: boolean;
  composerValue: string;
  regionAriaLabel: string;
  labels: AgentChatProgressLabels;
  onToggleProgress: () => void;
  onSelectStep: (stepId: string) => void;
  onComposerChange: (next: string) => void;
  onSubmit: () => void;
  onStopRun?: () => void;
}

const ProgressChatPane = (p: ProgressChatPaneProps) => (
  <section
    aria-label={p.regionAriaLabel}
    data-slot="agent-chat-progress-chat"
    className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card"
  >
    <ProgressChatHeader
      title={p.title}
      subtitle={p.subtitle}
      runStatus={p.runStatus}
      elapsedLabel={p.elapsedLabel}
      progressOpen={p.progressOpen}
      labels={p.labels}
      onToggleProgress={p.onToggleProgress}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(progressScrollAreaClass, "px-6 py-3")}
    >
      <div className="mx-auto flex max-w-[580px] flex-col gap-5">
        {p.messages.map((message) => (
          <ProgressMessageRow
            key={message.id}
            message={message}
            selectedStepId={p.selectedStepId}
            onSelectStep={p.onSelectStep}
          />
        ))}
        <ProgressSuggestedPrompts prompts={p.suggestedPrompts} onPick={p.onComposerChange} />
      </div>
    </div>
    <ProgressComposer
      value={p.composerValue}
      isRunning={p.runStatus === "running"}
      labels={p.labels}
      onChange={p.onComposerChange}
      onSubmit={p.onSubmit}
      onStopRun={p.onStopRun}
    />
  </section>
);
const StepStatusIcon = ({ status }: { status: AgentChatProgressStepStatus }) => {
  if (status === "completed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />;
  }
  if (status === "running") {
    return <Loader2 className="size-3.5 shrink-0 animate-spin text-signal" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <CircleAlert className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />;
};

interface ProgressSummaryBarProps {
  steps: readonly AgentChatProgressStep[];
  runStatus: AgentChatProgressRunStatus;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
}

const ProgressSummaryBar = (p: ProgressSummaryBarProps) => {
  const { total, completed, percent } = computeProgressMetrics(p.steps);
  const barTone =
    p.runStatus === "failed" ? "bg-destructive" : percent === 100 ? "bg-success" : "bg-signal";

  return (
    <div data-slot="agent-chat-progress-summary" className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11.5px]">
        <span className="text-muted-foreground">
          {p.labels.stepsSummary(
            formatProgressNumber(completed, p.formatValue),
            formatProgressNumber(total, p.formatValue),
          )}
        </span>
        <span className="font-mono text-[11px] font-medium text-foreground tabular-nums">
          {formatProgressNumber(percent, p.formatValue)}%
        </span>
      </div>
      <progress
        value={percent}
        max={100}
        aria-label={p.labels.progressHeading}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
            barTone,
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

interface ProgressStepItemProps {
  step: AgentChatProgressStep;
  selected: boolean;
  formatValue?: (value: number) => string;
  onSelect: (stepId: string) => void;
}

const ProgressStepItem = (p: ProgressStepItemProps) => {
  const duration = formatProgressDuration(p.step, p.formatValue);
  const isMuted = p.step.status === "pending";
  return (
    <li>
      <button
        type="button"
        aria-pressed={p.selected}
        onClick={() => p.onSelect(p.step.id)}
        className={cn(
          "box-border flex w-full cursor-pointer appearance-none items-start gap-2 rounded-lg border-0 px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
          p.selected ? "bg-secondary/75" : "bg-transparent hover:bg-secondary/45",
        )}
      >
        <span className="mt-0.5">
          <StepStatusIcon status={p.step.status} />
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "truncate text-[12px] leading-snug",
                isMuted ? "text-muted-foreground" : "font-medium text-foreground",
              )}
            >
              {p.step.title}
            </span>
            {duration && (
              <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
                {duration}
              </span>
            )}
          </span>
          {p.step.detail && (p.selected || p.step.status === "running") && (
            <span className="block text-[11px] leading-snug text-muted-foreground">
              {p.step.detail}
            </span>
          )}
        </span>
      </button>
    </li>
  );
};

interface ProgressStepChecklistProps {
  steps: readonly AgentChatProgressStep[];
  selectedStepId: string;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: string) => void;
}

const ProgressStepChecklist = (p: ProgressStepChecklistProps) => {
  if (p.steps.length === 0) return null;
  return (
    <section data-slot="agent-chat-progress-steps" className="space-y-1">
      <ol className="m-0 list-none space-y-0.5 p-0">
        {p.steps.map((step) => (
          <ProgressStepItem
            key={step.id}
            step={step}
            selected={step.id === p.selectedStepId}
            formatValue={p.formatValue}
            onSelect={p.onSelectStep}
          />
        ))}
      </ol>
    </section>
  );
};
const ContextCategoryIcon = ({ category }: { category: AgentChatProgressContextCategory }) => {
  if (category === "file")
    return <FileText className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
  if (category === "app")
    return <Blocks className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
  if (category === "web")
    return <Globe className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
  return <Wrench className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const ArtifactKindIcon = ({ kind }: { kind: string }) => {
  const lower = kind.toLowerCase();
  if (lower.includes("csv") || lower.includes("sheet")) {
    return <FileSpreadsheet className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (lower.includes("md") || lower.includes("markdown") || lower.includes("doc")) {
    return <FileText className="size-3.5 shrink-0 text-signal" aria-hidden="true" />;
  }
  return <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const ProgressArtifactPreview = ({
  artifact,
  labels,
  onOpenLink,
}: {
  artifact: AgentChatProgressArtifact;
  labels: AgentChatProgressLabels;
  onOpenLink?: (artifactId: string, href: string) => void;
}) => {
  const safeHref = isSafeProgressHref(artifact.href) ? artifact.href : undefined;

  return (
    <div
      data-slot="agent-chat-progress-artifact-preview"
      className="space-y-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]"
    >
      <p className="m-0 truncate text-[12.5px] font-semibold text-foreground">{artifact.title}</p>
      {artifact.previewText ? (
        <p className="m-0 line-clamp-3 text-[11px] leading-relaxed whitespace-pre-line text-muted-foreground">
          {artifact.previewText}
        </p>
      ) : (
        artifact.summary && (
          <p className="m-0 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
            {artifact.summary}
          </p>
        )
      )}
      {artifact.href &&
        (safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenLink?.(artifact.id, safeHref)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-signal underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{labels.openArtifactLink}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] text-warning">
            <ShieldAlert className="size-3" aria-hidden="true" />
            <span>{labels.blockedLinkNotice}</span>
          </span>
        ))}
    </div>
  );
};

interface ProgressArtifactListProps {
  artifacts: readonly AgentChatProgressArtifact[];
  selectedArtifactId: string;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelectArtifact: (artifactId: string) => void;
  onOpenArtifactLink?: (artifactId: string, href: string) => void;
}

const ProgressArtifactRow = (p: {
  artifact: AgentChatProgressArtifact;
  selected: boolean;
  onSelect: (artifactId: string) => void;
}) => (
  <li>
    <button
      type="button"
      aria-pressed={p.selected}
      onClick={() => p.onSelect(p.artifact.id)}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        p.selected ? "bg-secondary/80" : "bg-transparent hover:bg-secondary/45",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <ArtifactKindIcon kind={p.artifact.kind} />
        <span className="truncate text-[12px] font-medium text-foreground">{p.artifact.title}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground">{p.artifact.kind}</span>
    </button>
  </li>
);

const ProgressArtifactList = (p: ProgressArtifactListProps) => {
  if (p.artifacts.length === 0) return null;
  const activeArtifact =
    p.artifacts.find((item) => item.id === p.selectedArtifactId) ?? p.artifacts[0];

  return (
    <section data-slot="agent-chat-progress-artifacts" className="space-y-2.5">
      <div className="flex items-center gap-1">
        <h3 className="m-0 text-[12px] font-semibold text-foreground">
          {p.labels.artifactsHeading}
        </h3>
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
      </div>
      {activeArtifact && (
        <ProgressArtifactPreview
          artifact={activeArtifact}
          labels={p.labels}
          onOpenLink={p.onOpenArtifactLink}
        />
      )}
      <ul className="m-0 list-none space-y-0.5 p-0">
        {p.artifacts.map((artifact) => (
          <ProgressArtifactRow
            key={artifact.id}
            artifact={artifact}
            selected={activeArtifact?.id === artifact.id}
            onSelect={p.onSelectArtifact}
          />
        ))}
      </ul>
    </section>
  );
};

interface ProgressContextGroupsProps {
  sources: readonly AgentChatProgressContextSource[];
  selectedContextId: string;
  labels: AgentChatProgressLabels;
  onSelectContextSource: (sourceId: string) => void;
}

const ProgressContextGroups = ({
  sources,
  selectedContextId,
  labels,
  onSelectContextSource,
}: ProgressContextGroupsProps) => {
  const groups = groupProgressContextSources(sources);
  if (groups.length === 0) return null;

  return (
    <section data-slot="agent-chat-progress-context" className="space-y-2">
      <div className="flex items-center gap-1">
        <h3 className="m-0 text-[12px] font-semibold text-foreground">{labels.contextHeading}</h3>
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        {groups.map(({ category, items }) => (
          <div key={category} className="flex items-start justify-between gap-2">
            <span className="mt-0.5 flex shrink-0 items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <ContextCategoryIcon category={category} />
              <span>{resolveContextCategoryLabel(category, labels)}</span>
            </span>
            <div className="flex flex-wrap justify-end gap-1">
              {items.map((item) => {
                const selected = item.id === selectedContextId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectContextSource(item.id)}
                    className={agentChatProgressContextChipVariants({ selected })}
                  >
                    <span className="max-w-32 truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
interface ProgressChatHeaderProps {
  title: string;
  subtitle?: string;
  runStatus: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  progressOpen: boolean;
  labels: AgentChatProgressLabels;
  onToggleProgress: () => void;
}

const ProgressChatHeader = (p: ProgressChatHeaderProps) => (
  <header
    data-slot="agent-chat-progress-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 px-5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{p.title}</h2>
      {p.elapsedLabel && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {p.elapsedLabel}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={agentChatProgressRunBadgeVariants({ status: p.runStatus })}>
        {resolveRunStatusLabel(p.runStatus, p.labels)}
      </span>
      <button
        type="button"
        aria-label={p.progressOpen ? p.labels.closeProgressLabel : p.labels.openProgressLabel}
        aria-pressed={p.progressOpen}
        onClick={p.onToggleProgress}
        className={progressIconButtonClass}
      >
        <PanelRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  </header>
);

interface ProgressRightPanelProps {
  model: AgentChatProgressData;
  runStatus: AgentChatProgressRunStatus;
  selectedStepId: string;
  selectedArtifactId: string;
  selectedContextId: string;
  panelAriaLabel: string;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: string) => void;
  onSelectArtifact: (artifactId: string) => void;
  onOpenArtifactLink?: (artifactId: string, href: string) => void;
  onSelectContextSource: (sourceId: string) => void;
  onClose: () => void;
}

const ProgressRightPanelHeader = ({
  labels,
  onClose,
}: {
  labels: AgentChatProgressLabels;
  onClose: () => void;
}) => (
  <div className="flex h-11 shrink-0 items-center justify-between gap-2 px-4">
    <span className="flex items-center gap-1 text-[12px] font-semibold text-foreground">
      <span>{labels.progressHeading}</span>
      <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
    </span>
    <button
      type="button"
      aria-label={labels.closeProgressLabel}
      onClick={onClose}
      className={progressIconButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const ProgressRightPanel = (p: ProgressRightPanelProps) => (
  <aside
    aria-label={p.panelAriaLabel}
    data-slot="agent-chat-progress-panel"
    className="box-border hidden w-[308px] shrink-0 flex-col overflow-hidden border-l border-border/70 bg-card @[820px]:flex"
  >
    <ProgressRightPanelHeader labels={p.labels} onClose={p.onClose} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(progressScrollAreaClass, "space-y-5 px-4 pt-1 pb-4")}
    >
      <div className="space-y-2.5">
        <ProgressSummaryBar
          steps={p.model.steps ?? []}
          runStatus={p.runStatus}
          labels={p.labels}
          formatValue={p.formatValue}
        />
        <ProgressStepChecklist
          steps={p.model.steps ?? []}
          selectedStepId={p.selectedStepId}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectStep={p.onSelectStep}
        />
      </div>
      <ProgressArtifactList
        artifacts={p.model.artifacts ?? []}
        selectedArtifactId={p.selectedArtifactId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectArtifact={p.onSelectArtifact}
        onOpenArtifactLink={p.onOpenArtifactLink}
      />
      <ProgressContextGroups
        sources={p.model.contextSources ?? []}
        selectedContextId={p.selectedContextId}
        labels={p.labels}
        onSelectContextSource={p.onSelectContextSource}
      />
    </div>
  </aside>
);
const useProgressSelection = <TSource,>(
  props: AgentChatProgressScreenProps<TSource>,
  model: AgentChatProgressData,
) => {
  const [selectedStepId, setSelectedStepId] = useProgressControlledState(
    props.selectedStepId,
    props.defaultSelectedStepId ?? firstProgressItemId(model.steps),
    props.onSelectStep,
  );
  const [selectedArtifactId, setSelectedArtifactId] = useProgressControlledState(
    props.selectedArtifactId,
    props.defaultSelectedArtifactId ?? firstProgressItemId(model.artifacts),
    props.onSelectArtifact,
  );
  const [selectedContextId, setSelectedContextId] = useProgressControlledState(
    props.selectedContextId,
    props.defaultSelectedContextId ?? "",
    props.onSelectContextSource,
  );
  const [progressOpen, setProgressOpen] = useProgressControlledState(
    props.progressOpen,
    props.defaultProgressOpen ?? true,
    props.onProgressOpenChange,
  );
  return {
    selectedStepId,
    setSelectedStepId,
    selectedArtifactId,
    setSelectedArtifactId,
    selectedContextId,
    setSelectedContextId,
    progressOpen,
    setProgressOpen,
  };
};

const useProgressBindings = <TSource,>(props: AgentChatProgressScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentChatProgressData, TSource>(props);
  const model = useMemo<AgentChatProgressData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CHAT_PROGRESS_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isAgentChatProgressDataEmpty(adapted));
  const selection = useProgressSelection(props, model);
  const [composerValue, setComposerValue] = useState("");
  const [localMessages, setLocalMessages] = useState<AgentChatProgressMessage[]>([]);
  const messages = useMemo(
    () => [...(model.messages ?? []), ...localMessages],
    [model.messages, localMessages],
  );
  return {
    model,
    labels,
    resolvedStatus,
    messages,
    ...selection,
    composerValue,
    setComposerValue,
    setLocalMessages,
  };
};

type ProgressBindings = ReturnType<typeof useProgressBindings>;

const ProgressLeftChatColumn = <TSource,>({
  props,
  b,
  uid,
  runStatus,
}: {
  props: AgentChatProgressScreenProps<TSource>;
  b: ProgressBindings;
  uid: string;
  runStatus: AgentChatProgressRunStatus;
}) => {
  const handleSubmit = () => {
    const trimmed = b.composerValue.trim();
    if (!trimmed) return;
    b.setLocalMessages((prev) => [
      ...prev,
      { id: `local-msg-${prev.length + 1}`, role: "user", content: trimmed },
    ]);
    props.onSendMessage?.(trimmed);
    b.setComposerValue("");
  };
  return (
    <ProgressChatPane
      title={b.model.title ?? b.labels.assistantRoleLabel}
      subtitle={b.model.subtitle}
      runStatus={runStatus}
      elapsedLabel={b.model.elapsedLabel}
      messages={b.messages}
      suggestedPrompts={b.model.suggestedPrompts ?? []}
      selectedStepId={b.selectedStepId}
      progressOpen={b.progressOpen}
      composerValue={b.composerValue}
      regionAriaLabel={`${b.labels.chatRegionLabel} (${uid})`}
      labels={b.labels}
      onToggleProgress={() => b.setProgressOpen(!b.progressOpen)}
      onSelectStep={b.setSelectedStepId}
      onComposerChange={b.setComposerValue}
      onSubmit={handleSubmit}
      onStopRun={props.onStopRun}
    />
  );
};

const ProgressSplitContent = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentChatProgressScreenProps<TSource>;
  b: ProgressBindings;
  uid: string;
}) => {
  const runStatus: AgentChatProgressRunStatus = b.model.runStatus ?? "running";
  return (
    <>
      <ProgressLeftChatColumn props={props} b={b} uid={uid} runStatus={runStatus} />
      {b.progressOpen && (
        <ProgressRightPanel
          model={b.model}
          runStatus={runStatus}
          selectedStepId={b.selectedStepId}
          selectedArtifactId={b.selectedArtifactId}
          selectedContextId={b.selectedContextId}
          panelAriaLabel={`${b.labels.progressPanelLabel} (${uid})`}
          labels={b.labels}
          formatValue={props.formatValue}
          onSelectStep={b.setSelectedStepId}
          onSelectArtifact={b.setSelectedArtifactId}
          onOpenArtifactLink={props.onOpenArtifactLink}
          onSelectContextSource={b.setSelectedContextId}
          onClose={() => b.setProgressOpen(false)}
        />
      )}
    </>
  );
};

export const AgentChatProgressScreen = <TSource = AgentChatProgressData,>(
  props: AgentChatProgressScreenProps<TSource>,
) => {
  const uid = useId();
  const b = useProgressBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripProgressScreenProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-chat-progress-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentChatProgressRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={b.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={b.labels}
        className="flex h-full min-h-0 w-full min-w-0"
      >
        <ProgressSplitContent props={props} b={b} uid={uid} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
