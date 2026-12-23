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
  Check,
  ExternalLink,
  Plus,
  Search,
  SearchX,
  Settings2,
  ShieldAlert,
  X,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useMemo, useState } from "react";

export const integrationsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[740px] min-h-[580px] overflow-hidden rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const integrationsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const integrationsStickyBarClass =
  "sticky top-0 z-(--ui-z-sticky) bg-card/95 px-6 pt-6 pb-4 backdrop-blur-xs @[720px]:px-8 @[720px]:pt-7";

export const integrationsCategoryPillVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[12px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const integrationsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        disconnected: "bg-secondary text-muted-foreground",
        attention: "bg-warning/16 text-warning",
      },
    },
    defaultVariants: { status: "disconnected" },
  },
);

export const integrationsToneVariants = cva(
  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-semibold shadow-[0_0_0_0.5px_var(--ui-border)]",
  {
    variants: {
      tone: {
        primary: "bg-palette-blue/12 text-palette-blue",
        info: "bg-palette-cyan/12 text-palette-cyan",
        success: "bg-palette-green/12 text-palette-green",
        warning: "bg-palette-amber/14 text-palette-amber",
        signal: "bg-palette-purple/12 text-palette-purple",
        neutral: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const integrationsCardClass =
  "group box-border flex min-w-0 items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-(--ui-duration-fast) hover:bg-secondary/45";

export const integrationsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsDangerBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export type IntegrationConnectionStatus = "connected" | "disconnected" | "attention";
export type IntegrationTone = "primary" | "info" | "success" | "warning" | "signal" | "neutral";

export interface IntegrationCategoryOption {
  id: string;
  label: string;
}

export interface IntegrationAppItem {
  id: string;
  name: string;
  monogram?: string;
  icon?: ReactNode;
  tone?: IntegrationTone;
  categoryId: string;
  categoryLabel: string;
  description: string;
  status: IntegrationConnectionStatus;
  accountHint?: string;
  docsUrl?: string;
  docsLabel?: string;
}

export interface IntegrationsScreenData {
  title?: string;
  subtitle?: string;
  categories?: readonly IntegrationCategoryOption[];
  integrations?: readonly IntegrationAppItem[];
}

export interface IntegrationsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  connectedSummary: (connected: string, total: string) => string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearchLabel: string;
  categoryGroupLabel: string;
  categoryAllLabel: string;
  statusConnected: string;
  statusDisconnected: string;
  statusAttention: string;
  connectAction: string;
  configureAction: string;
  disconnectAction: string;
  docsLinkLabel: string;
  blockedDocsNotice: string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  resetFiltersAction: string;
}

export interface IntegrationsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeCategory?: string;
  defaultActiveCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  connectedIds?: readonly string[];
  defaultConnectedIds?: readonly string[];
  onConnectedIdsChange?: (ids: string[]) => void;
  onConnect?: (item: IntegrationAppItem) => void;
  onConfigure?: (item: IntegrationAppItem) => void;
  onDisconnect?: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<IntegrationsScreenLabels>;
}

export type IntegrationsScreenProps<TSource = IntegrationsScreenData> =
  IntegrationsScreenBaseProps & DataSourceProps<IntegrationsScreenData, TSource>;
const INTEGRATIONS_ALL_CATEGORY = "all";

const DEFAULT_INTEGRATIONS_LABELS: IntegrationsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "应用集成目录",
  connectedSummary: (connected, total) => `已连接 ${connected} / ${total}`,
  searchPlaceholder: "搜索应用名称、分类或能力说明…",
  searchAriaLabel: "搜索集成应用",
  clearSearchLabel: "清空搜索关键词",
  categoryGroupLabel: "按应用分类筛选",
  categoryAllLabel: "全部",
  statusConnected: "已连接",
  statusDisconnected: "未连接",
  statusAttention: "待重新授权",
  connectAction: "连接",
  configureAction: "配置",
  disconnectAction: "断开",
  docsLinkLabel: "查看文档",
  blockedDocsNotice: "文档链接协议受限",
  filteredEmptyTitle: "未找到匹配的集成应用",
  filteredEmptyDescription: "可以切换应用分类或清空搜索词后继续浏览。",
  resetFiltersAction: "重置筛选",
};

interface ResolvedIntegrationItem extends IntegrationAppItem {
  effectiveStatus: IntegrationConnectionStatus;
}

const isIntegrationsDataEmpty = (data?: IntegrationsScreenData): boolean => {
  if (!data) return true;
  return (data.integrations?.length ?? 0) === 0;
};

const isSafeIntegrationDocsUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatIntegrationsNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getIntegrationMonogram = (item: IntegrationAppItem): string => {
  if (item.monogram) return item.monogram.slice(0, 2).toUpperCase();
  const cleaned = item.name.trim();
  return cleaned ? cleaned.slice(0, 2).toUpperCase() : "AP";
};

const getIntegrationStatusLabel = (
  status: IntegrationConnectionStatus,
  labels: IntegrationsScreenLabels,
): string => {
  if (status === "connected") return labels.statusConnected;
  if (status === "attention") return labels.statusAttention;
  return labels.statusDisconnected;
};

const buildInitialStatusOverrides = (
  items: readonly IntegrationAppItem[],
  defaultConnectedIds?: readonly string[],
): Readonly<Record<string, IntegrationConnectionStatus>> => {
  const map: Record<string, IntegrationConnectionStatus> = Object.create(null);
  if (!defaultConnectedIds) return map;
  const connectedSet = new Set(defaultConnectedIds);
  for (const item of items) {
    map[item.id] = connectedSet.has(item.id) ? "connected" : "disconnected";
  }
  return map;
};

const resolveIntegrationItems = (
  items: readonly IntegrationAppItem[],
  connectedIds: readonly string[] | undefined,
  overrides: Readonly<Record<string, IntegrationConnectionStatus>>,
): readonly ResolvedIntegrationItem[] => {
  const controlledSet = connectedIds ? new Set(connectedIds) : null;
  return items.map((item) => {
    let effectiveStatus: IntegrationConnectionStatus = item.status;
    if (controlledSet) {
      if (controlledSet.has(item.id)) {
        effectiveStatus = item.status === "attention" ? "attention" : "connected";
      } else {
        effectiveStatus = "disconnected";
      }
    } else if (Object.hasOwn(overrides, item.id)) {
      effectiveStatus = overrides[item.id]!;
    }
    return { ...item, effectiveStatus };
  });
};

const deriveIntegrationCategories = (
  items: readonly IntegrationAppItem[],
  provided: readonly IntegrationCategoryOption[] | undefined,
  allLabel: string,
): readonly IntegrationCategoryOption[] => {
  const list: IntegrationCategoryOption[] = [{ id: INTEGRATIONS_ALL_CATEGORY, label: allLabel }];
  const seen = new Set<string>([INTEGRATIONS_ALL_CATEGORY]);
  const source =
    provided && provided.length > 0
      ? provided
      : items.map((item) => ({ id: item.categoryId, label: item.categoryLabel }));
  for (const cat of source) {
    if (!seen.has(cat.id)) {
      seen.add(cat.id);
      list.push(cat);
    }
  }
  return list;
};

const countIntegrationsByCategory = (
  items: readonly IntegrationAppItem[],
  categoryId: string,
): number => {
  if (categoryId === INTEGRATIONS_ALL_CATEGORY) return items.length;
  return items.filter((item) => item.categoryId === categoryId).length;
};

const filterIntegrations = (
  items: readonly ResolvedIntegrationItem[],
  activeCategory: string,
  query: string,
): readonly ResolvedIntegrationItem[] => {
  const normalized = query.trim().toLowerCase();
  return items.filter((item) => {
    if (activeCategory !== INTEGRATIONS_ALL_CATEGORY && item.categoryId !== activeCategory) {
      return false;
    }
    if (!normalized) return true;
    const inName = item.name.toLowerCase().includes(normalized);
    const inCategory = item.categoryLabel.toLowerCase().includes(normalized);
    const inDesc = item.description.toLowerCase().includes(normalized);
    return inName || inCategory || inDesc;
  });
};

const useIntegrationsControlledState = <T,>(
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

const stripIntegrationsProps = (
  props: IntegrationsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeCategory: _ac,
    defaultActiveCategory: _dac,
    onCategoryChange: _occ,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchQueryChange: _osqc,
    connectedIds: _ci,
    defaultConnectedIds: _dci,
    onConnectedIdsChange: _ocic,
    onConnect: _ocn,
    onConfigure: _ocf,
    onDisconnect: _odc,
    onOpenDocs: _ood,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const IntegrationsSearchField = (p: {
  query: string;
  labels: IntegrationsScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-8 min-w-44 flex-1 items-center gap-1.5 rounded-lg bg-card px-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[680px]:max-w-60">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={p.query}
      onChange={(event) => p.onChange(event.target.value)}
      placeholder={p.labels.searchPlaceholder}
      aria-label={p.labels.searchAriaLabel}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground"
    />
    {p.query.length > 0 && (
      <button
        type="button"
        aria-label={p.labels.clearSearchLabel}
        onClick={() => p.onChange("")}
        className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

interface IntegrationsToolbarProps {
  title?: string;
  subtitle?: string;
  connectedCount: number;
  totalCount: number;
  searchQuery: string;
  categories: readonly IntegrationCategoryOption[];
  activeCategory: string;
  allItems: readonly IntegrationAppItem[];
  labels: IntegrationsScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (categoryId: string) => void;
}

const IntegrationsCategoryPills = (p: {
  categories: readonly IntegrationCategoryOption[];
  activeCategory: string;
  allItems: readonly IntegrationAppItem[];
  labels: IntegrationsScreenLabels;
  formatValue?: (value: number) => string;
  onCategoryChange: (categoryId: string) => void;
}) => (
  <fieldset
    data-slot="integrations-categories"
    className="m-0 flex flex-wrap items-center gap-1 border-0 p-0"
  >
    <legend className="sr-only">{p.labels.categoryGroupLabel}</legend>
    {p.categories.map((cat) => {
      const active = p.activeCategory === cat.id;
      const count = countIntegrationsByCategory(p.allItems, cat.id);
      return (
        <button
          key={cat.id}
          type="button"
          aria-pressed={active}
          onClick={() => p.onCategoryChange(cat.id)}
          className={integrationsCategoryPillVariants({ active })}
        >
          <span>{cat.label}</span>
          <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {formatIntegrationsNumber(count, p.formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

const IntegrationsToolbar = (p: IntegrationsToolbarProps) => (
  <header data-slot="integrations-toolbar" className={integrationsStickyBarClass}>
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="m-0 text-[19px] font-semibold tracking-tight text-foreground">
            {p.title ?? p.labels.defaultTitle}
          </h2>
          <span
            data-slot="integrations-connected-count"
            className="font-mono text-[11.5px] text-muted-foreground tabular-nums"
          >
            {p.labels.connectedSummary(
              formatIntegrationsNumber(p.connectedCount, p.formatValue),
              formatIntegrationsNumber(p.totalCount, p.formatValue),
            )}
          </span>
        </div>
        {p.subtitle && <p className="m-0 mt-1 text-[12.5px] text-muted-foreground">{p.subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <IntegrationsCategoryPills
          categories={p.categories}
          activeCategory={p.activeCategory}
          allItems={p.allItems}
          labels={p.labels}
          formatValue={p.formatValue}
          onCategoryChange={p.onCategoryChange}
        />
        <IntegrationsSearchField
          query={p.searchQuery}
          labels={p.labels}
          onChange={p.onSearchChange}
        />
      </div>
    </div>
  </header>
);
const IntegrationDocsInline = (p: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}) => {
  if (!p.item.docsUrl) return null;
  const safeUrl = isSafeIntegrationDocsUrl(p.item.docsUrl) ? p.item.docsUrl.trim() : undefined;
  if (!safeUrl) {
    return (
      <span
        data-slot="integrations-blocked-link"
        className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-warning"
      >
        <ShieldAlert className="size-3" aria-hidden="true" />
        <span>{p.labels.blockedDocsNotice}</span>
      </span>
    );
  }
  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-slot="integrations-docs-link"
      onClick={() => p.onOpenDocs?.(p.item, safeUrl)}
      className="inline-flex items-center gap-0.5 rounded text-[11px] text-muted-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span>{p.item.docsLabel ?? p.labels.docsLinkLabel}</span>
      <ExternalLink className="size-2.5" aria-hidden="true" />
    </a>
  );
};

const IntegrationCardActions = (p: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
}) => {
  if (p.item.effectiveStatus === "disconnected") {
    return (
      <button
        type="button"
        data-slot="integrations-connect-btn"
        onClick={() => p.onConnect(p.item)}
        className={integrationsPrimaryBtnClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        <span>{p.labels.connectAction}</span>
      </button>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        data-slot="integrations-configure-btn"
        onClick={() => p.onConfigure(p.item)}
        className={integrationsSecondaryBtnClass}
      >
        <Settings2 className="size-3" aria-hidden="true" />
        <span>{p.labels.configureAction}</span>
      </button>
      <button
        type="button"
        data-slot="integrations-disconnect-btn"
        onClick={() => p.onDisconnect(p.item)}
        className={integrationsDangerBtnClass}
      >
        <Check className="size-3" aria-hidden="true" />
        <span>{p.labels.disconnectAction}</span>
      </button>
    </div>
  );
};

const IntegrationAppRow = (p: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}) => (
  <article
    data-slot="integrations-card"
    data-integration-id={p.item.id}
    data-connection-status={p.item.effectiveStatus}
    className={integrationsCardClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span
        className={integrationsToneVariants({ tone: p.item.tone ?? "primary" })}
        aria-hidden="true"
      >
        {p.item.icon ?? getIntegrationMonogram(p.item)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="m-0 truncate text-[12.5px] font-semibold text-foreground">
            {p.item.name}
          </h3>
          {p.item.effectiveStatus !== "disconnected" && (
            <span className={integrationsStatusBadgeVariants({ status: p.item.effectiveStatus })}>
              {getIntegrationStatusLabel(p.item.effectiveStatus, p.labels)}
            </span>
          )}
          <IntegrationDocsInline item={p.item} labels={p.labels} onOpenDocs={p.onOpenDocs} />
        </div>
        <p className="m-0 mt-0.5 truncate text-[11.5px] text-muted-foreground">
          {p.item.accountHint && p.item.effectiveStatus !== "disconnected"
            ? `${p.item.accountHint} · ${p.item.description}`
            : p.item.description}
        </p>
      </div>
    </div>
    <IntegrationCardActions
      item={p.item}
      labels={p.labels}
      onConnect={p.onConnect}
      onConfigure={p.onConfigure}
      onDisconnect={p.onDisconnect}
    />
  </article>
);

const groupByCategory = (items: readonly ResolvedIntegrationItem[]) => {
  const map = new Map<string, { label: string; items: ResolvedIntegrationItem[] }>();
  for (const item of items) {
    const existing = map.get(item.categoryId);
    if (existing) existing.items.push(item);
    else map.set(item.categoryId, { label: item.categoryLabel, items: [item] });
  }
  return [...map.entries()];
};

interface IntegrationsGridProps {
  items: readonly ResolvedIntegrationItem[];
  grouped?: boolean;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
  onResetFilters: () => void;
}

const IntegrationsFilteredEmpty = (p: {
  labels: IntegrationsScreenLabels;
  onResetFilters: () => void;
}) => (
  <div className="mx-auto w-full max-w-[820px] px-6 py-4 @[720px]:px-8">
    <div
      data-slot="integrations-filtered-empty"
      className="box-border flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/25 px-4 py-12 text-center"
    >
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
        <SearchX className="size-5" aria-hidden="true" />
      </span>
      <p className="m-0 text-[13px] font-semibold text-foreground">{p.labels.filteredEmptyTitle}</p>
      <p className="m-0 max-w-sm text-[12px] text-muted-foreground">
        {p.labels.filteredEmptyDescription}
      </p>
      <button type="button" onClick={p.onResetFilters} className={integrationsSecondaryBtnClass}>
        {p.labels.resetFiltersAction}
      </button>
    </div>
  </div>
);

const IntegrationsGrid = (p: IntegrationsGridProps) => {
  if (p.items.length === 0) {
    return <IntegrationsFilteredEmpty labels={p.labels} onResetFilters={p.onResetFilters} />;
  }
  const sections = p.grouped
    ? groupByCategory(p.items)
    : ([["filtered", { label: "", items: [...p.items] }]] as const);

  return (
    <div
      data-slot="integrations-grid"
      className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-6 pt-2 pb-8 @[720px]:px-8"
    >
      {sections.map(([groupId, group]) => (
        <section key={groupId} className="flex flex-col gap-2">
          {group.label && (
            <h2 className="m-0 px-2.5 text-[12px] font-semibold text-foreground">{group.label}</h2>
          )}
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 @[640px]:grid-cols-2">
            {group.items.map((item) => (
              <IntegrationAppRow
                key={item.id}
                item={item}
                labels={p.labels}
                onConnect={p.onConnect}
                onConfigure={p.onConfigure}
                onDisconnect={p.onDisconnect}
                onOpenDocs={p.onOpenDocs}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
const computeNextConnectedIds = (
  items: readonly ResolvedIntegrationItem[],
  targetId: string,
  connected: boolean,
): string[] => {
  const next = new Set(
    items.filter((item) => item.effectiveStatus !== "disconnected").map((item) => item.id),
  );
  if (connected) next.add(targetId);
  else next.delete(targetId);
  return [...next];
};

const useIntegrationsConnectionActions = <TSource,>(
  props: IntegrationsScreenProps<TSource>,
  resolvedItems: readonly ResolvedIntegrationItem[],
  setOverrides: (
    updater: (
      prev: Readonly<Record<string, IntegrationConnectionStatus>>,
    ) => Readonly<Record<string, IntegrationConnectionStatus>>,
  ) => void,
) => {
  const handleConnect = useCallback(
    (item: IntegrationAppItem) => {
      if (props.connectedIds === undefined) {
        setOverrides((prev) =>
          Object.assign(Object.create(null), prev, { [item.id]: "connected" }),
        );
      }
      props.onConnectedIdsChange?.(computeNextConnectedIds(resolvedItems, item.id, true));
      props.onConnect?.(item);
    },
    [props, resolvedItems, setOverrides],
  );
  const handleDisconnect = useCallback(
    (item: IntegrationAppItem) => {
      if (props.connectedIds === undefined) {
        setOverrides((prev) =>
          Object.assign(Object.create(null), prev, { [item.id]: "disconnected" }),
        );
      }
      props.onConnectedIdsChange?.(computeNextConnectedIds(resolvedItems, item.id, false));
      props.onDisconnect?.(item);
    },
    [props, resolvedItems, setOverrides],
  );
  const handleConfigure = useCallback(
    (item: IntegrationAppItem) => {
      props.onConfigure?.(item);
    },
    [props],
  );
  return { handleConnect, handleDisconnect, handleConfigure };
};

const useIntegrationsDerivedLists = (
  model: IntegrationsScreenData,
  labels: IntegrationsScreenLabels,
  connectedIds: readonly string[] | undefined,
  overrides: Readonly<Record<string, IntegrationConnectionStatus>>,
  activeCategory: string,
  searchQuery: string,
) => {
  const allItems = useMemo(() => model.integrations ?? [], [model.integrations]);
  const resolvedItems = useMemo(
    () => resolveIntegrationItems(allItems, connectedIds, overrides),
    [allItems, connectedIds, overrides],
  );
  const visibleItems = useMemo(
    () => filterIntegrations(resolvedItems, activeCategory, searchQuery),
    [resolvedItems, activeCategory, searchQuery],
  );
  const categories = useMemo(
    () => deriveIntegrationCategories(allItems, model.categories, labels.categoryAllLabel),
    [allItems, model.categories, labels.categoryAllLabel],
  );
  const connectedCount = useMemo(
    () => resolvedItems.filter((item) => item.effectiveStatus !== "disconnected").length,
    [resolvedItems],
  );
  return { allItems, resolvedItems, visibleItems, categories, connectedCount };
};

const useIntegrationsState = <TSource,>(props: IntegrationsScreenProps<TSource>) => {
  const adapted = useAdaptedData<IntegrationsScreenData, TSource>(props);
  const model = useMemo<IntegrationsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<IntegrationsScreenLabels>(
    () => ({ ...DEFAULT_INTEGRATIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [overrides, setOverrides] = useState<Readonly<Record<string, IntegrationConnectionStatus>>>(
    () => buildInitialStatusOverrides(model.integrations ?? [], props.defaultConnectedIds),
  );
  const [activeCategory, setActiveCategory] = useIntegrationsControlledState(
    props.activeCategory,
    props.defaultActiveCategory ?? INTEGRATIONS_ALL_CATEGORY,
    props.onCategoryChange,
  );
  const [searchQuery, setSearchQuery] = useIntegrationsControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const lists = useIntegrationsDerivedLists(
    model,
    labels,
    props.connectedIds,
    overrides,
    activeCategory,
    searchQuery,
  );
  const actions = useIntegrationsConnectionActions(props, lists.resolvedItems, setOverrides);
  return {
    model,
    labels,
    ...lists,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    ...actions,
    resolvedStatus: resolveDataStatus(props.status, isIntegrationsDataEmpty(adapted)),
  };
};

const IntegrationsBody = <TSource,>({
  state,
  props,
}: {
  state: ReturnType<typeof useIntegrationsState<TSource>>;
  props: IntegrationsScreenProps<TSource>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={integrationsScrollClass}
  >
    <IntegrationsToolbar
      title={state.model.title}
      subtitle={state.model.subtitle}
      connectedCount={state.connectedCount}
      totalCount={state.allItems.length}
      searchQuery={state.searchQuery}
      categories={state.categories}
      activeCategory={state.activeCategory}
      allItems={state.allItems}
      labels={state.labels}
      formatValue={props.formatValue}
      onSearchChange={state.setSearchQuery}
      onCategoryChange={state.setActiveCategory}
    />
    <IntegrationsGrid
      items={state.visibleItems}
      grouped={state.activeCategory === INTEGRATIONS_ALL_CATEGORY && !state.searchQuery.trim()}
      labels={state.labels}
      onConnect={state.handleConnect}
      onConfigure={state.handleConfigure}
      onDisconnect={state.handleDisconnect}
      onOpenDocs={props.onOpenDocs}
      onResetFilters={() => {
        state.setActiveCategory(INTEGRATIONS_ALL_CATEGORY);
        state.setSearchQuery("");
      }}
    />
  </div>
);

export const IntegrationsScreen = <TSource = IntegrationsScreenData,>(
  props: IntegrationsScreenProps<TSource>,
) => {
  const s = useIntegrationsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripIntegrationsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="integrations-screen"
      className={cn(integrationsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <IntegrationsBody state={s} props={props} />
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
