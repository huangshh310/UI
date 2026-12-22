import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentActionPolicy,
  AgentActionRiskLevel,
  AgentAppConnectionStatus,
  AgentAutonomyOption,
  AgentConnectedApp,
  AgentPermissionRedLine,
  AgentPermissionsScreenBaseProps,
  AgentPermissionsScreenData,
  AgentPermissionsScreenLabels,
} from "./agent-permissions-screen.types.js";

export const AGENT_PERMISSIONS_POLICIES: readonly AgentActionPolicy[] = ["auto", "ask", "deny"];

export const DEFAULT_AGENT_PERMISSIONS_LABELS: AgentPermissionsScreenLabels = {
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

export const isAgentPermissionsDataEmpty = (data?: AgentPermissionsScreenData): boolean => {
  if (!data) return true;
  return data.apps.length === 0 && data.redLines.length === 0;
};

export const formatAgentPermissionsCount = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const buildAgentAutonomyOptions = (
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

export const getAgentPolicyLabel = (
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

export const getAgentAppStatusLabel = (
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

export const getAgentRiskLabel = (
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

export const resolveRedLineEnabled = (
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

export const resolveActionPolicy = (
  appId: string,
  actionId: string,
  fallback: AgentActionPolicy,
  controlled?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>,
  local?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>,
): AgentActionPolicy =>
  readNestedActionPolicy(controlled, appId, actionId) ??
  readNestedActionPolicy(local, appId, actionId) ??
  fallback;

export const countAppPolicies = (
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

export const useAgentPermissionsControlledState = <T>(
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

export const stripAgentPermissionsProps = (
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
