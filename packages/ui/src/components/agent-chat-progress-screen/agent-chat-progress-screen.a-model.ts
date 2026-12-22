/**
 * AgentChatProgressScreen 纯函数模型、默认文案、进度计算与链接校验工具。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentChatProgressBaseProps,
  AgentChatProgressContextCategory,
  AgentChatProgressContextSource,
  AgentChatProgressData,
  AgentChatProgressLabels,
  AgentChatProgressRunStatus,
  AgentChatProgressStep,
  AgentChatProgressStepStatus,
} from "./agent-chat-progress-screen.types.js";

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

export const PROGRESS_CONTEXT_ORDER: readonly AgentChatProgressContextCategory[] = [
  "file",
  "app",
  "web",
  "skill",
];

export const isSafeProgressHref = (href?: string): boolean => {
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

export const firstProgressItemId = <T extends { id: string }>(items?: readonly T[]): string =>
  items?.[0]?.id ?? "";

export const isAgentChatProgressDataEmpty = (data?: AgentChatProgressData): boolean => {
  if (!data) return true;
  const total =
    progressListLen(data.messages) +
    progressListLen(data.steps) +
    progressListLen(data.artifacts) +
    progressListLen(data.contextSources);
  return total === 0;
};

export const formatProgressNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const formatProgressDuration = (
  step: AgentChatProgressStep,
  formatter?: (num: number) => string,
): string => {
  if (step.durationLabel) return step.durationLabel;
  if (step.durationMs === undefined) return "";
  if (step.durationMs < 1000) return `${formatProgressNumber(step.durationMs, formatter)}ms`;
  const seconds = Math.round(step.durationMs / 100) / 10;
  return `${formatProgressNumber(seconds, formatter)}s`;
};

export const computeProgressMetrics = (steps: readonly AgentChatProgressStep[]) => {
  const total = steps.length;
  const completed = steps.filter((step) => step.status === "completed").length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, percent };
};

export const groupProgressContextSources = (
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

export const resolveRunStatusLabel = (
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

export const resolveStepStatusLabel = (
  status: AgentChatProgressStepStatus,
  labels: AgentChatProgressLabels,
): string => {
  const table: Record<AgentChatProgressStepStatus, string> = {
    pending: labels.stepPending,
    running: labels.stepRunning,
    completed: labels.stepCompleted,
    failed: labels.stepFailed,
  };
  return table[status];
};

export const resolveContextCategoryLabel = (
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

export const useProgressControlledState = <T>(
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

export const stripProgressScreenProps = (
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
