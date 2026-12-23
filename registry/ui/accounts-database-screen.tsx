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
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Building2,
  Database,
  ExternalLink,
  MapPin,
  Minus,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const accountsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const accountsScrollAreaClass =
  "flex min-h-0 flex-1 flex-col overflow-hidden bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const accountsTableScrollClass =
  "min-h-0 w-full flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const accountsMonogramVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-[6px] font-mono font-semibold leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-info/14 text-info",
        success: "bg-success/14 text-success",
        warning: "bg-warning/16 text-warning",
        destructive: "bg-destructive/12 text-destructive",
      },
      size: {
        sm: "size-7 text-[11px]",
        md: "size-8 text-xs",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

export const accountsFitFilterButtonVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-secondary/85 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const accountsSignalBadgeVariants = cva(
  "box-border inline-flex max-w-full items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/15 text-warning",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const accountsGrowthToneVariants = cva(
  "inline-flex items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      trend: {
        up: "bg-success/10 text-success",
        down: "bg-destructive/10 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { trend: "flat" },
  },
);

export const accountsFitFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none",
  {
    variants: {
      tier: {
        high: "bg-success",
        medium: "bg-primary",
        low: "bg-warning",
      },
    },
    defaultVariants: { tier: "medium" },
  },
);

export const accountsFitTierBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tier: {
        high: "bg-success/12 text-success",
        medium: "bg-info/12 text-info",
        low: "bg-warning/15 text-warning",
      },
    },
    defaultVariants: { tier: "medium" },
  },
);

export const accountsSaveButtonVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 text-xs font-medium no-underline transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      saved: {
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-info)] hover:bg-info/18",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { saved: false },
  },
);

export const accountsRowVariants = cva(
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45",
        false: "bg-card hover:bg-secondary/25",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const accountsSearchInputClass =
  "box-border flex h-7 min-w-44 items-center gap-1.5 rounded-md bg-secondary/45 px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/25 motion-reduce:transition-none @[640px]:w-56";

export const accountsSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const accountsPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const accountsDetailPanelClass =
  "box-border flex min-h-0 w-full flex-col overflow-y-auto border-t border-border/60 bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[980px]:w-88 @[980px]:shrink-0 @[980px]:border-t-0 @[980px]:border-l @[980px]:border-border/60";
export type AccountFitTier = "high" | "medium" | "low";
export type AccountFitFilter = "all" | AccountFitTier;
export type AccountSortField = "fitScore" | "teamGrowth" | "teamSize" | "recent";
export type AccountSignalTone = "primary" | "success" | "warning" | "muted";

export interface AccountBusinessSignal {
  id: string;
  label: string;
  detail?: string;
  detectedAt?: string;
  tone?: AccountSignalTone;
  sourceUrl?: string;
}

export interface AccountFitFactor {
  id: string;
  label: string;
  score: number;
}

export interface AccountRecord {
  id: string;
  name: string;
  domain: string;
  websiteUrl?: string;
  monogram?: string;
  industry: string;
  stage?: string;
  headquarters?: string;
  summary?: string;
  latestSignal: AccountBusinessSignal;
  signals?: readonly AccountBusinessSignal[];
  teamSize: number;
  teamGrowthPercent: number;
  fitScore: number;
  fitTier?: AccountFitTier;
  fitFactors?: readonly AccountFitFactor[];
  keyContact?: string;
  saved?: boolean;
  updatedAt?: string;
}

export interface AccountsDatabaseScreenData {
  title?: string;
  subtitle?: string;
  agentStatusLabel?: string;
  lastSyncedLabel?: string;
  industries?: readonly string[];
  accounts?: readonly AccountRecord[];
}

export interface AccountsDatabaseScreenLabels extends DataStateLabels {
  searchPlaceholder: string;
  searchAriaLabel: string;
  industryFilterLabel: string;
  allIndustriesLabel: string;
  fitFilterLabel: string;
  fitFilterLabels: Record<AccountFitFilter, string>;
  sortLabel: string;
  sortLabels: Record<AccountSortField, string>;
  tableCaption: string;
  colCompany: string;
  colSignal: string;
  colTeamGrowth: string;
  colFitScore: string;
  colActions: string;
  inspectAccountAction: string;
  saveAction: string;
  savedAction: string;
  followUpAction: string;
  visitWebsiteAction: string;
  blockedLinkNotice: string;
  detailPanelLabel: string;
  closeDetailLabel: string;
  signalsHeading: string;
  fitBreakdownHeading: string;
  contactHeading: string;
  noMatchesTitle: string;
  resetFiltersAction: string;
  fitTierLabels: Record<AccountFitTier, string>;
  resultCountLabel: (visible: string, total: string) => string;
  teamSizeLabel: (count: string) => string;
  fitScoreAriaLabel: (name: string, score: string) => string;
}

export interface AccountsDatabaseScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  industry?: string;
  defaultIndustry?: string;
  onIndustryChange?: (industry: string) => void;
  fitFilter?: AccountFitFilter;
  defaultFitFilter?: AccountFitFilter;
  onFitFilterChange?: (tier: AccountFitFilter) => void;
  sortBy?: AccountSortField;
  defaultSortBy?: AccountSortField;
  onSortChange?: (sortBy: AccountSortField) => void;
  selectedAccountId?: string | null;
  defaultSelectedAccountId?: string | null;
  onSelectAccount?: (account: AccountRecord | null) => void;
  savedAccountIds?: readonly string[];
  defaultSavedAccountIds?: readonly string[];
  onSaveAccount?: (account: AccountRecord, nextSaved: boolean) => void;
  onFollowUpAccount?: (account: AccountRecord) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AccountsDatabaseScreenLabels>;
}

export type AccountsDatabaseScreenProps<TSource = AccountsDatabaseScreenData> =
  AccountsDatabaseScreenBaseProps & DataSourceProps<AccountsDatabaseScreenData, TSource>;
type AccountGrowthTrend = "up" | "down" | "flat";
type AccountMonogramTone = "neutral" | "primary" | "success" | "warning" | "destructive";

const MONOGRAM_TONE_CYCLE: readonly AccountMonogramTone[] = [
  "primary",
  "success",
  "warning",
  "destructive",
  "neutral",
];

const ACCOUNT_FIT_FILTER_ORDER: readonly AccountFitFilter[] = ["all", "high", "medium", "low"];

const ACCOUNT_SORT_ORDER: readonly AccountSortField[] = [
  "fitScore",
  "teamGrowth",
  "teamSize",
  "recent",
];

const DEFAULT_ACCOUNTS_DATABASE_LABELS: AccountsDatabaseScreenLabels = {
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

const formatAccountNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isSafeAccountHref = (href?: string): boolean => {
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

const isAccountsDatabaseEmpty = (data?: AccountsDatabaseScreenData): boolean => {
  if (!data) return true;
  return (data.accounts?.length ?? 0) === 0;
};

const clampAccountScore = (score: number): number => Math.min(100, Math.max(0, Math.round(score)));

const resolveAccountFitTier = (account: AccountRecord): AccountFitTier => {
  if (account.fitTier) return account.fitTier;
  const score = clampAccountScore(account.fitScore);
  if (score >= 80) return "high";
  if (score >= 55) return "medium";
  return "low";
};

const resolveAccountGrowthTrend = (percent: number): AccountGrowthTrend => {
  if (percent > 0) return "up";
  if (percent < 0) return "down";
  return "flat";
};

const formatAccountGrowthPercent = (
  percent: number,
  formatter?: (num: number) => string,
): string => {
  const formatted = formatAccountNumber(Math.abs(percent), formatter);
  if (percent > 0) return `+${formatted}%`;
  if (percent < 0) return `-${formatted}%`;
  return "0%";
};

const resolveAccountMonogram = (account: AccountRecord): string => {
  if (account.monogram) return account.monogram.slice(0, 2);
  return account.name.trim().slice(0, 2).toUpperCase();
};

const resolveAccountMonogramTone = (seed: string): AccountMonogramTone => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return MONOGRAM_TONE_CYCLE[Math.abs(hash) % MONOGRAM_TONE_CYCLE.length] ?? "primary";
};

const collectAccountIndustries = (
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

const filterAndSortAccounts = (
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

const resolveInitialSavedIds = (
  accounts: readonly AccountRecord[],
  defaultIds?: readonly string[],
): readonly string[] => {
  if (defaultIds) return defaultIds;
  return accounts.filter((item) => item.saved).map((item) => item.id);
};

const useAccountsControlledState = <T,>(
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

const stripAccountsDatabaseProps = (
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
interface AccountsDatabaseToolbarProps {
  title?: string;
  subtitle?: string;
  agentStatusLabel?: string;
  lastSyncedLabel?: string;
  visibleCount: number;
  totalCount: number;
  savedCount: number;
  savedOnly: boolean;
  searchQuery: string;
  industry: string;
  industries: readonly string[];
  fitFilter: AccountFitFilter;
  sortBy: AccountSortField;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onIndustryChange: (industry: string) => void;
  onFitFilterChange: (tier: AccountFitFilter) => void;
  onToggleSavedOnly: () => void;
  onSortChange: (sort: AccountSortField) => void;
}

const AccountsHeaderBar = ({
  title,
  subtitle,
  agentStatusLabel,
  lastSyncedLabel,
  totalCount,
  formatValue,
}: Pick<
  AccountsDatabaseToolbarProps,
  "title" | "subtitle" | "agentStatusLabel" | "lastSyncedLabel" | "totalCount" | "formatValue"
>) => (
  <div
    data-slot="accounts-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-xs">
      <Database className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      {subtitle && (
        <>
          <span className="hidden truncate text-muted-foreground @[720px]:inline">{subtitle}</span>
          <span className="hidden text-muted-foreground/50 @[720px]:inline" aria-hidden="true">
            /
          </span>
        </>
      )}
      {title && (
        <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {title}
        </h2>
      )}
      <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
        {formatAccountNumber(totalCount, formatValue)}
      </span>
    </div>
    {(agentStatusLabel || lastSyncedLabel) && (
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {agentStatusLabel && (
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium text-info">
            <Sparkles className="size-3" aria-hidden="true" />
            <span>{agentStatusLabel}</span>
          </span>
        )}
        {lastSyncedLabel && (
          <span className="text-[11px] text-muted-foreground tabular-nums">{lastSyncedLabel}</span>
        )}
      </div>
    )}
  </div>
);

const AccountsSelectControl = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (next: string) => void;
}) => {
  const selectId = useId();
  return (
    <>
      <label htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <select
        id={selectId}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={accountsSelectClass}
      >
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </>
  );
};

const AccountsFitFilterGroup = (
  p: Pick<
    AccountsDatabaseToolbarProps,
    | "fitFilter"
    | "savedOnly"
    | "savedCount"
    | "labels"
    | "formatValue"
    | "onFitFilterChange"
    | "onToggleSavedOnly"
  >,
) => (
  <div className="flex flex-wrap items-center gap-1">
    <fieldset className="m-0 flex flex-wrap items-center gap-0.5 border-0 p-0">
      <legend className="sr-only">{p.labels.fitFilterLabel}</legend>
      {ACCOUNT_FIT_FILTER_ORDER.map((tier) => (
        <button
          key={tier}
          type="button"
          aria-pressed={p.fitFilter === tier}
          onClick={() => p.onFitFilterChange(tier)}
          className={accountsFitFilterButtonVariants({ active: p.fitFilter === tier })}
        >
          {p.labels.fitFilterLabels[tier]}
        </button>
      ))}
    </fieldset>
    <button
      type="button"
      aria-pressed={p.savedOnly}
      aria-label={`${p.labels.savedAction}筛选`}
      onClick={p.onToggleSavedOnly}
      className={accountsFitFilterButtonVariants({ active: p.savedOnly })}
    >
      <Bookmark className="size-3" aria-hidden="true" />
      <span>{p.labels.savedAction}</span>
      {p.savedCount > 0 && (
        <span className="rounded bg-secondary px-1 py-px font-mono text-[10px] text-muted-foreground tabular-nums">
          {formatAccountNumber(p.savedCount, p.formatValue)}
        </span>
      )}
    </button>
  </div>
);

const AccountsToolbarControls = (p: AccountsDatabaseToolbarProps) => {
  const industryOptions = [
    { value: "all", label: p.labels.allIndustriesLabel },
    ...p.industries.map((item) => ({ value: item, label: item })),
  ];
  const sortOptions = ACCOUNT_SORT_ORDER.map((field) => ({
    value: field,
    label: p.labels.sortLabels[field],
  }));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className={accountsSearchInputClass}>
        <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={p.searchQuery}
          onChange={(event) => p.onSearchChange(event.target.value)}
          placeholder={p.labels.searchPlaceholder}
          aria-label={p.labels.searchAriaLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      <AccountsFitFilterGroup
        fitFilter={p.fitFilter}
        savedOnly={p.savedOnly}
        savedCount={p.savedCount}
        labels={p.labels}
        formatValue={p.formatValue}
        onFitFilterChange={p.onFitFilterChange}
        onToggleSavedOnly={p.onToggleSavedOnly}
      />
      <AccountsSelectControl
        label={p.labels.industryFilterLabel}
        value={p.industry}
        options={industryOptions}
        onChange={p.onIndustryChange}
      />
      <AccountsSelectControl
        label={p.labels.sortLabel}
        value={p.sortBy}
        options={sortOptions}
        onChange={(val) => p.onSortChange(val as AccountSortField)}
      />
    </div>
  );
};

const AccountsDatabaseToolbar = (p: AccountsDatabaseToolbarProps) => (
  <header className="flex shrink-0 flex-col bg-card">
    <AccountsHeaderBar
      title={p.title}
      subtitle={p.subtitle}
      agentStatusLabel={p.agentStatusLabel}
      lastSyncedLabel={p.lastSyncedLabel}
      totalCount={p.totalCount}
      formatValue={p.formatValue}
    />
    <div
      data-slot="accounts-toolbar"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
    >
      <AccountsToolbarControls {...p} />
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {p.labels.resultCountLabel(
          formatAccountNumber(p.visibleCount, p.formatValue),
          formatAccountNumber(p.totalCount, p.formatValue),
        )}
      </span>
    </div>
  </header>
);
interface AccountsDatabaseTableProps {
  accounts: readonly AccountRecord[];
  selectedAccountId: string | null;
  savedIds: ReadonlySet<string>;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAccount: (account: AccountRecord) => void;
  onToggleSave: (account: AccountRecord) => void;
  onResetFilters: () => void;
}

const GrowthTrendIcon = ({ trend }: { trend: "up" | "down" | "flat" }) => {
  if (trend === "up") return <ArrowUpRight className="size-3" aria-hidden="true" />;
  if (trend === "down") return <ArrowDownRight className="size-3" aria-hidden="true" />;
  return <Minus className="size-3" aria-hidden="true" />;
};

const AccountCompanyCell = ({
  account,
  selected,
  onSelectAccount,
}: {
  account: AccountRecord;
  selected: boolean;
  onSelectAccount: (account: AccountRecord) => void;
}) => {
  const tone = resolveAccountMonogramTone(account.name);
  return (
    <td className="px-4 py-2.5 align-middle">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${account.name} ${account.domain}`}
        onClick={() => onSelectAccount(account)}
        className="box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true" className={accountsMonogramVariants({ tone, size: "sm" })}>
          {resolveAccountMonogram(account)}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] font-medium text-foreground">{account.name}</span>
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="truncate font-mono">{account.domain}</span>
            {account.headquarters && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{account.headquarters}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{account.industry}</span>
          </span>
        </span>
      </button>
    </td>
  );
};

const AccountSignalCell = ({ account }: { account: AccountRecord }) => (
  <td className="px-4 py-2.5 align-middle">
    <div className="flex flex-col items-start gap-0.5">
      <span
        className={accountsSignalBadgeVariants({ tone: account.latestSignal.tone ?? "primary" })}
      >
        <Sparkles className="size-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{account.latestSignal.label}</span>
      </span>
      {account.latestSignal.detectedAt && (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {account.latestSignal.detectedAt}
        </span>
      )}
    </div>
  </td>
);

const AccountGrowthCell = ({
  account,
  labels,
  formatValue,
}: {
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const trend = resolveAccountGrowthTrend(account.teamGrowthPercent);
  const sizeText = labels.teamSizeLabel(formatAccountNumber(account.teamSize, formatValue));
  const growthText = formatAccountGrowthPercent(account.teamGrowthPercent, formatValue);
  return (
    <td
      aria-label={`${sizeText} ${growthText}`}
      className="px-4 py-2.5 align-middle whitespace-nowrap"
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {sizeText}
        </span>
        <span className={accountsGrowthToneVariants({ trend })}>
          <GrowthTrendIcon trend={trend} />
          <span>{growthText}</span>
        </span>
      </div>
    </td>
  );
};

const AccountFitScoreCell = ({
  account,
  labels,
  formatValue,
}: {
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const score = clampAccountScore(account.fitScore);
  const tier = resolveAccountFitTier(account);
  const formattedScore = formatAccountNumber(score, formatValue);
  const scoreLabel = labels.fitScoreAriaLabel(account.name, formattedScore);
  return (
    <td aria-label={scoreLabel} className="px-4 py-2.5 align-middle">
      <div className="flex min-w-36 items-center gap-2.5">
        <div className="relative h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-secondary">
          <progress value={score} max={100} aria-label={scoreLabel} className="sr-only" />
          <div
            aria-hidden="true"
            className={accountsFitFillVariants({ tier })}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formattedScore}
        </span>
        <span className={accountsFitTierBadgeVariants({ tier })}>{labels.fitTierLabels[tier]}</span>
      </div>
    </td>
  );
};

const AccountTableRow = ({
  account,
  selected,
  saved,
  labels,
  formatValue,
  onSelectAccount,
  onToggleSave,
}: {
  account: AccountRecord;
  selected: boolean;
  saved: boolean;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAccount: (account: AccountRecord) => void;
  onToggleSave: (account: AccountRecord) => void;
}) => (
  <tr
    data-slot="accounts-row"
    data-selected={selected ? "true" : "false"}
    className={accountsRowVariants({ selected })}
  >
    <AccountCompanyCell account={account} selected={selected} onSelectAccount={onSelectAccount} />
    <AccountSignalCell account={account} />
    <AccountGrowthCell account={account} labels={labels} formatValue={formatValue} />
    <AccountFitScoreCell account={account} labels={labels} formatValue={formatValue} />
    <td className="px-4 py-2.5 text-right align-middle whitespace-nowrap">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => onToggleSave(account)}
        className={accountsSaveButtonVariants({ saved })}
      >
        <Bookmark className="size-3" aria-hidden="true" />
        <span>{saved ? labels.savedAction : labels.saveAction}</span>
      </button>
    </td>
  </tr>
);

const AccountsTableHead = ({ labels }: { labels: AccountsDatabaseScreenLabels }) => (
  <thead className="sticky top-0 z-10 bg-card">
    <tr className="border-b border-border/60 bg-card text-[11px] font-medium text-muted-foreground">
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colCompany}
      </th>
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colSignal}
      </th>
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colTeamGrowth}
      </th>
      <th scope="col" className="px-4 py-2 font-medium">
        {labels.colFitScore}
      </th>
      <th scope="col" className="px-4 py-2 text-right font-medium">
        {labels.colActions}
      </th>
    </tr>
  </thead>
);

const AccountsDatabaseTable = (p: AccountsDatabaseTableProps) => {
  if (p.accounts.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-card px-6 py-16 text-center">
        <p className="m-0 text-xs text-muted-foreground">{p.labels.noMatchesTitle}</p>
        <button
          type="button"
          onClick={p.onResetFilters}
          className={accountsSaveButtonVariants({ saved: false })}
        >
          {p.labels.resetFiltersAction}
        </button>
      </div>
    );
  }
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={accountsTableScrollClass}
    >
      <table className="w-full min-w-[660px] border-collapse text-left">
        <caption className="sr-only">{p.labels.tableCaption}</caption>
        <AccountsTableHead labels={p.labels} />
        <tbody>
          {p.accounts.map((account) => (
            <AccountTableRow
              key={account.id}
              account={account}
              selected={p.selectedAccountId === account.id}
              saved={p.savedIds.has(account.id)}
              labels={p.labels}
              formatValue={p.formatValue}
              onSelectAccount={p.onSelectAccount}
              onToggleSave={p.onToggleSave}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
const AccountWebsiteLink = ({
  websiteUrl,
  labels,
}: {
  websiteUrl?: string;
  labels: AccountsDatabaseScreenLabels;
}) => {
  if (!websiteUrl) return null;
  if (!isSafeAccountHref(websiteUrl)) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning">
        <ShieldAlert className="size-3" aria-hidden="true" />
        <span>{labels.blockedLinkNotice}</span>
      </span>
    );
  }
  return (
    <a
      href={websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={accountsSaveButtonVariants({ saved: false })}
    >
      <span>{labels.visitWebsiteAction}</span>
      <ExternalLink className="size-3" aria-hidden="true" />
    </a>
  );
};

const AccountSignalsSection = ({
  signals,
  labels,
}: {
  signals: readonly AccountBusinessSignal[];
  labels: AccountsDatabaseScreenLabels;
}) => (
  <section className="flex flex-col gap-2 border-t border-border/50 px-4 py-3">
    <h3 className="m-0 text-[11px] font-medium text-muted-foreground">{labels.signalsHeading}</h3>
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {signals.map((signal) => (
        <li key={signal.id} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className={accountsSignalBadgeVariants({ tone: signal.tone ?? "primary" })}>
              <Sparkles className="size-3 shrink-0" aria-hidden="true" />
              <span>{signal.label}</span>
            </span>
            {signal.detectedAt && (
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {signal.detectedAt}
              </span>
            )}
          </div>
          {signal.detail && (
            <p className="m-0 text-xs leading-relaxed text-foreground">{signal.detail}</p>
          )}
          {signal.sourceUrl && isSafeAccountHref(signal.sourceUrl) && (
            <a
              href={signal.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1 text-[11px] font-medium text-info underline-offset-2 hover:underline"
            >
              <span>{signal.sourceUrl}</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </li>
      ))}
    </ul>
  </section>
);

const AccountFitBreakdownSection = ({
  factors,
  labels,
  formatValue,
}: {
  factors: readonly AccountFitFactor[];
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (factors.length === 0) return null;
  return (
    <section className="flex flex-col gap-2.5 border-t border-border/50 px-4 py-3">
      <h3 className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.fitBreakdownHeading}
      </h3>
      <div className="flex flex-col gap-2">
        {factors.map((factor) => {
          const val = clampAccountScore(factor.score);
          const tier = val >= 80 ? "high" : val >= 55 ? "medium" : "low";
          return (
            <div key={factor.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground">{factor.label}</span>
                <span className="font-mono font-medium text-muted-foreground tabular-nums">
                  {formatAccountNumber(val, formatValue)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div className={accountsFitFillVariants({ tier })} style={{ width: `${val}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
interface AccountsDetailPanelProps {
  account: AccountRecord;
  saved: boolean;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
  onToggleSave: (account: AccountRecord) => void;
  onFollowUp?: (account: AccountRecord) => void;
  onClose: () => void;
}

const AccountDetailHeader = ({
  headingId,
  account,
  labels,
  onClose,
}: {
  headingId: string;
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  onClose: () => void;
}) => {
  const tone = resolveAccountMonogramTone(account.name);
  return (
    <div className="flex items-start justify-between gap-2 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className={accountsMonogramVariants({ tone, size: "md" })}>
          {resolveAccountMonogram(account)}
        </span>
        <div className="min-w-0">
          <span className="block text-[11px] font-medium text-muted-foreground">
            {labels.detailPanelLabel}
          </span>
          <h2 id={headingId} className="m-0 truncate text-sm font-semibold text-foreground">
            {account.name}
          </h2>
          <span className="block truncate font-mono text-[11px] text-muted-foreground">
            {account.domain}
          </span>
        </div>
      </div>
      <button
        type="button"
        aria-label={labels.closeDetailLabel}
        onClick={onClose}
        className="box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

const AccountDetailMeta = ({
  account,
  labels,
  formatValue,
}: {
  account: AccountRecord;
  labels: AccountsDatabaseScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const tier = resolveAccountFitTier(account);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className={accountsFitTierBadgeVariants({ tier })}>
          {labels.fitTierLabels[tier]} ·{" "}
          <span className="font-mono tabular-nums">
            {formatAccountNumber(clampAccountScore(account.fitScore), formatValue)}
          </span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Building2 className="size-3" aria-hidden="true" />
          <span>{account.industry}</span>
        </span>
        {account.stage && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] text-foreground">
            {account.stage}
          </span>
        )}
        {account.headquarters && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" aria-hidden="true" />
            <span>{account.headquarters}</span>
          </span>
        )}
      </div>
      {account.summary && (
        <p className="m-0 text-xs leading-relaxed text-foreground">{account.summary}</p>
      )}
    </>
  );
};

const AccountDetailActions = ({
  account,
  saved,
  labels,
  onToggleSave,
  onFollowUp,
}: Pick<
  AccountsDetailPanelProps,
  "account" | "saved" | "labels" | "onToggleSave" | "onFollowUp"
>) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => onToggleSave(account)}
      className={accountsSaveButtonVariants({ saved })}
    >
      <Bookmark className="size-3" aria-hidden="true" />
      <span>{saved ? labels.savedAction : labels.saveAction}</span>
    </button>
    {onFollowUp && (
      <button
        type="button"
        onClick={() => onFollowUp(account)}
        className={accountsPrimaryButtonClass}
      >
        <Send className="size-3" aria-hidden="true" />
        <span>{labels.followUpAction}</span>
      </button>
    )}
    <AccountWebsiteLink websiteUrl={account.websiteUrl} labels={labels} />
  </div>
);

const AccountContactSection = ({
  keyContact,
  heading,
}: {
  keyContact?: string;
  heading: string;
}) => {
  if (!keyContact) return null;
  return (
    <section className="flex flex-col gap-1.5 border-t border-border/50 px-4 py-3">
      <h3 className="m-0 text-[11px] font-medium text-muted-foreground">{heading}</h3>
      <div className="flex items-center gap-2 text-xs">
        <UserRound className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate font-medium text-foreground">{keyContact}</span>
      </div>
    </section>
  );
};

const AccountsDetailPanel = ({
  account,
  saved,
  labels,
  formatValue,
  onToggleSave,
  onFollowUp,
  onClose,
}: AccountsDetailPanelProps) => {
  const headingId = useId();
  const allSignals =
    account.signals && account.signals.length > 0 ? account.signals : [account.latestSignal];

  return (
    <aside
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="accounts-detail-panel"
      aria-labelledby={headingId}
      className={accountsDetailPanelClass}
    >
      <AccountDetailHeader
        headingId={headingId}
        account={account}
        labels={labels}
        onClose={onClose}
      />
      <div className="flex flex-col gap-3 border-t border-border/50 px-4 py-3">
        <AccountDetailMeta account={account} labels={labels} formatValue={formatValue} />
        <AccountDetailActions
          account={account}
          saved={saved}
          labels={labels}
          onToggleSave={onToggleSave}
          onFollowUp={onFollowUp}
        />
      </div>
      <AccountContactSection keyContact={account.keyContact} heading={labels.contactHeading} />
      <AccountFitBreakdownSection
        factors={account.fitFactors ?? []}
        labels={labels}
        formatValue={formatValue}
      />
      <AccountSignalsSection signals={allSignals} labels={labels} />
    </aside>
  );
};
const mergeAccountsLabels = (
  custom?: Partial<AccountsDatabaseScreenLabels>,
): AccountsDatabaseScreenLabels => ({
  ...DEFAULT_ACCOUNTS_DATABASE_LABELS,
  ...custom,
  fitFilterLabels: {
    ...DEFAULT_ACCOUNTS_DATABASE_LABELS.fitFilterLabels,
    ...custom?.fitFilterLabels,
  },
  sortLabels: {
    ...DEFAULT_ACCOUNTS_DATABASE_LABELS.sortLabels,
    ...custom?.sortLabels,
  },
  fitTierLabels: {
    ...DEFAULT_ACCOUNTS_DATABASE_LABELS.fitTierLabels,
    ...custom?.fitTierLabels,
  },
});

const useAccountsFilters = <TSource,>(props: AccountsDatabaseScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useAccountsControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [industry, setIndustry] = useAccountsControlledState(
    props.industry,
    props.defaultIndustry ?? "all",
    props.onIndustryChange,
  );
  const [fitFilter, setFitFilter] = useAccountsControlledState<AccountFitFilter>(
    props.fitFilter,
    props.defaultFitFilter ?? "all",
    props.onFitFilterChange,
  );
  const [sortBy, setSortBy] = useAccountsControlledState<AccountSortField>(
    props.sortBy,
    props.defaultSortBy ?? "fitScore",
    props.onSortChange,
  );
  const [savedOnly, setSavedOnly] = useState(false);
  const onResetFilters = () => {
    setSearchQuery("");
    setIndustry("all");
    setFitFilter("all");
    setSavedOnly(false);
  };
  return {
    searchQuery,
    setSearchQuery,
    industry,
    setIndustry,
    fitFilter,
    setFitFilter,
    sortBy,
    setSortBy,
    savedOnly,
    setSavedOnly,
    onResetFilters,
  };
};

const useAccountsSelectionAndSaves = <TSource,>(
  props: AccountsDatabaseScreenProps<TSource>,
  accounts: readonly AccountRecord[],
) => {
  const [selectedId, setSelectedId] = useAccountsControlledState<string | null>(
    props.selectedAccountId,
    props.defaultSelectedAccountId ?? null,
  );
  const [savedList, setSavedList] = useAccountsControlledState<readonly string[]>(
    props.savedAccountIds,
    resolveInitialSavedIds(accounts, props.defaultSavedAccountIds),
  );
  const savedSet = useMemo(() => new Set(savedList), [savedList]);
  const selectedAccount = useMemo(
    () => accounts.find((item) => item.id === selectedId) ?? null,
    [accounts, selectedId],
  );
  const onSelectAccount = (account: AccountRecord | null) => {
    setSelectedId(account?.id ?? null);
    props.onSelectAccount?.(account);
  };
  const onToggleSave = (account: AccountRecord) => {
    const nextSaved = !savedSet.has(account.id);
    setSavedList(
      nextSaved ? [...savedList, account.id] : savedList.filter((id) => id !== account.id),
    );
    props.onSaveAccount?.(account, nextSaved);
  };
  return { selectedAccount, savedSet, onSelectAccount, onToggleSave };
};

const useAccountsDatabaseState = <TSource,>(props: AccountsDatabaseScreenProps<TSource>) => {
  const adapted = useAdaptedData<AccountsDatabaseScreenData, TSource>(props);
  const model = useMemo<AccountsDatabaseScreenData>(() => adapted ?? {}, [adapted]);
  const accounts = useMemo(() => model.accounts ?? [], [model.accounts]);
  const labels = useMemo(() => mergeAccountsLabels(props.labels), [props.labels]);
  const filters = useAccountsFilters(props);
  const selection = useAccountsSelectionAndSaves(props, accounts);
  const industries = useMemo(
    () => collectAccountIndustries(accounts, model.industries),
    [accounts, model.industries],
  );
  const filteredAccounts = useMemo(
    () =>
      filterAndSortAccounts(accounts, {
        searchQuery: filters.searchQuery,
        industry: filters.industry,
        fitFilter: filters.fitFilter,
        sortBy: filters.sortBy,
        savedOnly: filters.savedOnly,
        savedIds: selection.savedSet,
      }),
    [accounts, filters, selection.savedSet],
  );
  return {
    model,
    accounts,
    filteredAccounts,
    industries,
    labels,
    filters,
    ...selection,
    resolvedStatus: resolveDataStatus(props.status, isAccountsDatabaseEmpty(adapted)),
  };
};

const AccountsMainSplit = ({
  state: s,
  formatValue,
  onFollowUpAccount,
}: {
  state: ReturnType<typeof useAccountsDatabaseState>;
  formatValue?: (value: number) => string;
  onFollowUpAccount?: (account: AccountRecord) => void;
}) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden @[980px]:flex-row">
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
      <AccountsDatabaseTable
        accounts={s.filteredAccounts}
        selectedAccountId={s.selectedAccount?.id ?? null}
        savedIds={s.savedSet}
        labels={s.labels}
        formatValue={formatValue}
        onSelectAccount={(account) => s.onSelectAccount(account)}
        onToggleSave={s.onToggleSave}
        onResetFilters={s.filters.onResetFilters}
      />
    </div>
    {s.selectedAccount && (
      <AccountsDetailPanel
        account={s.selectedAccount}
        saved={s.savedSet.has(s.selectedAccount.id)}
        labels={s.labels}
        formatValue={formatValue}
        onToggleSave={s.onToggleSave}
        onFollowUp={onFollowUpAccount}
        onClose={() => s.onSelectAccount(null)}
      />
    )}
  </div>
);

const AccountsDatabaseBody = ({
  state: s,
  formatValue,
  onFollowUpAccount,
}: {
  state: ReturnType<typeof useAccountsDatabaseState>;
  formatValue?: (value: number) => string;
  onFollowUpAccount?: (account: AccountRecord) => void;
}) => (
  <div className={accountsScrollAreaClass}>
    <AccountsDatabaseToolbar
      title={s.model.title}
      subtitle={s.model.subtitle}
      agentStatusLabel={s.model.agentStatusLabel}
      lastSyncedLabel={s.model.lastSyncedLabel}
      visibleCount={s.filteredAccounts.length}
      totalCount={s.accounts.length}
      savedCount={s.savedSet.size}
      savedOnly={s.filters.savedOnly}
      searchQuery={s.filters.searchQuery}
      industry={s.filters.industry}
      industries={s.industries}
      fitFilter={s.filters.fitFilter}
      sortBy={s.filters.sortBy}
      labels={s.labels}
      formatValue={formatValue}
      onSearchChange={s.filters.setSearchQuery}
      onIndustryChange={s.filters.setIndustry}
      onFitFilterChange={s.filters.setFitFilter}
      onToggleSavedOnly={() => s.filters.setSavedOnly((prev) => !prev)}
      onSortChange={s.filters.setSortBy}
    />
    <AccountsMainSplit state={s} formatValue={formatValue} onFollowUpAccount={onFollowUpAccount} />
  </div>
);

export const AccountsDatabaseScreen = <TSource = AccountsDatabaseScreenData,>(
  props: AccountsDatabaseScreenProps<TSource>,
) => {
  const state = useAccountsDatabaseState(props);
  const content = (
    <div
      {...stripAccountsDatabaseProps(props)}
      data-slot="accounts-database-screen"
      className={cn(accountsRootVariants({ inShell: Boolean(props.shell) }), props.className)}
      style={props.style}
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
        <AccountsDatabaseBody
          state={state}
          formatValue={props.formatValue}
          onFollowUpAccount={props.onFollowUpAccount}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
