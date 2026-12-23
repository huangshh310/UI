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
import { Blocks, Check, Gauge, ShieldAlert, ShieldCheck, Zap } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const agentPermissionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentPermissionsAutonomyCardVariants = cva(
  "box-border flex cursor-pointer flex-col gap-1.5 rounded-xl border-0 p-3 transition-all duration-(--ui-duration-fast) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card shadow-[0_0_0_1.5px_var(--ui-signal)]",
        false: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentPermissionsAppCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-lg border-0 p-2.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      focused: {
        true: "bg-secondary/45 shadow-[0_0_0_1.5px_var(--ui-signal)]",
        false: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35",
      },
    },
    defaultVariants: { focused: false },
  },
);

export const agentPermissionsAppStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        restricted: "bg-warning/15 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "connected" },
  },
);

export const agentPermissionsRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-secondary text-muted-foreground",
        medium: "bg-warning/15 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentPermissionsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4 w-7 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentPermissionsSwitchThumbVariants = cva(
  "pointer-events-none block size-3 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentPermissionsPolicyBtnVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      policy: {
        auto: "",
        ask: "",
        deny: "",
      },
      active: {
        true: "",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
      },
    },
    compoundVariants: [
      {
        policy: "auto",
        active: true,
        className: "bg-success/12 text-success",
      },
      {
        policy: "ask",
        active: true,
        className: "bg-warning/15 text-warning",
      },
      {
        policy: "deny",
        active: true,
        className: "bg-destructive/12 text-destructive",
      },
    ],
    defaultVariants: { policy: "ask", active: false },
  },
);

export const agentPermissionsHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentPermissionsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentPermissionsCardClass =
  "box-border flex min-w-0 flex-col gap-3 bg-card px-4 py-3.5";

export const agentPermissionsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type AgentAutonomyLevel = "careful" | "balanced" | "hands_off";
export type AgentActionPolicy = "auto" | "ask" | "deny";
export type AgentAppConnectionStatus = "connected" | "restricted" | "paused";
export type AgentActionRiskLevel = "low" | "medium" | "high";

export interface AgentAutonomyOption {
  level: AgentAutonomyLevel;
  title: string;
  badge: string;
  description: string;
  behaviorSummary?: string;
}

export interface AgentPermissionRedLine {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  category?: string;
  locked?: boolean;
}

export interface AgentAppActionPermission {
  id: string;
  name: string;
  description: string;
  riskLevel?: AgentActionRiskLevel;
  policy: AgentActionPolicy;
}

export interface AgentConnectedApp {
  id: string;
  name: string;
  category: string;
  monogram?: string;
  accountLabel?: string;
  status: AgentAppConnectionStatus;
  lastUsedAt?: string;
  actions: readonly AgentAppActionPermission[];
}

export interface AgentPermissionsScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  autonomyLevel?: AgentAutonomyLevel;
  autonomyOptions?: readonly AgentAutonomyOption[];
  redLines: readonly AgentPermissionRedLine[];
  apps: readonly AgentConnectedApp[];
}

export interface AgentPermissionsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  autonomyLegend: string;
  carefulTitle: string;
  carefulBadge: string;
  carefulDescription: string;
  balancedTitle: string;
  balancedBadge: string;
  balancedDescription: string;
  handsOffTitle: string;
  handsOffBadge: string;
  handsOffDescription: string;
  connectedAppsHeading: string;
  connectedAppsCount: (count: string) => string;
  showAllAppsAction: string;
  appStatusConnected: string;
  appStatusRestricted: string;
  appStatusPaused: string;
  appActionSummary: (autoCount: string, askCount: string, denyCount: string) => string;
  redLinesHeading: string;
  redLinesBadge: string;
  redLinesSubtitle: string;
  redLinesActiveSummary: (active: string, total: string) => string;
  toggleRedLineAriaLabel: (title: string) => string;
  matrixHeading: string;
  matrixSubtitle: string;
  matrixFilteredBadge: (appName: string) => string;
  policyAuto: string;
  policyAsk: string;
  policyDeny: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  actionPolicyLegend: (appName: string, actionName: string) => string;
  colAction: string;
  colRisk: string;
  colPolicy: string;
  emptyAppsHint: string;
}

export interface AgentPermissionsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  autonomy?: AgentAutonomyLevel;
  defaultAutonomy?: AgentAutonomyLevel;
  focusedAppId?: string | null;
  defaultFocusedAppId?: string | null;
  redLineStates?: Readonly<Record<string, boolean>>;
  appActionPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  onChangeAutonomy?: (level: AgentAutonomyLevel) => void;
  onToggleRedLine?: (redLine: AgentPermissionRedLine, enabled: boolean) => void;
  onChangeAppAction?: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    policy: AgentActionPolicy,
  ) => void;
  onFocusApp?: (app: AgentConnectedApp | null) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentPermissionsScreenLabels>;
}

export type AgentPermissionsScreenProps<TSource = AgentPermissionsScreenData> =
  AgentPermissionsScreenBaseProps & DataSourceProps<AgentPermissionsScreenData, TSource>;
const AGENT_PERMISSIONS_POLICIES: readonly AgentActionPolicy[] = ["auto", "ask", "deny"];

const DEFAULT_AGENT_PERMISSIONS_LABELS: AgentPermissionsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体自主权限配置",
  defaultSubtitle: "通过自然语言自主级别、安全红线开关与应用级动作矩阵精细控制智能体执行边界。",
  autonomyLegend: "选择智能体默认自主级别",
  carefulTitle: "谨慎确认",
  carefulBadge: "Careful",
  carefulDescription: "除只读查询外，每次写入、消息发送或配置变更均先征求人工确认。",
  balancedTitle: "均衡托管",
  balancedBadge: "Balanced",
  balancedDescription: "常规低风险读写可自动执行，涉及外部发送、删除或生产变更时执行前询问。",
  handsOffTitle: "高度自主",
  handsOffBadge: "Hands-off",
  handsOffDescription: "在安全红线与已禁止动作之外，允许智能体连续自主编排并提交结果。",
  connectedAppsHeading: "已授权接入应用",
  connectedAppsCount: (count) => `${count} 个应用`,
  showAllAppsAction: "查看全部应用",
  appStatusConnected: "已授权",
  appStatusRestricted: "受限运行",
  appStatusPaused: "已暂停",
  appActionSummary: (autoCount, askCount, denyCount) =>
    `自动 ${autoCount} · 询问 ${askCount} · 禁止 ${denyCount}`,
  redLinesHeading: "安全红线",
  redLinesBadge: "始终强制询问",
  redLinesSubtitle: "无论选择何种自主级别，开启的红线规则均会强制中断并等待确认。",
  redLinesActiveSummary: (active, total) => `已启用 ${active} / ${total}`,
  toggleRedLineAriaLabel: (title) => `切换安全红线规则「${title}」`,
  matrixHeading: "应用细粒度动作权限矩阵",
  matrixSubtitle: "为每个已接入应用逐项设置允许自动执行、执行前询问或禁止策略。",
  matrixFilteredBadge: (appName) => `仅查看：${appName}`,
  policyAuto: "允许自动执行",
  policyAsk: "执行前询问",
  policyDeny: "禁止",
  riskLow: "低风险",
  riskMedium: "中风险",
  riskHigh: "高风险",
  actionPolicyLegend: (appName, actionName) => `${appName} · ${actionName} 权限策略`,
  colAction: "动作能力",
  colRisk: "风险等级",
  colPolicy: "执行策略",
  emptyAppsHint: "尚未接入任何外部应用。",
};

const isAgentPermissionsDataEmpty = (data?: AgentPermissionsScreenData): boolean => {
  if (!data) return true;
  return data.apps.length === 0 && data.redLines.length === 0;
};

const formatAgentPermissionsCount = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const buildAgentAutonomyOptions = (
  labels: AgentPermissionsScreenLabels,
  custom?: readonly AgentAutonomyOption[],
): readonly AgentAutonomyOption[] => {
  if (custom && custom.length > 0) return custom;
  return [
    {
      level: "careful",
      title: labels.carefulTitle,
      badge: labels.carefulBadge,
      description: labels.carefulDescription,
    },
    {
      level: "balanced",
      title: labels.balancedTitle,
      badge: labels.balancedBadge,
      description: labels.balancedDescription,
    },
    {
      level: "hands_off",
      title: labels.handsOffTitle,
      badge: labels.handsOffBadge,
      description: labels.handsOffDescription,
    },
  ];
};

const getAgentPolicyLabel = (
  policy: AgentActionPolicy,
  labels: AgentPermissionsScreenLabels,
): string => {
  const map: Record<AgentActionPolicy, string> = {
    auto: labels.policyAuto,
    ask: labels.policyAsk,
    deny: labels.policyDeny,
  };
  return map[policy];
};

const getAgentAppStatusLabel = (
  status: AgentAppConnectionStatus,
  labels: AgentPermissionsScreenLabels,
): string => {
  const map: Record<AgentAppConnectionStatus, string> = {
    connected: labels.appStatusConnected,
    restricted: labels.appStatusRestricted,
    paused: labels.appStatusPaused,
  };
  return map[status];
};

const getAgentRiskLabel = (
  risk: AgentActionRiskLevel,
  labels: AgentPermissionsScreenLabels,
): string => {
  const map: Record<AgentActionRiskLevel, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

const resolveRedLineEnabled = (
  rule: AgentPermissionRedLine,
  controlledStates?: Readonly<Record<string, boolean>>,
  localStates?: Readonly<Record<string, boolean>>,
): boolean => {
  if (controlledStates && Object.hasOwn(controlledStates, rule.id)) {
    return Boolean(controlledStates[rule.id]);
  }
  if (localStates && Object.hasOwn(localStates, rule.id)) {
    return Boolean(localStates[rule.id]);
  }
  return rule.enabled;
};

const readNestedActionPolicy = (
  map: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>> | undefined,
  appId: string,
  actionId: string,
): AgentActionPolicy | undefined => {
  if (!map || !Object.hasOwn(map, appId)) return undefined;
  const appMap = map[appId];
  return appMap && Object.hasOwn(appMap, actionId) ? appMap[actionId] : undefined;
};

const resolveActionPolicy = (
  appId: string,
  actionId: string,
  fallback: AgentActionPolicy,
  controlled?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>,
  local?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>,
): AgentActionPolicy =>
  readNestedActionPolicy(controlled, appId, actionId) ??
  readNestedActionPolicy(local, appId, actionId) ??
  fallback;

const countAppPolicies = (
  app: AgentConnectedApp,
  controlled?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>,
  local?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>,
): { auto: number; ask: number; deny: number } => {
  let auto = 0;
  let ask = 0;
  let deny = 0;
  for (const action of app.actions) {
    const policy = resolveActionPolicy(app.id, action.id, action.policy, controlled, local);
    if (policy === "auto") auto += 1;
    else if (policy === "ask") ask += 1;
    else deny += 1;
  }
  return { auto, ask, deny };
};

const useAgentPermissionsControlledState = <T,>(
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

const stripAgentPermissionsProps = (
  props: AgentPermissionsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    autonomy: _au,
    defaultAutonomy: _dau,
    focusedAppId: _fai,
    defaultFocusedAppId: _dfai,
    redLineStates: _rls,
    appActionPolicies: _aap,
    onChangeAutonomy: _oca,
    onToggleRedLine: _otr,
    onChangeAppAction: _ocaa,
    onFocusApp: _ofa,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AutonomyOptionIcon = ({ level }: { level: AgentAutonomyLevel }) => {
  if (level === "careful") return <ShieldCheck className="size-4 text-info" aria-hidden="true" />;
  if (level === "balanced") return <Gauge className="size-4 text-success" aria-hidden="true" />;
  return <Zap className="size-4 text-warning" aria-hidden="true" />;
};

const AgentAutonomyCardHeading = ({
  option,
  selected,
}: {
  option: AgentAutonomyOption;
  selected: boolean;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-1.5">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-secondary">
        <AutonomyOptionIcon level={option.level} />
      </span>
      <span className="text-xs font-semibold text-foreground">{option.title}</span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {option.badge}
      </span>
    </div>
    <span
      aria-hidden="true"
      className={`inline-flex size-4 shrink-0 items-center justify-center rounded-full ${
        selected
          ? "bg-primary text-primary-foreground"
          : "bg-card shadow-[0_0_0_0.5px_var(--ui-border-strong)]"
      }`}
    >
      {selected && <Check className="size-2.5" />}
    </span>
  </div>
);

const AgentAutonomyRadioCard = ({
  groupName,
  option,
  selected,
  onSelect,
}: {
  groupName: string;
  option: AgentAutonomyOption;
  selected: boolean;
  onSelect: (level: AgentAutonomyLevel) => void;
}) => (
  <label
    data-slot="agent-permissions-autonomy-card"
    data-level={option.level}
    data-selected={selected ? "true" : "false"}
    className={agentPermissionsAutonomyCardVariants({ selected })}
  >
    <input
      type="radio"
      name={groupName}
      value={option.level}
      checked={selected}
      onChange={() => onSelect(option.level)}
      className="sr-only"
    />
    <AgentAutonomyCardHeading option={option} selected={selected} />
    <p className="m-0 text-[11px] leading-relaxed text-muted-foreground">{option.description}</p>
    {option.behaviorSummary && (
      <span className="rounded-[5px] bg-secondary/60 px-2 py-0.5 text-[11px] font-medium text-foreground">
        {option.behaviorSummary}
      </span>
    )}
  </label>
);

interface AgentPermissionsAutonomyHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  autonomy: AgentAutonomyLevel;
  options: readonly AgentAutonomyOption[];
  labels: AgentPermissionsScreenLabels;
  onChangeAutonomy: (level: AgentAutonomyLevel) => void;
}

const AgentPermissionsAutonomyHeader = (props: AgentPermissionsAutonomyHeaderProps) => {
  const groupName = useId();

  return (
    <header data-slot="agent-permissions-header" className={agentPermissionsHeaderClass}>
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.workspaceName && (
            <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
              {props.workspaceName}
            </span>
          )}
        </div>
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[720px]:block">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <fieldset className="m-0 border-0 border-b border-border/60 bg-card px-4 py-3">
        <legend className="mb-2 text-xs font-semibold text-foreground">
          {props.labels.autonomyLegend}
        </legend>
        <div className="grid grid-cols-1 gap-2.5 @[720px]:grid-cols-3">
          {props.options.map((option) => (
            <AgentAutonomyRadioCard
              key={option.level}
              groupName={groupName}
              option={option}
              selected={props.autonomy === option.level}
              onSelect={props.onChangeAutonomy}
            />
          ))}
        </div>
      </fieldset>
    </header>
  );
};
const AgentConnectedAppHead = ({
  app,
  labels,
}: {
  app: AgentConnectedApp;
  labels: AgentPermissionsScreenLabels;
}) => (
  <div className="flex w-full items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-[5px] bg-secondary font-mono text-xs font-semibold text-foreground">
        {app.monogram ?? app.name.slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold text-foreground">{app.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{app.category}</div>
      </div>
    </div>
    <span className={agentPermissionsAppStatusVariants({ status: app.status })}>
      {getAgentAppStatusLabel(app.status, labels)}
    </span>
  </div>
);

const AgentConnectedAppCard = ({
  app,
  focused,
  controlledPolicies,
  localPolicies,
  labels,
  formatValue,
  onToggleFocus,
}: {
  app: AgentConnectedApp;
  focused: boolean;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleFocus: (app: AgentConnectedApp) => void;
}) => {
  const counts = countAppPolicies(app, controlledPolicies, localPolicies);
  const summaryText = labels.appActionSummary(
    formatAgentPermissionsCount(counts.auto, formatValue),
    formatAgentPermissionsCount(counts.ask, formatValue),
    formatAgentPermissionsCount(counts.deny, formatValue),
  );

  return (
    <button
      type="button"
      aria-pressed={focused}
      data-slot="agent-permissions-app-card"
      data-app-id={app.id}
      onClick={() => onToggleFocus(app)}
      className={agentPermissionsAppCardVariants({ focused })}
    >
      <AgentConnectedAppHead app={app} labels={labels} />
      <div className="flex w-full flex-wrap items-center justify-between gap-1.5 border-t border-border/50 pt-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span>{summaryText}</span>
        {app.accountLabel && <span className="truncate">{app.accountLabel}</span>}
      </div>
    </button>
  );
};

const AgentRedLineRow = ({
  rule,
  enabled,
  labels,
  onToggle,
}: {
  rule: AgentPermissionRedLine;
  enabled: boolean;
  labels: AgentPermissionsScreenLabels;
  onToggle: (rule: AgentPermissionRedLine, nextEnabled: boolean) => void;
}) => (
  <li
    data-slot="agent-permissions-redline-item"
    data-rule-id={rule.id}
    className="flex items-start justify-between gap-3 border-b border-border/50 bg-card py-2.5 last:border-b-0"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-foreground">{rule.title}</span>
        {rule.category && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {rule.category}
          </span>
        )}
      </div>
      <p className="m-0 text-[11px] leading-relaxed text-muted-foreground">{rule.description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={labels.toggleRedLineAriaLabel(rule.title)}
      disabled={Boolean(rule.locked)}
      onClick={() => onToggle(rule, !enabled)}
      className={agentPermissionsSwitchTrackVariants({ checked: enabled })}
    >
      <span className={agentPermissionsSwitchThumbVariants({ checked: enabled })} />
    </button>
  </li>
);

const AgentConnectedAppsCard = (props: AgentPermissionsMiddleGridProps) => (
  <section
    data-slot="agent-permissions-apps"
    className={`${agentPermissionsCardClass} @[880px]:col-span-7 @[880px]:border-r @[880px]:border-border/60`}
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Blocks className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 text-xs font-semibold text-foreground">
          {props.labels.connectedAppsHeading}
        </h2>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {props.labels.connectedAppsCount(
            formatAgentPermissionsCount(props.apps.length, props.formatValue),
          )}
        </span>
      </div>
      {props.focusedAppId && (
        <button
          type="button"
          onClick={props.onClearFocusApp}
          className={agentPermissionsGhostBtnClass}
        >
          {props.labels.showAllAppsAction}
        </button>
      )}
    </div>
    {props.apps.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/35 p-4 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.labels.emptyAppsHint}
      </p>
    ) : (
      <div className="grid grid-cols-1 gap-2 @[520px]:grid-cols-2">
        {props.apps.map((app) => (
          <AgentConnectedAppCard
            key={app.id}
            app={app}
            focused={props.focusedAppId === app.id}
            controlledPolicies={props.controlledPolicies}
            localPolicies={props.localPolicies}
            labels={props.labels}
            formatValue={props.formatValue}
            onToggleFocus={props.onToggleFocusApp}
          />
        ))}
      </div>
    )}
  </section>
);

const AgentRedLinesCard = (props: AgentPermissionsMiddleGridProps) => {
  const activeCount = props.redLines.filter((rule) =>
    resolveRedLineEnabled(rule, props.controlledRedLines, props.localRedLines),
  ).length;

  return (
    <section
      data-slot="agent-permissions-redlines"
      className={`${agentPermissionsCardClass} border-t border-border/60 @[880px]:col-span-5 @[880px]:border-t-0`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="size-3.5 text-destructive" aria-hidden="true" />
            <h2 className="m-0 text-xs font-semibold text-foreground">
              {props.labels.redLinesHeading}
            </h2>
            <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
              {props.labels.redLinesBadge}
            </span>
          </div>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.redLinesSubtitle}</p>
        </div>
        <span className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {props.labels.redLinesActiveSummary(
            formatAgentPermissionsCount(activeCount, props.formatValue),
            formatAgentPermissionsCount(props.redLines.length, props.formatValue),
          )}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col border-t border-border/50 p-0">
        {props.redLines.map((rule) => (
          <AgentRedLineRow
            key={rule.id}
            rule={rule}
            enabled={resolveRedLineEnabled(rule, props.controlledRedLines, props.localRedLines)}
            labels={props.labels}
            onToggle={props.onToggleRedLine}
          />
        ))}
      </ul>
    </section>
  );
};

interface AgentPermissionsMiddleGridProps {
  apps: readonly AgentConnectedApp[];
  redLines: readonly AgentPermissionRedLine[];
  focusedAppId: string | null;
  controlledRedLines?: Readonly<Record<string, boolean>>;
  localRedLines: Readonly<Record<string, boolean>>;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleFocusApp: (app: AgentConnectedApp) => void;
  onClearFocusApp: () => void;
  onToggleRedLine: (rule: AgentPermissionRedLine, nextEnabled: boolean) => void;
}

const AgentPermissionsMiddleGrid = (props: AgentPermissionsMiddleGridProps) => (
  <div className="grid grid-cols-1 border-b border-border/60 bg-card @[880px]:grid-cols-12">
    <AgentConnectedAppsCard {...props} />
    <AgentRedLinesCard {...props} />
  </div>
);
const AgentActionPolicyControls = ({
  app,
  action,
  policy,
  labels,
  onChangePolicy,
}: {
  app: AgentConnectedApp;
  action: AgentAppActionPermission;
  policy: AgentActionPolicy;
  labels: AgentPermissionsScreenLabels;
  onChangePolicy: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
}) => (
  <fieldset className="m-0 inline-flex flex-wrap items-center justify-end gap-0.5 rounded-md border-0 bg-card p-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <legend className="sr-only">{labels.actionPolicyLegend(app.name, action.name)}</legend>
    {AGENT_PERMISSIONS_POLICIES.map((candidate) => {
      const active = policy === candidate;
      const label = getAgentPolicyLabel(candidate, labels);
      return (
        <button
          key={candidate}
          type="button"
          aria-pressed={active}
          aria-label={`${app.name} ${action.name} ${label}`}
          onClick={() => onChangePolicy(app, action, candidate)}
          className={agentPermissionsPolicyBtnVariants({ policy: candidate, active })}
        >
          {label}
        </button>
      );
    })}
  </fieldset>
);

const AgentActionPolicyRow = ({
  app,
  action,
  policy,
  labels,
  onChangePolicy,
}: {
  app: AgentConnectedApp;
  action: AgentAppActionPermission;
  policy: AgentActionPolicy;
  labels: AgentPermissionsScreenLabels;
  onChangePolicy: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
}) => (
  <tr
    data-slot="agent-permissions-action-row"
    data-app-id={app.id}
    data-action-id={action.id}
    className="border-b border-border/50 bg-card transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/25"
  >
    <td className="px-3.5 py-2">
      <span className="block text-xs font-semibold text-foreground">{action.name}</span>
      <span className="mt-0.5 block text-[11px] text-muted-foreground">{action.description}</span>
    </td>
    <td className="px-3 py-2 whitespace-nowrap">
      {action.riskLevel && (
        <span className={agentPermissionsRiskBadgeVariants({ risk: action.riskLevel })}>
          {getAgentRiskLabel(action.riskLevel, labels)}
        </span>
      )}
    </td>
    <td className="px-3.5 py-2 text-right">
      <AgentActionPolicyControls
        app={app}
        action={action}
        policy={policy}
        labels={labels}
        onChangePolicy={onChangePolicy}
      />
    </td>
  </tr>
);

const AgentAppMatrixHeader = ({
  app,
  labels,
}: {
  app: AgentConnectedApp;
  labels: AgentPermissionsScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 bg-secondary/35 px-3.5 py-2">
    <div className="flex items-center gap-2">
      <h3 className="m-0 text-xs font-semibold text-foreground">{app.name}</h3>
      <span className="text-[11px] text-muted-foreground">{app.category}</span>
      <span className={agentPermissionsAppStatusVariants({ status: app.status })}>
        {getAgentAppStatusLabel(app.status, labels)}
      </span>
    </div>
    {app.lastUsedAt && (
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {app.lastUsedAt}
      </span>
    )}
  </div>
);

const AgentAppMatrixHeadRow = ({ labels }: { labels: AgentPermissionsScreenLabels }) => (
  <thead>
    <tr className="border-b border-border/60 bg-card text-[11px] font-medium text-muted-foreground">
      <th scope="col" className="px-3.5 py-2">
        {labels.colAction}
      </th>
      <th scope="col" className="px-3 py-2">
        {labels.colRisk}
      </th>
      <th scope="col" className="px-3.5 py-2 text-right">
        {labels.colPolicy}
      </th>
    </tr>
  </thead>
);

interface AgentAppMatrixCardProps {
  app: AgentConnectedApp;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  onChangeAppAction: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
}

const AgentAppMatrixCard = (props: AgentAppMatrixCardProps) => (
  <article
    data-slot="agent-permissions-app-matrix"
    data-app-id={props.app.id}
    className="box-border flex min-w-0 flex-col border-t border-border/60 bg-card first:border-t-0"
  >
    <AgentAppMatrixHeader app={props.app} labels={props.labels} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full min-w-[540px] border-collapse text-left">
        <AgentAppMatrixHeadRow labels={props.labels} />
        <tbody>
          {props.app.actions.map((action) => (
            <AgentActionPolicyRow
              key={action.id}
              app={props.app}
              action={action}
              policy={resolveActionPolicy(
                props.app.id,
                action.id,
                action.policy,
                props.controlledPolicies,
                props.localPolicies,
              )}
              labels={props.labels}
              onChangePolicy={props.onChangeAppAction}
            />
          ))}
        </tbody>
      </table>
    </div>
  </article>
);

interface AgentPermissionsMatrixSectionProps {
  apps: readonly AgentConnectedApp[];
  focusedAppName: string | null;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  onChangeAppAction: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
  onClearFocusApp: () => void;
}

const AgentPermissionsMatrixSection = (props: AgentPermissionsMatrixSectionProps) => (
  <section data-slot="agent-permissions-matrix" className={agentPermissionsCardClass}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-xs font-semibold text-foreground">
            {props.labels.matrixHeading}
          </h2>
          {props.focusedAppName && (
            <span className="rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium text-info">
              {props.labels.matrixFilteredBadge(props.focusedAppName)}
            </span>
          )}
        </div>
        <p className="m-0 text-[11px] text-muted-foreground">{props.labels.matrixSubtitle}</p>
      </div>
      {props.focusedAppName && (
        <button
          type="button"
          onClick={props.onClearFocusApp}
          className={agentPermissionsGhostBtnClass}
        >
          {props.labels.showAllAppsAction}
        </button>
      )}
    </div>
    <div className="flex flex-col border-t border-border/60 bg-card">
      {props.apps.map((app) => (
        <AgentAppMatrixCard
          key={app.id}
          app={app}
          controlledPolicies={props.controlledPolicies}
          localPolicies={props.localPolicies}
          labels={props.labels}
          onChangeAppAction={props.onChangeAppAction}
        />
      ))}
    </div>
  </section>
);
const EMPTY_AGENT_PERMISSIONS_DATA: AgentPermissionsScreenData = {
  redLines: [],
  apps: [],
};

const useAgentPermissionsOverrides = <TSource,>(props: AgentPermissionsScreenProps<TSource>) => {
  const [localRedLines, setLocalRedLines] = useState<Record<string, boolean>>(() =>
    Object.create(null),
  );
  const [localPolicies, setLocalPolicies] = useState<
    Record<string, Record<string, AgentActionPolicy>>
  >(() => Object.create(null));

  const handleToggleRedLine = useCallback(
    (rule: AgentPermissionRedLine, nextEnabled: boolean) => {
      if (!props.redLineStates) {
        setLocalRedLines((prev) => ({ ...prev, [rule.id]: nextEnabled }));
      }
      props.onToggleRedLine?.(rule, nextEnabled);
    },
    [props],
  );

  const handleChangeAppAction = useCallback(
    (app: AgentConnectedApp, action: AgentAppActionPermission, nextPolicy: AgentActionPolicy) => {
      if (!props.appActionPolicies) {
        setLocalPolicies((prev) => {
          const prevApp = Object.hasOwn(prev, app.id) ? prev[app.id] : undefined;
          return { ...prev, [app.id]: { ...prevApp, [action.id]: nextPolicy } };
        });
      }
      props.onChangeAppAction?.(app, action, nextPolicy);
    },
    [props],
  );

  return { localRedLines, localPolicies, handleToggleRedLine, handleChangeAppAction };
};

const useAgentPermissionsFocus = <TSource,>(
  props: AgentPermissionsScreenProps<TSource>,
  apps: readonly AgentConnectedApp[],
) => {
  const [focusedAppId, setFocusedAppId] = useAgentPermissionsControlledState<string | null>(
    props.focusedAppId,
    props.defaultFocusedAppId ?? null,
  );
  const handleToggleFocusApp = useCallback(
    (app: AgentConnectedApp) => {
      const nextApp = focusedAppId === app.id ? null : app;
      setFocusedAppId(nextApp ? nextApp.id : null);
      props.onFocusApp?.(nextApp);
    },
    [focusedAppId, props, setFocusedAppId],
  );
  const handleClearFocusApp = useCallback(() => {
    setFocusedAppId(null);
    props.onFocusApp?.(null);
  }, [props, setFocusedAppId]);

  const visibleApps = useMemo(
    () => (focusedAppId ? apps.filter((app) => app.id === focusedAppId) : apps),
    [apps, focusedAppId],
  );
  const focusedAppName = useMemo(
    () => apps.find((app) => app.id === focusedAppId)?.name ?? null,
    [apps, focusedAppId],
  );

  return { focusedAppId, focusedAppName, visibleApps, handleToggleFocusApp, handleClearFocusApp };
};

const useAgentPermissionsState = <TSource,>(props: AgentPermissionsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentPermissionsScreenData, TSource>(props);
  const model = useMemo<AgentPermissionsScreenData>(
    () => adapted ?? EMPTY_AGENT_PERMISSIONS_DATA,
    [adapted],
  );
  const labels = useMemo<AgentPermissionsScreenLabels>(
    () => ({ ...DEFAULT_AGENT_PERMISSIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [autonomy, setAutonomy] = useAgentPermissionsControlledState<AgentAutonomyLevel>(
    props.autonomy,
    props.defaultAutonomy ?? model.autonomyLevel ?? "balanced",
    props.onChangeAutonomy,
  );
  const focus = useAgentPermissionsFocus(props, model.apps);
  const overrides = useAgentPermissionsOverrides(props);
  const autonomyOptions = useMemo(
    () => buildAgentAutonomyOptions(labels, model.autonomyOptions),
    [labels, model.autonomyOptions],
  );

  return {
    model,
    labels,
    autonomy,
    setAutonomy,
    autonomyOptions,
    ...focus,
    ...overrides,
    resolvedStatus: resolveDataStatus(props.status, isAgentPermissionsDataEmpty(adapted)),
  };
};

const AgentPermissionsScrollBody = <TSource,>({
  state,
  controlledRedLines,
  controlledPolicies,
  formatValue,
}: {
  state: ReturnType<typeof useAgentPermissionsState<TSource>>;
  controlledRedLines?: Readonly<Record<string, boolean>>;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentPermissionsScrollClass}
  >
    <AgentPermissionsMiddleGrid
      apps={state.model.apps}
      redLines={state.model.redLines}
      focusedAppId={state.focusedAppId}
      controlledRedLines={controlledRedLines}
      localRedLines={state.localRedLines}
      controlledPolicies={controlledPolicies}
      localPolicies={state.localPolicies}
      labels={state.labels}
      formatValue={formatValue}
      onToggleFocusApp={state.handleToggleFocusApp}
      onClearFocusApp={state.handleClearFocusApp}
      onToggleRedLine={state.handleToggleRedLine}
    />
    {state.visibleApps.length > 0 && (
      <AgentPermissionsMatrixSection
        apps={state.visibleApps}
        focusedAppName={state.focusedAppName}
        controlledPolicies={controlledPolicies}
        localPolicies={state.localPolicies}
        labels={state.labels}
        onChangeAppAction={state.handleChangeAppAction}
        onClearFocusApp={state.handleClearFocusApp}
      />
    )}
  </div>
);

const AgentPermissionsBody = <TSource,>({
  state,
  controlledRedLines,
  controlledPolicies,
  formatValue,
}: {
  state: ReturnType<typeof useAgentPermissionsState<TSource>>;
  controlledRedLines?: Readonly<Record<string, boolean>>;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentPermissionsAutonomyHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      autonomy={state.autonomy}
      options={state.autonomyOptions}
      labels={state.labels}
      onChangeAutonomy={state.setAutonomy}
    />
    <AgentPermissionsScrollBody
      state={state}
      controlledRedLines={controlledRedLines}
      controlledPolicies={controlledPolicies}
      formatValue={formatValue}
    />
  </div>
);

export const AgentPermissionsScreen = <TSource = AgentPermissionsScreenData,>(
  props: AgentPermissionsScreenProps<TSource>,
) => {
  const state = useAgentPermissionsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentPermissionsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-permissions-screen"
      className={cn(agentPermissionsRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentPermissionsBody
          state={state}
          controlledRedLines={props.redLineStates}
          controlledPolicies={props.appActionPolicies}
          formatValue={props.formatValue}
        />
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
