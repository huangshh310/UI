// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  Brain,
  Check,
  Clock,
  FileText,
  MessageSquareText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const agentMemoryRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentMemoryScopeChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentMemoryScopeBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      scope: {
        workspace: "bg-info/12 text-info",
        personal: "bg-success/12 text-success",
        project: "bg-warning/14 text-warning",
        domain: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { scope: "workspace" },
  },
);

export const agentMemoryKindBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        preference: "bg-secondary text-foreground",
        fact: "bg-muted text-muted-foreground",
        rule: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { kind: "fact" },
  },
);

export const agentMemoryHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentMemoryScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentMemoryPendingSectionClass =
  "box-border flex min-w-0 flex-col border-b border-border/60 bg-card";

export const agentMemoryGroupCardClass = "box-border flex min-w-0 flex-col bg-card";

export const agentMemoryPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentMemorySecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentMemoryDangerBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2 text-[11px] font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentMemoryInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentMemoryDialogBackdropClass =
  "absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/25 p-4";

export const agentMemoryDialogClass =
  "relative m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_rgba(0,0,0,0.08)]";
export type AgentMemoryScope = "workspace" | "personal" | "project" | "domain";
export type AgentMemoryScopeFilter = AgentMemoryScope | "all";
export type AgentMemoryKind = "preference" | "fact" | "rule";

export interface AgentPendingMemoryItem {
  id: string;
  content: string;
  scope: AgentMemoryScope;
  kind?: AgentMemoryKind;
  sourceConversation: string;
  extractedAt: string;
  confidencePercent?: number;
  rationale?: string;
}

export interface AgentActiveMemoryItem {
  id: string;
  content: string;
  scope: AgentMemoryScope;
  kind?: AgentMemoryKind;
  source: string;
  lastUsedAt: string;
  usageCount?: number;
  createdAt?: string;
}

export interface AgentMemoryDraft {
  content: string;
  scope: AgentMemoryScope;
  kind: AgentMemoryKind;
  source?: string;
}

export interface AgentMemoryScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  pendingMemories: readonly AgentPendingMemoryItem[];
  memories: readonly AgentActiveMemoryItem[];
}

export interface AgentMemoryScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  pendingHeading: string;
  pendingSubtitle: string;
  pendingCountBadge: (count: string) => string;
  activeCountBadge: (count: string) => string;
  approveMemory: string;
  dismissMemory: string;
  approveMemoryAriaLabel: (content: string) => string;
  dismissMemoryAriaLabel: (content: string) => string;
  sourceConversationPrefix: string;
  confidenceLabel: (percent: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
  scopeFilterLegend: string;
  scopeAll: string;
  scopeWorkspace: string;
  scopePersonal: string;
  scopeProject: string;
  scopeDomain: string;
  kindPreference: string;
  kindFact: string;
  kindRule: string;
  addMemoryAction: string;
  deleteMemoryAction: string;
  deleteMemoryAriaLabel: (content: string) => string;
  sourceLabel: string;
  lastUsedLabel: string;
  usageCountLabel: (count: string) => string;
  groupCountLabel: (count: string) => string;
  noMatchingMemories: string;
  dialogTitle: string;
  dialogSubtitle: string;
  dialogScopeLabel: string;
  dialogKindLabel: string;
  dialogContentLabel: string;
  dialogContentPlaceholder: string;
  dialogSourceLabel: string;
  dialogSourcePlaceholder: string;
  dialogDefaultSource: string;
  dialogCancel: string;
  dialogSubmit: string;
  manualCreatedJustNow: string;
}

export interface AgentMemoryScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  activeScope?: AgentMemoryScopeFilter;
  defaultActiveScope?: AgentMemoryScopeFilter;
  onSearchChange?: (query: string) => void;
  onScopeChange?: (scope: AgentMemoryScopeFilter) => void;
  onApproveMemory?: (memory: AgentPendingMemoryItem) => void;
  onDismissMemory?: (memory: AgentPendingMemoryItem) => void;
  onAddMemory?: (draft: AgentMemoryDraft) => void;
  onDeleteMemory?: (memory: AgentActiveMemoryItem) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentMemoryScreenLabels>;
}

export type AgentMemoryScreenProps<TSource = AgentMemoryScreenData> = AgentMemoryScreenBaseProps &
  DataSourceProps<AgentMemoryScreenData, TSource>;
const AGENT_MEMORY_SCOPES: readonly AgentMemoryScope[] = [
  "workspace",
  "personal",
  "project",
  "domain",
];

const AGENT_MEMORY_KINDS: readonly AgentMemoryKind[] = ["preference", "fact", "rule"];

const DEFAULT_AGENT_MEMORY_LABELS: AgentMemoryScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体记忆管理",
  defaultSubtitle: "审阅智能体新归纳的记忆建议，按适用范围管理长期生效的上下文知识与偏好。",
  pendingHeading: "待你确认的新记忆",
  pendingSubtitle: "以下偏好与事实由智能体从近期对话中自动提取，确认后将写入对应范围。",
  pendingCountBadge: (count) => `待确认 ${count} 条`,
  activeCountBadge: (count) => `已生效 ${count} 条`,
  approveMemory: "确认保留",
  dismissMemory: "丢弃",
  approveMemoryAriaLabel: (content) => `确认保留记忆：${content}`,
  dismissMemoryAriaLabel: (content) => `丢弃待确认记忆：${content}`,
  sourceConversationPrefix: "来源对话：",
  confidenceLabel: (percent) => `置信度 ${percent}%`,
  searchLabel: "搜索已生效记忆",
  searchPlaceholder: "按记忆内容、来源出处搜索…",
  scopeFilterLegend: "按适用范围筛选记忆",
  scopeAll: "全部范围",
  scopeWorkspace: "工作区规范",
  scopePersonal: "个人风格",
  scopeProject: "项目上下文",
  scopeDomain: "领域知识",
  kindPreference: "偏好",
  kindFact: "事实",
  kindRule: "规范",
  addMemoryAction: "新增记忆",
  deleteMemoryAction: "删除",
  deleteMemoryAriaLabel: (content) => `删除记忆：${content}`,
  sourceLabel: "来源：",
  lastUsedLabel: "最近使用：",
  usageCountLabel: (count) => `调用 ${count} 次`,
  groupCountLabel: (count) => `${count} 条`,
  noMatchingMemories: "当前筛选条件下暂无已生效记忆。",
  dialogTitle: "新增生效记忆",
  dialogSubtitle: "手动补充长期约束、个人偏好或项目背景，智能体将在后续任务中自动遵循。",
  dialogScopeLabel: "适用范围",
  dialogKindLabel: "记忆类型",
  dialogContentLabel: "记忆内容",
  dialogContentPlaceholder: "例如：涉及数据库结构变更时，优先生成可回滚的迁移脚本。",
  dialogSourceLabel: "来源备注（可选）",
  dialogSourcePlaceholder: "例如：研发规范手册 v2.4",
  dialogDefaultSource: "手动录入",
  dialogCancel: "取消",
  dialogSubmit: "保存记忆",
  manualCreatedJustNow: "刚刚",
};

const isAgentMemoryDataEmpty = (data?: AgentMemoryScreenData): boolean => {
  if (!data) return true;
  return data.pendingMemories.length === 0 && data.memories.length === 0;
};

const formatAgentMemoryCount = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const getAgentMemoryScopeLabel = (
  scope: AgentMemoryScope,
  labels: AgentMemoryScreenLabels,
): string => {
  const map: Record<AgentMemoryScope, string> = {
    workspace: labels.scopeWorkspace,
    personal: labels.scopePersonal,
    project: labels.scopeProject,
    domain: labels.scopeDomain,
  };
  return map[scope];
};

const getAgentMemoryKindLabel = (
  kind: AgentMemoryKind,
  labels: AgentMemoryScreenLabels,
): string => {
  const map: Record<AgentMemoryKind, string> = {
    preference: labels.kindPreference,
    fact: labels.kindFact,
    rule: labels.kindRule,
  };
  return map[kind];
};

interface AgentMemoryScopeGroup {
  scope: AgentMemoryScope;
  items: readonly AgentActiveMemoryItem[];
}

const filterAndGroupAgentMemories = (
  memories: readonly AgentActiveMemoryItem[],
  activeScope: AgentMemoryScopeFilter,
  query: string,
): readonly AgentMemoryScopeGroup[] => {
  const normalized = query.trim().toLowerCase();
  const matched = memories.filter((item) => {
    if (activeScope !== "all" && item.scope !== activeScope) return false;
    if (!normalized) return true;
    const haystack = `${item.content} ${item.source} ${item.lastUsedAt}`.toLowerCase();
    return haystack.includes(normalized);
  });

  const scopes = activeScope === "all" ? AGENT_MEMORY_SCOPES : [activeScope];
  return scopes
    .map((scope) => ({
      scope,
      items: matched.filter((item) => item.scope === scope),
    }))
    .filter((group) => group.items.length > 0);
};

const promotePendingMemory = (
  pending: AgentPendingMemoryItem,
  labels: AgentMemoryScreenLabels,
): AgentActiveMemoryItem => ({
  id: `approved-${pending.id}`,
  content: pending.content,
  scope: pending.scope,
  kind: pending.kind,
  source: `${labels.sourceConversationPrefix}${pending.sourceConversation}`,
  lastUsedAt: labels.manualCreatedJustNow,
  usageCount: 1,
});

const useAgentMemoryControlledState = <T,>(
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

const stripAgentMemoryProps = (
  props: AgentMemoryScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    activeScope: _as,
    defaultActiveScope: _das,
    onSearchChange: _osc,
    onScopeChange: _oscc,
    onApproveMemory: _oam,
    onDismissMemory: _odm,
    onAddMemory: _oadd,
    onDeleteMemory: _odel,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AgentMemoryTitleBlock = ({
  title,
  subtitle,
  workspaceName,
  labels,
}: {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  labels: AgentMemoryScreenLabels;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Brain className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
    </div>
    {workspaceName && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {workspaceName}
      </span>
    )}
    <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
      {subtitle ?? labels.defaultSubtitle}
    </p>
  </div>
);

const AgentMemoryHeaderActions = ({
  pendingCount,
  activeCount,
  labels,
  formatValue,
  onOpenAddDialog,
}: {
  pendingCount: number;
  activeCount: number;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onOpenAddDialog: () => void;
}) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    {pendingCount > 0 && (
      <span className="inline-flex h-6 items-center rounded-[5px] bg-warning/14 px-2 font-mono text-[10.5px] font-medium text-warning tabular-nums">
        {labels.pendingCountBadge(formatAgentMemoryCount(pendingCount, formatValue))}
      </span>
    )}
    <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
      {labels.activeCountBadge(formatAgentMemoryCount(activeCount, formatValue))}
    </span>
    <button type="button" onClick={onOpenAddDialog} className={agentMemoryPrimaryBtnClass}>
      <Plus className="size-3.5" aria-hidden="true" />
      <span>{labels.addMemoryAction}</span>
    </button>
  </div>
);

const AgentMemorySearchBox = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentMemoryScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const searchId = useId();
  return (
    <div className="relative w-full @[640px]:w-56 @[640px]:shrink-0">
      <label htmlFor={searchId} className="sr-only">
        {labels.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        className={`${agentMemoryInputClass} pl-7`}
      />
    </div>
  );
};

const AgentMemoryScopeFilters = ({
  activeScope,
  scopeCounts,
  totalCount,
  labels,
  formatValue,
  onScopeChange,
}: {
  activeScope: AgentMemoryScopeFilter;
  scopeCounts: Readonly<Record<string, number>>;
  totalCount: number;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onScopeChange: (scope: AgentMemoryScopeFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.scopeFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={activeScope === "all"}
      onClick={() => onScopeChange("all")}
      className={agentMemoryScopeChipVariants({ active: activeScope === "all" })}
    >
      <span>{labels.scopeAll}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentMemoryCount(totalCount, formatValue)}
      </span>
    </button>
    {AGENT_MEMORY_SCOPES.map((scope) => {
      const count = Object.hasOwn(scopeCounts, scope) ? (scopeCounts[scope] ?? 0) : 0;
      const active = activeScope === scope;
      return (
        <button
          key={scope}
          type="button"
          aria-pressed={active}
          onClick={() => onScopeChange(scope)}
          className={agentMemoryScopeChipVariants({ active })}
        >
          <span>{getAgentMemoryScopeLabel(scope, labels)}</span>
          <span className="font-mono text-[10.5px] tabular-nums">
            {formatAgentMemoryCount(count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

interface AgentMemoryHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  pendingCount: number;
  activeCount: number;
  scopeCounts: Readonly<Record<string, number>>;
  searchQuery: string;
  activeScope: AgentMemoryScopeFilter;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onSearchChange: (query: string) => void;
  onScopeChange: (scope: AgentMemoryScopeFilter) => void;
  onOpenAddDialog: () => void;
}

const AgentMemoryHeader = (props: AgentMemoryHeaderProps) => (
  <header data-slot="agent-memory-header" className={agentMemoryHeaderClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentMemoryTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <AgentMemoryHeaderActions
        pendingCount={props.pendingCount}
        activeCount={props.activeCount}
        labels={props.labels}
        formatValue={props.formatValue}
        onOpenAddDialog={props.onOpenAddDialog}
      />
    </div>
    <div className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentMemorySearchBox
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
      <span aria-hidden="true" className="hidden h-4 w-px bg-border/60 @[640px]:block" />
      <AgentMemoryScopeFilters
        activeScope={props.activeScope}
        scopeCounts={props.scopeCounts}
        totalCount={props.activeCount}
        labels={props.labels}
        formatValue={props.formatValue}
        onScopeChange={props.onScopeChange}
      />
    </div>
  </header>
);
const AgentPendingMemoryMeta = ({
  item,
  labels,
  formatValue,
}: {
  item: AgentPendingMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-w-0 flex-1 flex-col gap-1">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentMemoryScopeBadgeVariants({ scope: item.scope })}>
        {getAgentMemoryScopeLabel(item.scope, labels)}
      </span>
      {item.kind && (
        <span className={agentMemoryKindBadgeVariants({ kind: item.kind })}>
          {getAgentMemoryKindLabel(item.kind, labels)}
        </span>
      )}
      {item.confidencePercent !== undefined && (
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
          {labels.confidenceLabel(formatAgentMemoryCount(item.confidencePercent, formatValue))}
        </span>
      )}
    </div>
    <p className="m-0 text-[13px] font-medium leading-snug text-foreground">{item.content}</p>
    {item.rationale && (
      <p className="m-0 text-[11.5px] leading-relaxed text-muted-foreground">{item.rationale}</p>
    )}
    <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-card px-1.5 py-0.5 text-[10.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        <MessageSquareText className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>
          {labels.sourceConversationPrefix}
          {item.sourceConversation}
        </span>
      </span>
      <span className="font-mono text-[10.5px] tabular-nums">{item.extractedAt}</span>
    </div>
  </div>
);

const AgentPendingMemoryCard = ({
  item,
  labels,
  formatValue,
  onApprove,
  onDismiss,
}: {
  item: AgentPendingMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onApprove: (memory: AgentPendingMemoryItem) => void;
  onDismiss: (memory: AgentPendingMemoryItem) => void;
}) => (
  <article
    data-slot="agent-memory-pending-item"
    data-memory-id={item.id}
    className="box-border flex flex-col justify-between gap-2.5 border-b border-border/50 bg-card px-4 py-3 transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/25 motion-reduce:transition-none @[700px]:flex-row @[700px]:items-center"
  >
    <AgentPendingMemoryMeta item={item} labels={labels} formatValue={formatValue} />
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        aria-label={labels.dismissMemoryAriaLabel(item.content)}
        onClick={() => onDismiss(item)}
        className={agentMemorySecondaryBtnClass}
      >
        <X className="size-3" aria-hidden="true" />
        <span>{labels.dismissMemory}</span>
      </button>
      <button
        type="button"
        aria-label={labels.approveMemoryAriaLabel(item.content)}
        onClick={() => onApprove(item)}
        className={agentMemoryPrimaryBtnClass}
      >
        <Check className="size-3" aria-hidden="true" />
        <span>{labels.approveMemory}</span>
      </button>
    </div>
  </article>
);

interface AgentMemoryPendingSectionProps {
  pendingMemories: readonly AgentPendingMemoryItem[];
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onApproveMemory: (memory: AgentPendingMemoryItem) => void;
  onDismissMemory: (memory: AgentPendingMemoryItem) => void;
}

const AgentMemoryPendingSection = (props: AgentMemoryPendingSectionProps) => {
  if (props.pendingMemories.length === 0) return null;

  return (
    <section data-slot="agent-memory-pending-section" className={agentMemoryPendingSectionClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 bg-secondary/25 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
          <h2 className="m-0 text-[11.5px] font-semibold text-foreground">
            {props.labels.pendingHeading}
          </h2>
          <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[760px]:inline">
            {props.labels.pendingSubtitle}
          </p>
        </div>
        <span className="rounded-[5px] bg-warning/14 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-warning tabular-nums">
          {props.labels.pendingCountBadge(
            formatAgentMemoryCount(props.pendingMemories.length, props.formatValue),
          )}
        </span>
      </div>
      <div className="flex flex-col bg-card">
        {props.pendingMemories.map((item) => (
          <AgentPendingMemoryCard
            key={item.id}
            item={item}
            labels={props.labels}
            formatValue={props.formatValue}
            onApprove={props.onApproveMemory}
            onDismiss={props.onDismissMemory}
          />
        ))}
      </div>
    </section>
  );
};
const AgentActiveMemoryMeta = ({
  item,
  labels,
  formatValue,
}: {
  item: AgentActiveMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-card px-1.5 py-0.5 text-[10.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
      <FileText className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>
        {labels.sourceLabel}
        {item.source}
      </span>
    </span>
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>
        {labels.lastUsedLabel}
        {item.lastUsedAt}
      </span>
    </span>
    {item.usageCount !== undefined && (
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground tabular-nums">
        {labels.usageCountLabel(formatAgentMemoryCount(item.usageCount, formatValue))}
      </span>
    )}
  </div>
);

const AgentActiveMemoryRow = ({
  item,
  labels,
  formatValue,
  onDelete,
}: {
  item: AgentActiveMemoryItem;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onDelete: (memory: AgentActiveMemoryItem) => void;
}) => (
  <li
    data-slot="agent-memory-item"
    data-memory-id={item.id}
    className="box-border flex flex-col justify-between gap-2.5 border-b border-border/50 bg-card px-4 py-3 transition-colors duration-(--ui-duration-fast) hover:bg-secondary/30 motion-reduce:transition-none @[640px]:flex-row @[640px]:items-start"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {item.kind && (
          <span className={agentMemoryKindBadgeVariants({ kind: item.kind })}>
            {getAgentMemoryKindLabel(item.kind, labels)}
          </span>
        )}
        <p className="m-0 text-[13px] font-medium leading-snug text-foreground">{item.content}</p>
      </div>
      <AgentActiveMemoryMeta item={item} labels={labels} formatValue={formatValue} />
    </div>
    <button
      type="button"
      aria-label={labels.deleteMemoryAriaLabel(item.content)}
      onClick={() => onDelete(item)}
      className={agentMemoryDangerBtnClass}
    >
      <Trash2 className="size-3" aria-hidden="true" />
      <span>{labels.deleteMemoryAction}</span>
    </button>
  </li>
);

interface AgentMemoryGroupsProps {
  groups: readonly AgentMemoryScopeGroup[];
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onDeleteMemory: (memory: AgentActiveMemoryItem) => void;
}

const AgentMemoryGroups = ({
  groups,
  labels,
  formatValue,
  onDeleteMemory,
}: AgentMemoryGroupsProps) => {
  if (groups.length === 0) {
    return (
      <p className="m-0 px-4 py-12 text-center text-xs text-muted-foreground">
        {labels.noMatchingMemories}
      </p>
    );
  }

  return (
    <div data-slot="agent-memory-groups" className="flex flex-col bg-card">
      {groups.map((group) => (
        <section
          key={group.scope}
          data-slot="agent-memory-scope-group"
          data-scope={group.scope}
          className={agentMemoryGroupCardClass}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/50 bg-secondary/25 px-4 py-1.5">
            <h2 className="m-0 text-[11.5px] font-semibold text-foreground">
              {getAgentMemoryScopeLabel(group.scope, labels)}
            </h2>
            <span
              className={`${agentMemoryScopeBadgeVariants({ scope: group.scope })} font-mono tabular-nums`}
            >
              {labels.groupCountLabel(formatAgentMemoryCount(group.items.length, formatValue))}
            </span>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {group.items.map((item) => (
              <AgentActiveMemoryRow
                key={item.id}
                item={item}
                labels={labels}
                formatValue={formatValue}
                onDelete={onDeleteMemory}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
const AgentMemorySelectField = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (val: string) => void;
}) => {
  const selectId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={selectId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={agentMemoryInputClass}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const AgentMemoryDialogTextFields = ({
  content,
  source,
  labels,
  onContentChange,
  onSourceChange,
}: {
  content: string;
  source: string;
  labels: AgentMemoryScreenLabels;
  onContentChange: (val: string) => void;
  onSourceChange: (val: string) => void;
}) => {
  const contentId = useId();
  const sourceId = useId();
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor={contentId} className="text-xs font-medium text-foreground">
          {labels.dialogContentLabel}
        </label>
        <textarea
          id={contentId}
          rows={3}
          required
          value={content}
          onChange={(event) => onContentChange(event.target.value)}
          placeholder={labels.dialogContentPlaceholder}
          className="box-border w-full resize-y rounded-lg border-0 bg-card p-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={sourceId} className="text-xs font-medium text-foreground">
          {labels.dialogSourceLabel}
        </label>
        <input
          id={sourceId}
          type="text"
          value={source}
          onChange={(event) => onSourceChange(event.target.value)}
          placeholder={labels.dialogSourcePlaceholder}
          className={agentMemoryInputClass}
        />
      </div>
    </>
  );
};

const AgentMemoryScopeKindGrid = ({
  scope,
  kind,
  labels,
  onScopeChange,
  onKindChange,
}: {
  scope: AgentMemoryScope;
  kind: AgentMemoryKind;
  labels: AgentMemoryScreenLabels;
  onScopeChange: (val: AgentMemoryScope) => void;
  onKindChange: (val: AgentMemoryKind) => void;
}) => (
  <div className="grid grid-cols-1 gap-3 @[420px]:grid-cols-2">
    <AgentMemorySelectField
      label={labels.dialogScopeLabel}
      value={scope}
      options={AGENT_MEMORY_SCOPES.map((item) => ({
        value: item,
        label: getAgentMemoryScopeLabel(item, labels),
      }))}
      onChange={(val) => onScopeChange(val as AgentMemoryScope)}
    />
    <AgentMemorySelectField
      label={labels.dialogKindLabel}
      value={kind}
      options={AGENT_MEMORY_KINDS.map((item) => ({
        value: item,
        label: getAgentMemoryKindLabel(item, labels),
      }))}
      onChange={(val) => onKindChange(val as AgentMemoryKind)}
    />
  </div>
);

interface AgentMemoryAddDialogFormProps {
  labels: AgentMemoryScreenLabels;
  onClose: () => void;
  onSubmit: (draft: AgentMemoryDraft) => void;
}

const AgentMemoryAddDialogForm = ({ labels, onClose, onSubmit }: AgentMemoryAddDialogFormProps) => {
  const [scope, setScope] = useState<AgentMemoryScope>("workspace");
  const [kind, setKind] = useState<AgentMemoryKind>("rule");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onSubmit({
      content: trimmed,
      scope,
      kind,
      source: source.trim() || labels.dialogDefaultSource,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <AgentMemoryScopeKindGrid
        scope={scope}
        kind={kind}
        labels={labels}
        onScopeChange={setScope}
        onKindChange={setKind}
      />
      <AgentMemoryDialogTextFields
        content={content}
        source={source}
        labels={labels}
        onContentChange={setContent}
        onSourceChange={setSource}
      />
      <div className="flex items-center justify-end gap-1.5 border-t border-border/60 pt-3">
        <button type="button" onClick={onClose} className={agentMemorySecondaryBtnClass}>
          {labels.dialogCancel}
        </button>
        <button
          type="submit"
          disabled={content.trim().length === 0}
          className={agentMemoryPrimaryBtnClass}
        >
          {labels.dialogSubmit}
        </button>
      </div>
    </form>
  );
};

interface AgentMemoryAddDialogProps {
  open: boolean;
  labels: AgentMemoryScreenLabels;
  onClose: () => void;
  onSubmit: (draft: AgentMemoryDraft) => void;
}

const AgentMemoryAddDialog = ({ open, labels, onClose, onSubmit }: AgentMemoryAddDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className={agentMemoryDialogBackdropClass}>
      <dialog open aria-labelledby={titleId} className={agentMemoryDialogClass}>
        <div className="flex flex-col gap-1 border-b border-border/60 pb-3">
          <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
            {labels.dialogTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.dialogSubtitle}</p>
        </div>
        <AgentMemoryAddDialogForm labels={labels} onClose={onClose} onSubmit={onSubmit} />
      </dialog>
    </div>
  );
};
const EMPTY_AGENT_MEMORY_DATA: AgentMemoryScreenData = {
  pendingMemories: [],
  memories: [],
};

const appendUniqueMemoryId = (list: readonly string[], id: string): readonly string[] =>
  list.includes(id) ? list : [...list, id];

const createManualMemoryItem = (
  draft: AgentMemoryDraft,
  labels: AgentMemoryScreenLabels,
  seq: number,
): AgentActiveMemoryItem => ({
  id: `manual-${Date.now()}-${seq}`,
  content: draft.content,
  scope: draft.scope,
  kind: draft.kind,
  source: draft.source || labels.dialogDefaultSource,
  lastUsedAt: labels.manualCreatedJustNow,
  usageCount: 0,
});

const useAgentMemoryMutations = <TSource,>(
  props: AgentMemoryScreenProps<TSource>,
  labels: AgentMemoryScreenLabels,
) => {
  const [handledPendingIds, setHandledPendingIds] = useState<readonly string[]>([]);
  const [deletedIds, setDeletedIds] = useState<readonly string[]>([]);
  const [addedMemories, setAddedMemories] = useState<readonly AgentActiveMemoryItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleApprove = useCallback(
    (memory: AgentPendingMemoryItem) => {
      setHandledPendingIds((prev) => appendUniqueMemoryId(prev, memory.id));
      setAddedMemories((prev) => [promotePendingMemory(memory, labels), ...prev]);
      props.onApproveMemory?.(memory);
    },
    [labels, props],
  );
  const handleDismiss = useCallback(
    (memory: AgentPendingMemoryItem) => {
      setHandledPendingIds((prev) => appendUniqueMemoryId(prev, memory.id));
      props.onDismissMemory?.(memory);
    },
    [props],
  );
  const handleAdd = useCallback(
    (draft: AgentMemoryDraft) => {
      setAddedMemories((prev) => [createManualMemoryItem(draft, labels, prev.length + 1), ...prev]);
      props.onAddMemory?.(draft);
    },
    [labels, props],
  );
  const handleDelete = useCallback(
    (memory: AgentActiveMemoryItem) => {
      setDeletedIds((prev) => appendUniqueMemoryId(prev, memory.id));
      props.onDeleteMemory?.(memory);
    },
    [props],
  );

  return {
    handledPendingIds,
    deletedIds,
    addedMemories,
    dialogOpen,
    setDialogOpen,
    handleApprove,
    handleDismiss,
    handleAdd,
    handleDelete,
  };
};

const countMemoriesByScope = (
  memories: readonly AgentActiveMemoryItem[],
): Record<string, number> => {
  const counts: Record<string, number> = Object.create(null);
  for (const item of memories) {
    counts[item.scope] = (counts[item.scope] ?? 0) + 1;
  }
  return counts;
};

const useAgentMemoryState = <TSource,>(props: AgentMemoryScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentMemoryScreenData, TSource>(props);
  const model = useMemo<AgentMemoryScreenData>(() => adapted ?? EMPTY_AGENT_MEMORY_DATA, [adapted]);
  const labels = useMemo<AgentMemoryScreenLabels>(
    () => ({ ...DEFAULT_AGENT_MEMORY_LABELS, ...props.labels }),
    [props.labels],
  );
  const [searchQuery, setSearchQuery] = useAgentMemoryControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [activeScope, setActiveScope] = useAgentMemoryControlledState<AgentMemoryScopeFilter>(
    props.activeScope,
    props.defaultActiveScope ?? "all",
    props.onScopeChange,
  );
  const mutations = useAgentMemoryMutations(props, labels);

  const visiblePending = useMemo(
    () => model.pendingMemories.filter((item) => !mutations.handledPendingIds.includes(item.id)),
    [model.pendingMemories, mutations.handledPendingIds],
  );
  const activeMemories = useMemo(
    () =>
      [...mutations.addedMemories, ...model.memories].filter(
        (item) => !mutations.deletedIds.includes(item.id),
      ),
    [model.memories, mutations.addedMemories, mutations.deletedIds],
  );
  const scopeCounts = useMemo(() => countMemoriesByScope(activeMemories), [activeMemories]);
  const groups = useMemo(
    () => filterAndGroupAgentMemories(activeMemories, activeScope, searchQuery),
    [activeMemories, activeScope, searchQuery],
  );

  return {
    model,
    labels,
    searchQuery,
    setSearchQuery,
    activeScope,
    setActiveScope,
    visiblePending,
    activeMemories,
    scopeCounts,
    groups,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentMemoryDataEmpty(adapted)),
  };
};

const AgentMemoryBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentMemoryState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentMemoryHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      pendingCount={state.visiblePending.length}
      activeCount={state.activeMemories.length}
      scopeCounts={state.scopeCounts}
      searchQuery={state.searchQuery}
      activeScope={state.activeScope}
      labels={state.labels}
      formatValue={formatValue}
      onSearchChange={state.setSearchQuery}
      onScopeChange={state.setActiveScope}
      onOpenAddDialog={() => state.setDialogOpen(true)}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentMemoryScrollClass}
    >
      <AgentMemoryPendingSection
        pendingMemories={state.visiblePending}
        labels={state.labels}
        formatValue={formatValue}
        onApproveMemory={state.handleApprove}
        onDismissMemory={state.handleDismiss}
      />
      <AgentMemoryGroups
        groups={state.groups}
        labels={state.labels}
        formatValue={formatValue}
        onDeleteMemory={state.handleDelete}
      />
    </div>
    <AgentMemoryAddDialog
      open={state.dialogOpen}
      labels={state.labels}
      onClose={() => state.setDialogOpen(false)}
      onSubmit={state.handleAdd}
    />
  </div>
);

export const AgentMemoryScreen = <TSource = AgentMemoryScreenData,>(
  props: AgentMemoryScreenProps<TSource>,
) => {
  const state = useAgentMemoryState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentMemoryProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-memory-screen"
      className={cn(agentMemoryRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentMemoryBody state={state} formatValue={props.formatValue} />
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
