import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AccountFitFilter,
  AccountFitTier,
  AccountRecord,
  AccountsDatabaseScreenBaseProps,
  AccountsDatabaseScreenData,
  AccountsDatabaseScreenLabels,
  AccountSortField,
} from "./accounts-database-screen.types.js";

export type AccountGrowthTrend = "up" | "down" | "flat";
export type AccountMonogramTone = "neutral" | "primary" | "success" | "warning" | "destructive";

const MONOGRAM_TONE_CYCLE: readonly AccountMonogramTone[] = [
  "primary",
  "success",
  "warning",
  "destructive",
  "neutral",
];

export const ACCOUNT_FIT_FILTER_ORDER: readonly AccountFitFilter[] = [
  "all",
  "high",
  "medium",
  "low",
];

export const ACCOUNT_SORT_ORDER: readonly AccountSortField[] = [
  "fitScore",
  "teamGrowth",
  "teamSize",
  "recent",
];

export const DEFAULT_ACCOUNTS_DATABASE_LABELS: AccountsDatabaseScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  searchPlaceholder: "搜索企业名称、域名、行业或最新信号…",
  searchAriaLabel: "搜索追踪企业",
  industryFilterLabel: "行业筛选",
  allIndustriesLabel: "全部行业",
  fitFilterLabel: "匹配度等级筛选",
  fitFilterLabels: {
    all: "全部匹配度",
    high: "高匹配",
    medium: "中匹配",
    low: "待评估",
  },
  sortLabel: "排序方式",
  sortLabels: {
    fitScore: "按匹配度优先",
    teamGrowth: "按团队增速优先",
    teamSize: "按团队规模优先",
    recent: "按最近更新优先",
  },
  tableCaption: "智能体追踪企业账户列表",
  colCompany: "企业与域名",
  colSignal: "最新业务信号",
  colTeamGrowth: "团队规模与增速",
  colFitScore: "客户匹配度",
  colActions: "操作",
  inspectAccountAction: "查看档案",
  saveAction: "收藏",
  savedAction: "已收藏",
  followUpAction: "发起跟进",
  visitWebsiteAction: "访问官网",
  blockedLinkNotice: "外部链接协议受限",
  detailPanelLabel: "企业档案详情",
  closeDetailLabel: "关闭企业档案",
  signalsHeading: "业务信号记录",
  fitBreakdownHeading: "匹配度评分拆解",
  contactHeading: "建议切入联系人",
  noMatchesTitle: "没有符合当前筛选条件的企业账户",
  resetFiltersAction: "重置筛选",
  fitTierLabels: {
    high: "高匹配",
    medium: "中匹配",
    low: "待评估",
  },
  resultCountLabel: (visible, total) => `已显示 ${visible} / ${total} 家企业`,
  teamSizeLabel: (count) => `${count} 人`,
  fitScoreAriaLabel: (name, score) => `${name} 客户匹配度 ${score} 分`,
};

export const formatAccountNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isSafeAccountHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const isAccountsDatabaseEmpty = (data?: AccountsDatabaseScreenData): boolean => {
  if (!data) return true;
  return (data.accounts?.length ?? 0) === 0;
};

export const clampAccountScore = (score: number): number =>
  Math.min(100, Math.max(0, Math.round(score)));

export const resolveAccountFitTier = (account: AccountRecord): AccountFitTier => {
  if (account.fitTier) return account.fitTier;
  const score = clampAccountScore(account.fitScore);
  if (score >= 80) return "high";
  if (score >= 55) return "medium";
  return "low";
};

export const resolveAccountGrowthTrend = (percent: number): AccountGrowthTrend => {
  if (percent > 0) return "up";
  if (percent < 0) return "down";
  return "flat";
};

export const formatAccountGrowthPercent = (
  percent: number,
  formatter?: (num: number) => string,
): string => {
  const formatted = formatAccountNumber(Math.abs(percent), formatter);
  if (percent > 0) return `+${formatted}%`;
  if (percent < 0) return `-${formatted}%`;
  return "0%";
};

export const resolveAccountMonogram = (account: AccountRecord): string => {
  if (account.monogram) return account.monogram.slice(0, 2);
  return account.name.trim().slice(0, 2).toUpperCase();
};

export const resolveAccountMonogramTone = (seed: string): AccountMonogramTone => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return MONOGRAM_TONE_CYCLE[Math.abs(hash) % MONOGRAM_TONE_CYCLE.length] ?? "primary";
};

export const collectAccountIndustries = (
  accounts: readonly AccountRecord[],
  configured?: readonly string[],
): readonly string[] => {
  const set = new Set<string>();
  for (const item of configured ?? []) {
    if (item.trim()) set.add(item.trim());
  }
  for (const account of accounts) {
    if (account.industry.trim()) set.add(account.industry.trim());
  }
  return [...set];
};

const matchesAccountSearch = (account: AccountRecord, needle: string): boolean => {
  if (!needle) return true;
  const haystacks = [
    account.name,
    account.domain,
    account.industry,
    account.latestSignal.label,
    account.summary ?? "",
  ];
  return haystacks.some((field) => field.toLowerCase().includes(needle));
};

const compareAccounts = (sortBy: AccountSortField) => (a: AccountRecord, b: AccountRecord) => {
  if (sortBy === "teamGrowth") return b.teamGrowthPercent - a.teamGrowthPercent;
  if (sortBy === "teamSize") return b.teamSize - a.teamSize;
  if (sortBy === "recent") return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");
  return b.fitScore - a.fitScore;
};

export const filterAndSortAccounts = (
  accounts: readonly AccountRecord[],
  options: {
    searchQuery: string;
    industry: string;
    fitFilter: AccountFitFilter;
    sortBy: AccountSortField;
    savedOnly?: boolean;
    savedIds?: ReadonlySet<string>;
  },
): readonly AccountRecord[] => {
  const needle = options.searchQuery.trim().toLowerCase();
  const filtered = accounts.filter((account) => {
    if (options.savedOnly && options.savedIds && !options.savedIds.has(account.id)) return false;
    if (options.industry !== "all" && account.industry !== options.industry) return false;
    if (options.fitFilter !== "all" && resolveAccountFitTier(account) !== options.fitFilter) {
      return false;
    }
    return matchesAccountSearch(account, needle);
  });
  filtered.sort(compareAccounts(options.sortBy));
  return filtered;
};

export const resolveInitialSavedIds = (
  accounts: readonly AccountRecord[],
  defaultIds?: readonly string[],
): readonly string[] => {
  if (defaultIds) return defaultIds;
  return accounts.filter((item) => item.saved).map((item) => item.id);
};

export const useAccountsControlledState = <T>(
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

export const stripAccountsDatabaseProps = (
  props: AccountsDatabaseScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    onSearchChange: _osc,
    industry: _ind,
    defaultIndustry: _dind,
    onIndustryChange: _oic,
    fitFilter: _ff,
    defaultFitFilter: _dff,
    onFitFilterChange: _offc,
    sortBy: _sb,
    defaultSortBy: _dsb,
    onSortChange: _osoc,
    selectedAccountId: _sai,
    defaultSelectedAccountId: _dsai,
    onSelectAccount: _osa,
    savedAccountIds: _svi,
    defaultSavedAccountIds: _dsvi,
    onSaveAccount: _osav,
    onFollowUpAccount: _ofua,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
