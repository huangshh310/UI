import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentSkillItem,
  AgentSkillPermissionRisk,
  AgentSkillRunStatus,
  AgentSkillsScreenBaseProps,
  AgentSkillsScreenData,
  AgentSkillsScreenLabels,
  AgentSkillsTab,
} from "./agent-skills-screen.types.js";

export const DEFAULT_AGENT_SKILLS_LABELS: AgentSkillsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体技能库",
  defaultSubtitle: "管理已安装技能的启停状态，发现可接入的新能力并查阅自动触发条件与权限依赖。",
  installedCountBadge: (count) => `已安装 ${count} 项`,
  enabledCountBadge: (count) => `已启用 ${count} 项`,
  tabsAriaLabel: "技能库视图切换",
  tabInstalled: "已安装技能",
  tabDiscover: "发现与安装",
  searchLabel: "搜索智能体技能",
  searchPlaceholder: "按技能名称、简介、分类或触发条件搜索…",
  toggleSkillAriaLabel: (name) => `切换技能启停状态：${name}`,
  selectSkillAriaLabel: (name) => `查看技能详情：${name}`,
  installAction: "安装",
  installedActionLabel: "已安装",
  installSkillAriaLabel: (name) => `安装技能：${name}`,
  enabledLabel: "已启用",
  disabledLabel: "已停用",
  permissionsCountLabel: (count) => `权限 ${count} 项`,
  runsCountLabel: (count) => `近期运行 ${count} 次`,
  noMatchingSkills: "当前页签与搜索条件下暂无匹配的技能。",
  drawerRegionLabel: "技能详情抽屉",
  drawerHeading: "技能详情",
  closeDrawerAriaLabel: "关闭技能详情抽屉",
  triggersHeading: "自动触发条件（When it steps in）",
  triggersSubtitle: "满足以下任一上下文信号时，智能体会自动调用该技能介入处理。",
  permissionsHeading: "所需权限清单",
  dependenciesHeading: "依赖与前置条件",
  recentRunsHeading: "最近运行记录",
  emptyRunsHint: "该技能尚未产生运行记录，安装并启用后将在此展示调用轨迹。",
  emptyDependenciesHint: "无额外外部连接器依赖。",
  riskLow: "只读低风险",
  riskMedium: "受控写操作",
  riskHigh: "高敏变更权限",
  runSucceeded: "成功",
  runRunning: "执行中",
  runFailed: "失败",
};

export const isAgentSkillsDataEmpty = (data?: AgentSkillsScreenData): boolean => {
  if (!data) return true;
  return data.skills.length === 0;
};

export const formatAgentSkillsCount = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const isSkillInstalled = (
  skill: AgentSkillItem,
  controlledInstalledIds?: readonly string[],
  localInstalledIds?: readonly string[],
): boolean => {
  if (controlledInstalledIds) return controlledInstalledIds.includes(skill.id);
  if (skill.installed) return true;
  return localInstalledIds ? localInstalledIds.includes(skill.id) : false;
};

export const isSkillEnabled = (
  skill: AgentSkillItem,
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
): boolean => {
  if (controlledEnabledMap && Object.hasOwn(controlledEnabledMap, skill.id)) {
    return Boolean(controlledEnabledMap[skill.id]);
  }
  if (localEnabledMap && Object.hasOwn(localEnabledMap, skill.id)) {
    return Boolean(localEnabledMap[skill.id]);
  }
  return skill.enabled ?? true;
};

export const getSkillRiskLabel = (
  risk: AgentSkillPermissionRisk,
  labels: AgentSkillsScreenLabels,
): string => {
  const map: Record<AgentSkillPermissionRisk, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

export const getSkillRunStatusLabel = (
  status: AgentSkillRunStatus,
  labels: AgentSkillsScreenLabels,
): string => {
  const map: Record<AgentSkillRunStatus, string> = {
    succeeded: labels.runSucceeded,
    running: labels.runRunning,
    failed: labels.runFailed,
  };
  return map[status];
};

export const filterAgentSkills = (
  skills: readonly AgentSkillItem[],
  activeTab: AgentSkillsTab,
  query: string,
  controlledInstalledIds?: readonly string[],
  localInstalledIds?: readonly string[],
): readonly AgentSkillItem[] => {
  const normalized = query.trim().toLowerCase();
  return skills.filter((skill) => {
    const installed = isSkillInstalled(skill, controlledInstalledIds, localInstalledIds);
    if (activeTab === "installed" && !installed) return false;
    if (activeTab === "discover" && skill.installed) return false;
    if (!normalized) return true;
    const haystack = [
      skill.name,
      skill.description,
      skill.category,
      skill.author ?? "",
      ...skill.triggers,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
};

export const useAgentSkillsControlledState = <T>(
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

export const stripAgentSkillsProps = (
  props: AgentSkillsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeTab: _at,
    defaultActiveTab: _dat,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    selectedSkillId: _ss,
    defaultSelectedSkillId: _dss,
    enabledMap: _em,
    installedIds: _ii,
    onTabChange: _otc,
    onSearchChange: _osc,
    onSelectSkill: _oss,
    onToggleSkill: _ots,
    onInstallSkill: _ois,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
