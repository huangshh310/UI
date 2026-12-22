import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  IntegrationAppItem,
  IntegrationCategoryOption,
  IntegrationConnectionStatus,
  IntegrationsScreenBaseProps,
  IntegrationsScreenData,
  IntegrationsScreenLabels,
} from "./integrations-screen.types.js";

export const INTEGRATIONS_ALL_CATEGORY = "all";

export const DEFAULT_INTEGRATIONS_LABELS: IntegrationsScreenLabels = {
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

export interface ResolvedIntegrationItem extends IntegrationAppItem {
  effectiveStatus: IntegrationConnectionStatus;
}

export const isIntegrationsDataEmpty = (data?: IntegrationsScreenData): boolean => {
  if (!data) return true;
  return (data.integrations?.length ?? 0) === 0;
};

export const isSafeIntegrationDocsUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const formatIntegrationsNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const getIntegrationMonogram = (item: IntegrationAppItem): string => {
  if (item.monogram) return item.monogram.slice(0, 2).toUpperCase();
  const cleaned = item.name.trim();
  return cleaned ? cleaned.slice(0, 2).toUpperCase() : "AP";
};

export const getIntegrationStatusLabel = (
  status: IntegrationConnectionStatus,
  labels: IntegrationsScreenLabels,
): string => {
  if (status === "connected") return labels.statusConnected;
  if (status === "attention") return labels.statusAttention;
  return labels.statusDisconnected;
};

export const buildInitialStatusOverrides = (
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

export const resolveIntegrationItems = (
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

export const deriveIntegrationCategories = (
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

export const countIntegrationsByCategory = (
  items: readonly IntegrationAppItem[],
  categoryId: string,
): number => {
  if (categoryId === INTEGRATIONS_ALL_CATEGORY) return items.length;
  return items.filter((item) => item.categoryId === categoryId).length;
};

export const filterIntegrations = (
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

export const useIntegrationsControlledState = <T>(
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

export const stripIntegrationsProps = (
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
