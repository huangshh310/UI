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
  CheckCircle2,
  ExternalLink,
  Plug,
  Search,
  SearchX,
  Settings2,
  ShieldAlert,
  Unplug,
  X,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useMemo, useState } from "react";

export const integrationsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const integrationsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const integrationsStickyBarClass =
  "sticky top-0 z-(--ui-z-sticky) flex flex-col gap-3 border-b border-border bg-card px-4 py-4 @[640px]:px-6";

export const integrationsCategoryPillVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const integrationsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        disconnected: "bg-muted text-muted-foreground",
        attention: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { status: "disconnected" },
  },
);

export const integrationsToneVariants = cva(
  "inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        info: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        signal: "bg-info/12 text-info",
        neutral: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const integrationsCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors duration-(--ui-duration-fast) hover:shadow-xs";

export const integrationsPrimaryBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsSecondaryBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsDangerBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:border-destructive/40 hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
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
const IntegrationsSearchField = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: IntegrationsScreenLabels;
  onChange: (value: string) => void;
}) => (
  <div className="box-border flex h-9 min-w-52 flex-1 items-center gap-2 rounded-lg border border-border bg-background px-2.5 transition-colors duration-(--ui-duration-fast) focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20 @[680px]:max-w-72">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={labels.searchPlaceholder}
      aria-label={labels.searchAriaLabel}
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onChange("")}
        className="box-border inline-flex size-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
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

const IntegrationsCategoryPills = ({
  categories,
  activeCategory,
  allItems,
  labels,
  formatValue,
  onCategoryChange,
}: {
  categories: readonly IntegrationCategoryOption[];
  activeCategory: string;
  allItems: readonly IntegrationAppItem[];
  labels: IntegrationsScreenLabels;
  formatValue?: (value: number) => string;
  onCategoryChange: (categoryId: string) => void;
}) => (
  <fieldset
    data-slot="integrations-categories"
    className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
  >
    <legend className="sr-only">{labels.categoryGroupLabel}</legend>
    {categories.map((cat) => {
      const active = activeCategory === cat.id;
      const count = countIntegrationsByCategory(allItems, cat.id);
      return (
        <button
          key={cat.id}
          type="button"
          aria-pressed={active}
          onClick={() => onCategoryChange(cat.id)}
          className={integrationsCategoryPillVariants({ active })}
        >
          <span>{cat.label}</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {formatIntegrationsNumber(count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

const IntegrationsToolbar = (p: IntegrationsToolbarProps) => (
  <header data-slot="integrations-toolbar" className={integrationsStickyBarClass}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {p.title ?? p.labels.defaultTitle}
          </h2>
          <span
            data-slot="integrations-connected-count"
            className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-success"
          >
            <CheckCircle2 className="size-3" aria-hidden="true" />
            <span>
              {p.labels.connectedSummary(
                formatIntegrationsNumber(p.connectedCount, p.formatValue),
                formatIntegrationsNumber(p.totalCount, p.formatValue),
              )}
            </span>
          </span>
        </div>
        {p.subtitle && <p className="m-0 mt-1 text-xs text-muted-foreground">{p.subtitle}</p>}
      </div>
      <IntegrationsSearchField
        query={p.searchQuery}
        labels={p.labels}
        onChange={p.onSearchChange}
      />
    </div>
    <IntegrationsCategoryPills
      categories={p.categories}
      activeCategory={p.activeCategory}
      allItems={p.allItems}
      labels={p.labels}
      formatValue={p.formatValue}
      onCategoryChange={p.onCategoryChange}
    />
  </header>
);
const IntegrationDocsLink = ({
  item,
  labels,
  onOpenDocs,
}: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}) => {
  if (!item.docsUrl) return null;
  const safeUrl = isSafeIntegrationDocsUrl(item.docsUrl) ? item.docsUrl.trim() : undefined;
  if (!safeUrl) {
    return (
      <span
        data-slot="integrations-blocked-link"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-warning"
      >
        <ShieldAlert className="size-3.5" aria-hidden="true" />
        <span>{labels.blockedDocsNotice}</span>
      </span>
    );
  }
  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-slot="integrations-docs-link"
      onClick={() => onOpenDocs?.(item, safeUrl)}
      className="inline-flex items-center gap-1 rounded text-xs font-medium text-info no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span>{item.docsLabel ?? labels.docsLinkLabel}</span>
      <ExternalLink className="size-3" aria-hidden="true" />
    </a>
  );
};

const IntegrationCardActions = ({
  item,
  labels,
  onConnect,
  onConfigure,
  onDisconnect,
}: {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
}) => {
  if (item.effectiveStatus === "disconnected") {
    return (
      <button
        type="button"
        data-slot="integrations-connect-btn"
        onClick={() => onConnect(item)}
        className={integrationsPrimaryBtnClass}
      >
        <Plug className="size-3.5" aria-hidden="true" />
        <span>{labels.connectAction}</span>
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        data-slot="integrations-configure-btn"
        onClick={() => onConfigure(item)}
        className={integrationsSecondaryBtnClass}
      >
        <Settings2 className="size-3.5" aria-hidden="true" />
        <span>{labels.configureAction}</span>
      </button>
      <button
        type="button"
        data-slot="integrations-disconnect-btn"
        onClick={() => onDisconnect(item)}
        className={integrationsDangerBtnClass}
      >
        <Unplug className="size-3.5" aria-hidden="true" />
        <span>{labels.disconnectAction}</span>
      </button>
    </div>
  );
};

interface IntegrationAppCardProps {
  item: ResolvedIntegrationItem;
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
}

const IntegrationAppCard = (p: IntegrationAppCardProps) => (
  <article
    data-slot="integrations-card"
    data-integration-id={p.item.id}
    data-connection-status={p.item.effectiveStatus}
    className={integrationsCardClass}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={integrationsToneVariants({ tone: p.item.tone ?? "primary" })}
          aria-hidden="true"
        >
          {p.item.icon ?? getIntegrationMonogram(p.item)}
        </span>
        <div className="min-w-0">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{p.item.name}</h2>
          <span className="mt-0.5 inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
            {p.item.categoryLabel}
          </span>
        </div>
      </div>
      <span className={integrationsStatusBadgeVariants({ status: p.item.effectiveStatus })}>
        {getIntegrationStatusLabel(p.item.effectiveStatus, p.labels)}
      </span>
    </div>
    <p className="m-0 line-clamp-2 text-xs text-muted-foreground">{p.item.description}</p>
    {p.item.accountHint && p.item.effectiveStatus !== "disconnected" && (
      <p className="m-0 truncate font-mono text-[11px] text-muted-foreground">
        {p.item.accountHint}
      </p>
    )}
    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
      <IntegrationDocsLink item={p.item} labels={p.labels} onOpenDocs={p.onOpenDocs} />
      <IntegrationCardActions
        item={p.item}
        labels={p.labels}
        onConnect={p.onConnect}
        onConfigure={p.onConfigure}
        onDisconnect={p.onDisconnect}
      />
    </div>
  </article>
);

interface IntegrationsGridProps {
  items: readonly ResolvedIntegrationItem[];
  labels: IntegrationsScreenLabels;
  onConnect: (item: IntegrationAppItem) => void;
  onConfigure: (item: IntegrationAppItem) => void;
  onDisconnect: (item: IntegrationAppItem) => void;
  onOpenDocs?: (item: IntegrationAppItem, url: string) => void;
  onResetFilters: () => void;
}

const IntegrationsGrid = (p: IntegrationsGridProps) => {
  if (p.items.length === 0) {
    return (
      <div className="p-4 @[640px]:p-6">
        <div
          data-slot="integrations-filtered-empty"
          className="box-border flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-12 text-center"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <SearchX className="size-5" aria-hidden="true" />
          </span>
          <p className="m-0 text-sm font-semibold text-foreground">{p.labels.filteredEmptyTitle}</p>
          <p className="m-0 max-w-sm text-xs text-muted-foreground">
            {p.labels.filteredEmptyDescription}
          </p>
          <button
            type="button"
            onClick={p.onResetFilters}
            className={integrationsSecondaryBtnClass}
          >
            {p.labels.resetFiltersAction}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="integrations-grid"
      className="grid grid-cols-1 gap-3.5 p-4 @[560px]:grid-cols-2 @[640px]:p-6 @[920px]:grid-cols-3"
    >
      {p.items.map((item) => (
        <IntegrationAppCard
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
