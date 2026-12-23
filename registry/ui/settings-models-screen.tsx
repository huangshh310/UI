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
import { Plus, ShieldOff, Trash2 } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsModelsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsModelsNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsModelsRegionPillVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsModelsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-muted shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsModelsSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsModelsBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] leading-none font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsModelsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsModelsCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsModelsInputClass =
  "box-border h-8 w-full min-w-0 rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const settingsModelsSelectClass =
  "box-border h-8 w-full min-w-0 cursor-pointer rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const settingsModelsPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsModelsSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsModelsDangerGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export type SettingsModelsCapability = "chat" | "image" | "vision" | "embedding" | "audio";

export type SettingsModelsKeyStatus = "active" | "revoked";

export interface SettingsModelsNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsModelsDefaults {
  chatModelId: string;
  imageModelId: string;
}

export interface SettingsModelsRegionGroup {
  id: string;
  name: string;
  complianceTag?: string;
  description?: string;
}

export interface SettingsModelsCatalogItem {
  id: string;
  name: string;
  provider: string;
  regionId: string;
  capability: SettingsModelsCapability;
  contextWindow?: string;
  description?: string;
  latencyHint?: string;
  enabled: boolean;
  badge?: string;
}

export interface SettingsModelsEndpointItem {
  id: string;
  name: string;
  baseUrl: string;
  modelId: string;
  regionLabel?: string;
  statusLabel?: string;
  updatedAt?: string;
}

export interface SettingsModelsAddEndpointPayload {
  name: string;
  baseUrl: string;
  modelId: string;
  regionLabel?: string;
}

export interface SettingsModelsApiKeyItem {
  id: string;
  name: string;
  provider: string;
  maskedKey: string;
  createdAt?: string;
  lastUsedAt?: string;
  status?: SettingsModelsKeyStatus;
}

export interface SettingsModelsAddApiKeyPayload {
  name: string;
  provider: string;
  secret: string;
}

export interface SettingsModelsScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsModelsNavSection[];
  activeSettingsSection?: string;
  defaults?: SettingsModelsDefaults;
  regions?: readonly SettingsModelsRegionGroup[];
  models?: readonly SettingsModelsCatalogItem[];
  endpoints?: readonly SettingsModelsEndpointItem[];
  apiKeys?: readonly SettingsModelsApiKeyItem[];
}

export interface SettingsModelsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  defaultsSectionTitle: string;
  defaultsSectionDescription: string;
  defaultChatModelLabel: string;
  defaultImageModelLabel: string;
  catalogSectionTitle: string;
  catalogSectionDescription: string;
  regionFilterLabel: string;
  regionFilterAll: string;
  regionEnabledSummary: (enabled: string, total: string) => string;
  modelToggleAriaLabel: (name: string) => string;
  modelEnabledLabel: string;
  modelDisabledLabel: string;
  capabilityChat: string;
  capabilityImage: string;
  capabilityVision: string;
  capabilityEmbedding: string;
  capabilityAudio: string;
  fallbackRegionName: string;
  endpointsSectionTitle: string;
  endpointsSectionDescription: string;
  addEndpointAction: string;
  endpointNameLabel: string;
  endpointNamePlaceholder: string;
  endpointBaseUrlLabel: string;
  endpointBaseUrlPlaceholder: string;
  endpointModelIdLabel: string;
  endpointModelIdPlaceholder: string;
  endpointRegionLabel: string;
  endpointRegionPlaceholder: string;
  endpointInvalidUrlError: string;
  endpointSubmitAction: string;
  removeEndpointAction: string;
  removeEndpointAriaLabel: (name: string) => string;
  endpointsEmpty: string;
  apiKeysSectionTitle: string;
  apiKeysSectionDescription: string;
  addApiKeyAction: string;
  apiKeyNameLabel: string;
  apiKeyNamePlaceholder: string;
  apiKeyProviderLabel: string;
  apiKeyProviderPlaceholder: string;
  apiKeySecretLabel: string;
  apiKeySecretPlaceholder: string;
  apiKeySubmitAction: string;
  revokeApiKeyAction: string;
  revokeApiKeyAriaLabel: (name: string) => string;
  apiKeyStatusActive: string;
  apiKeyStatusRevoked: string;
  apiKeyLastUsedPrefix: (time: string) => string;
  apiKeysEmpty: string;
  cancelAction: string;
}

export interface SettingsModelsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  defaults?: SettingsModelsDefaults;
  defaultDefaults?: SettingsModelsDefaults;
  onChangeDefaults?: (defaults: SettingsModelsDefaults) => void;
  onToggleModel?: (modelId: string, enabled: boolean) => void;
  onAddEndpoint?: (payload: SettingsModelsAddEndpointPayload) => void;
  onRemoveEndpoint?: (endpointId: string) => void;
  onAddApiKey?: (payload: SettingsModelsAddApiKeyPayload) => void;
  onRevokeApiKey?: (keyId: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsModelsScreenLabels>;
}

export type SettingsModelsScreenProps<TSource = SettingsModelsScreenData> =
  SettingsModelsScreenBaseProps & DataSourceProps<SettingsModelsScreenData, TSource>;
const DEFAULT_SETTINGS_MODELS_LABELS: SettingsModelsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "模型配置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  defaultsSectionTitle: "默认模型配置",
  defaultsSectionDescription: "指定工作区新建对话与图像生成任务默认调用的基础模型。",
  defaultChatModelLabel: "默认对话模型",
  defaultImageModelLabel: "默认图像模型",
  catalogSectionTitle: "按托管地区管理模型清单",
  catalogSectionDescription: "按合规托管区域查看可用供应商模型，并逐项控制工作区启用状态。",
  regionFilterLabel: "按托管地区筛选模型",
  regionFilterAll: "全部地区",
  regionEnabledSummary: (enabled, total) => `已启用 ${enabled} / ${total}`,
  modelToggleAriaLabel: (name) => `切换模型 ${name} 启用状态`,
  modelEnabledLabel: "已启用",
  modelDisabledLabel: "已停用",
  capabilityChat: "对话推理",
  capabilityImage: "图像生成",
  capabilityVision: "多模态视觉",
  capabilityEmbedding: "向量检索",
  capabilityAudio: "语音交互",
  fallbackRegionName: "其他托管节点",
  endpointsSectionTitle: "自定义推理端点",
  endpointsSectionDescription: "接入私有部署或专属推理网关，统一走工作区权限与审计策略。",
  addEndpointAction: "新增端点",
  endpointNameLabel: "端点名称",
  endpointNamePlaceholder: "例如：华东私有推理集群",
  endpointBaseUrlLabel: "接口基础地址",
  endpointBaseUrlPlaceholder: "https://gateway.internal.example/v1",
  endpointModelIdLabel: "目标模型标识",
  endpointModelIdPlaceholder: "例如：nova-4-private",
  endpointRegionLabel: "托管地区说明（可选）",
  endpointRegionPlaceholder: "例如：国内合规节点",
  endpointInvalidUrlError: "请输入有效的 http 或 https 接口地址。",
  endpointSubmitAction: "保存端点",
  removeEndpointAction: "删除",
  removeEndpointAriaLabel: (name) => `删除自定义端点 ${name}`,
  endpointsEmpty: "当前尚未配置自定义推理端点。",
  apiKeysSectionTitle: "自有 API Key 密钥管理",
  apiKeysSectionDescription: "托管自购推理凭据，列表仅脱敏展示前后缀，支持随时吊销。",
  addApiKeyAction: "新增密钥",
  apiKeyNameLabel: "密钥备注名",
  apiKeyNamePlaceholder: "例如：生产环境主密钥",
  apiKeyProviderLabel: "所属供应商",
  apiKeyProviderPlaceholder: "例如：Nova Cloud",
  apiKeySecretLabel: "密钥内容",
  apiKeySecretPlaceholder: "粘贴完整 API Key",
  apiKeySubmitAction: "添加密钥",
  revokeApiKeyAction: "吊销",
  revokeApiKeyAriaLabel: (name) => `吊销 API Key ${name}`,
  apiKeyStatusActive: "生效中",
  apiKeyStatusRevoked: "已吊销",
  apiKeyLastUsedPrefix: (time) => `最近调用：${time}`,
  apiKeysEmpty: "当前尚未添加自有 API Key。",
  cancelAction: "取消",
};

const isSettingsModelsDataEmpty = (data?: SettingsModelsScreenData): boolean => {
  if (!data) return true;
  const collections = [data.models, data.endpoints, data.apiKeys];
  return !collections.some((list) => Boolean(list && list.length > 0)) && !data.defaults;
};

const formatSettingsModelsNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isSafeSettingsModelsUrl = (url: string): boolean => {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 512) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const maskSettingsModelsSecret = (secret: string): string => {
  const trimmed = secret.trim();
  if (trimmed.length <= 6) return `••••${trimmed.slice(-2)}`;
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
};

const resolveSettingsModelsCapabilityLabel = (
  capability: SettingsModelsCapability,
  labels: SettingsModelsScreenLabels,
): string => {
  if (capability === "image") return labels.capabilityImage;
  if (capability === "vision") return labels.capabilityVision;
  if (capability === "embedding") return labels.capabilityEmbedding;
  if (capability === "audio") return labels.capabilityAudio;
  return labels.capabilityChat;
};

const resolveFallbackModelId = (
  models: readonly SettingsModelsCatalogItem[],
  isImage: boolean,
): string => {
  const matched = models.find((item) =>
    isImage ? item.capability === "image" : item.capability !== "image",
  );
  return matched?.id ?? models[0]?.id ?? "";
};

const resolveSettingsModelsInitialSection = (
  preferred: string | undefined,
  model: SettingsModelsScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

const resolveSettingsModelsDefaults = (
  preferred: SettingsModelsDefaults | undefined,
  model: SettingsModelsScreenData,
): SettingsModelsDefaults => {
  const all = model.models ?? [];
  return {
    chatModelId:
      preferred?.chatModelId ?? model.defaults?.chatModelId ?? resolveFallbackModelId(all, false),
    imageModelId:
      preferred?.imageModelId ?? model.defaults?.imageModelId ?? resolveFallbackModelId(all, true),
  };
};

interface SettingsModelsRegionBucket {
  region: SettingsModelsRegionGroup;
  models: readonly SettingsModelsCatalogItem[];
}

const groupSettingsModelsByRegion = (
  models: readonly SettingsModelsCatalogItem[],
  regions: readonly SettingsModelsRegionGroup[],
  fallbackName: string,
): readonly SettingsModelsRegionBucket[] => {
  const regionMap = new Map<string, SettingsModelsRegionGroup>();
  for (const region of regions) regionMap.set(region.id, region);
  const buckets = new Map<string, SettingsModelsCatalogItem[]>();
  const order: string[] = [];

  for (const region of regions) {
    order.push(region.id);
    buckets.set(region.id, []);
  }
  for (const item of models) {
    const bucket = buckets.get(item.regionId);
    if (bucket) {
      bucket.push(item);
    } else {
      order.push(item.regionId);
      buckets.set(item.regionId, [item]);
    }
  }
  return order
    .map((id) => ({
      region: regionMap.get(id) ?? { id, name: fallbackName },
      models: buckets.get(id) ?? [],
    }))
    .filter((entry) => entry.models.length > 0);
};

interface SettingsModelsNavGroup {
  group: string;
  items: readonly SettingsModelsNavSection[];
}

const groupSettingsModelsSections = (
  sections: readonly SettingsModelsNavSection[],
): readonly SettingsModelsNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsModelsNavSection[]>();
  for (const section of sections) {
    const key = section.group ?? "";
    const existing = buckets.get(key);
    if (existing) {
      existing.push(section);
    } else {
      order.push(key);
      buckets.set(key, [section]);
    }
  }
  return order.map((group) => ({ group, items: buckets.get(group) ?? [] }));
};

const useSettingsModelsControlledState = <T,>(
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

const stripSettingsModelsProps = (
  props: SettingsModelsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeSettingsSection: _ass,
    defaultActiveSettingsSection: _dass,
    onSelectSettingsSection: _osss,
    defaults: _df,
    defaultDefaults: _ddf,
    onChangeDefaults: _ocd,
    onToggleModel: _otm,
    onAddEndpoint: _oae,
    onRemoveEndpoint: _ore,
    onAddApiKey: _oak,
    onRevokeApiKey: _ork,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface SettingsModelsSidebarProps {
  heading?: string;
  sections: readonly SettingsModelsNavSection[];
  activeSectionId: string;
  labels: SettingsModelsScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsModelsNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsModelsNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsModelsNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-muted-foreground tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsModelsSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsModelsSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsModelsSections(sections);

  return (
    <div
      data-slot="settings-models-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/30 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsModelsNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

interface SettingsModelsHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsModelsScreenLabels;
}

const SettingsModelsHeader = ({ title, subtitle, labels }: SettingsModelsHeaderProps) => (
  <header
    data-slot="settings-models-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const ModelsDefaultSelectField = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly SettingsModelsCatalogItem[];
  onChange: (nextId: string) => void;
}) => {
  const fieldId = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <label htmlFor={fieldId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${settingsModelsSelectClass} @[480px]:w-64`}
      >
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} · {item.provider}
          </option>
        ))}
      </select>
    </div>
  );
};

interface SettingsModelsDefaultsSectionProps {
  models: readonly SettingsModelsCatalogItem[];
  defaults: SettingsModelsDefaults;
  labels: SettingsModelsScreenLabels;
  onChangeDefaults: (next: SettingsModelsDefaults) => void;
}

const SettingsModelsDefaultsSection = ({
  models,
  defaults,
  labels,
  onChangeDefaults,
}: SettingsModelsDefaultsSectionProps) => {
  const chatCandidates = models.filter((item) => item.capability !== "image");
  const imageCandidates = models.filter((item) => item.capability === "image");

  return (
    <section data-slot="settings-models-defaults-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.defaultsSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.defaultsSectionDescription}</p>
      </div>
      <div className={settingsModelsCardClass}>
        <fieldset className="m-0 flex flex-col divide-y divide-border/50 border-0 p-0">
          <ModelsDefaultSelectField
            label={labels.defaultChatModelLabel}
            value={defaults.chatModelId}
            options={chatCandidates.length > 0 ? chatCandidates : models}
            onChange={(chatModelId) => onChangeDefaults({ ...defaults, chatModelId })}
          />
          <ModelsDefaultSelectField
            label={labels.defaultImageModelLabel}
            value={defaults.imageModelId}
            options={imageCandidates.length > 0 ? imageCandidates : models}
            onChange={(imageModelId) => onChangeDefaults({ ...defaults, imageModelId })}
          />
        </fieldset>
      </div>
    </section>
  );
};

const ModelsCatalogItemRow = ({
  item,
  labels,
  onToggle,
}: {
  item: SettingsModelsCatalogItem;
  labels: SettingsModelsScreenLabels;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-models-catalog-item"
    data-model-id={item.id}
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-foreground">{item.name}</span>
        <span className={settingsModelsBadgeVariants({ tone: "muted" })}>{item.provider}</span>
        <span className={settingsModelsBadgeVariants({ tone: "muted" })}>
          {resolveSettingsModelsCapabilityLabel(item.capability, labels)}
        </span>
        {item.badge && (
          <span className={settingsModelsBadgeVariants({ tone: "success" })}>{item.badge}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        {item.description && <span>{item.description}</span>}
        {item.contextWindow && <span className="font-mono tabular-nums">{item.contextWindow}</span>}
        {item.latencyHint && <span className="font-mono tabular-nums">{item.latencyHint}</span>}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className="text-[11px] text-muted-foreground">
        {item.enabled ? labels.modelEnabledLabel : labels.modelDisabledLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={item.enabled}
        aria-label={labels.modelToggleAriaLabel(item.name)}
        onClick={onToggle}
        className={settingsModelsSwitchTrackVariants({ checked: item.enabled })}
      >
        <span className={settingsModelsSwitchThumbVariants({ checked: item.enabled })} />
      </button>
    </div>
  </li>
);

const ModelsRegionGroupHeader = (props: {
  bucket: SettingsModelsRegionBucket;
  enabledCount: number;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-1 border-b border-border/50 bg-secondary/45 px-4 py-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="m-0 text-xs font-semibold text-foreground">{props.bucket.region.name}</h3>
        {props.bucket.region.complianceTag && (
          <span className={settingsModelsBadgeVariants({ tone: "success" })}>
            {props.bucket.region.complianceTag}
          </span>
        )}
      </div>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {props.labels.regionEnabledSummary(
          formatSettingsModelsNumber(props.enabledCount, props.formatValue),
          formatSettingsModelsNumber(props.bucket.models.length, props.formatValue),
        )}
      </span>
    </div>
    {props.bucket.region.description && (
      <p className="m-0 text-[11px] text-muted-foreground">{props.bucket.region.description}</p>
    )}
  </div>
);

const ModelsRegionGroupBlock = (props: {
  bucket: SettingsModelsRegionBucket;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
  onToggleModel: (modelId: string, enabled: boolean) => void;
}) => (
  <div
    data-slot="settings-models-region-group"
    data-region-id={props.bucket.region.id}
    className={settingsModelsCardClass}
  >
    <ModelsRegionGroupHeader
      bucket={props.bucket}
      enabledCount={props.bucket.models.filter((item) => item.enabled).length}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {props.bucket.models.map((item) => (
        <ModelsCatalogItemRow
          key={item.id}
          item={item}
          labels={props.labels}
          onToggle={() => props.onToggleModel(item.id, !item.enabled)}
        />
      ))}
    </ul>
  </div>
);

const ModelsRegionFilterBar = (props: {
  buckets: readonly SettingsModelsRegionBucket[];
  activeRegionId: string;
  labels: SettingsModelsScreenLabels;
  onSelectRegion: (regionId: string) => void;
}) => (
  <fieldset
    aria-label={props.labels.regionFilterLabel}
    className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
  >
    <button
      type="button"
      aria-pressed={props.activeRegionId === "all"}
      onClick={() => props.onSelectRegion("all")}
      className={settingsModelsRegionPillVariants({ active: props.activeRegionId === "all" })}
    >
      {props.labels.regionFilterAll}
    </button>
    {props.buckets.map((bucket) => (
      <button
        key={bucket.region.id}
        type="button"
        aria-pressed={props.activeRegionId === bucket.region.id}
        onClick={() => props.onSelectRegion(bucket.region.id)}
        className={settingsModelsRegionPillVariants({
          active: props.activeRegionId === bucket.region.id,
        })}
      >
        {bucket.region.name}
      </button>
    ))}
  </fieldset>
);

interface SettingsModelsCatalogSectionProps {
  buckets: readonly SettingsModelsRegionBucket[];
  activeRegionId: string;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
  onSelectRegion: (regionId: string) => void;
  onToggleModel: (modelId: string, enabled: boolean) => void;
}

const SettingsModelsCatalogSection = ({
  buckets,
  activeRegionId,
  labels,
  formatValue,
  onSelectRegion,
  onToggleModel,
}: SettingsModelsCatalogSectionProps) => {
  if (buckets.length === 0) return null;
  const visibleBuckets =
    activeRegionId === "all"
      ? buckets
      : buckets.filter((bucket) => bucket.region.id === activeRegionId);

  return (
    <section data-slot="settings-models-catalog-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">
            {labels.catalogSectionTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.catalogSectionDescription}</p>
        </div>
        <ModelsRegionFilterBar
          buckets={buckets}
          activeRegionId={activeRegionId}
          labels={labels}
          onSelectRegion={onSelectRegion}
        />
      </div>
      <div className="flex flex-col gap-3">
        {visibleBuckets.map((bucket) => (
          <ModelsRegionGroupBlock
            key={bucket.region.id}
            bucket={bucket}
            labels={labels}
            formatValue={formatValue}
            onToggleModel={onToggleModel}
          />
        ))}
      </div>
    </section>
  );
};
const EndpointTextField = ({
  label,
  value,
  placeholder,
  type = "text",
  mono = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: "text" | "url";
  mono?: boolean;
  onChange: (value: string) => void;
}) => {
  const fieldId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={fieldId}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={mono ? `${settingsModelsInputClass} font-mono` : settingsModelsInputClass}
      />
    </div>
  );
};

interface EndpointFormDraft {
  name: string;
  baseUrl: string;
  modelId: string;
  regionLabel: string;
}

const EMPTY_ENDPOINT_DRAFT: EndpointFormDraft = {
  name: "",
  baseUrl: "",
  modelId: "",
  regionLabel: "",
};

const ModelsEndpointFormFields = ({
  draft,
  labels,
  onPatch,
}: {
  draft: EndpointFormDraft;
  labels: SettingsModelsScreenLabels;
  onPatch: (patch: Partial<EndpointFormDraft>) => void;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2">
    <EndpointTextField
      label={labels.endpointNameLabel}
      value={draft.name}
      placeholder={labels.endpointNamePlaceholder}
      onChange={(name) => onPatch({ name })}
    />
    <EndpointTextField
      label={labels.endpointModelIdLabel}
      value={draft.modelId}
      placeholder={labels.endpointModelIdPlaceholder}
      onChange={(modelId) => onPatch({ modelId })}
    />
    <EndpointTextField
      label={labels.endpointBaseUrlLabel}
      value={draft.baseUrl}
      placeholder={labels.endpointBaseUrlPlaceholder}
      type="url"
      mono
      onChange={(baseUrl) => onPatch({ baseUrl })}
    />
    <EndpointTextField
      label={labels.endpointRegionLabel}
      value={draft.regionLabel}
      placeholder={labels.endpointRegionPlaceholder}
      onChange={(regionLabel) => onPatch({ regionLabel })}
    />
  </div>
);

interface ModelsEndpointFormProps {
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: (payload: SettingsModelsAddEndpointPayload) => void;
}

const ModelsEndpointFormFooter = ({
  disabled,
  labels,
  onCancel,
  onSubmit,
}: {
  disabled: boolean;
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button
      type="button"
      onClick={onCancel}
      className={`${settingsModelsSecondaryBtnClass} h-8 px-3`}
    >
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={disabled}
      data-slot="settings-models-endpoint-submit"
      onClick={onSubmit}
      className={settingsModelsPrimaryBtnClass}
    >
      {labels.endpointSubmitAction}
    </button>
  </div>
);

const ModelsEndpointForm = ({ labels, onCancel, onSubmit }: ModelsEndpointFormProps) => {
  const [draft, setDraft] = useState<EndpointFormDraft>(EMPTY_ENDPOINT_DRAFT);
  const [error, setError] = useState("");
  const canSubmit = Boolean(draft.name.trim() && draft.baseUrl.trim() && draft.modelId.trim());

  const patchDraft = (patch: Partial<EndpointFormDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    if (patch.baseUrl !== undefined && error) setError("");
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (!isSafeSettingsModelsUrl(draft.baseUrl)) {
      setError(labels.endpointInvalidUrlError);
      return;
    }
    onSubmit({
      name: draft.name.trim(),
      baseUrl: draft.baseUrl.trim(),
      modelId: draft.modelId.trim(),
      regionLabel: draft.regionLabel.trim() || undefined,
    });
    setDraft(EMPTY_ENDPOINT_DRAFT);
    setError("");
  };

  return (
    <fieldset
      data-slot="settings-models-endpoint-form"
      className="m-0 flex flex-col gap-3 border-0 border-b border-border/50 bg-secondary/45 px-4 py-3.5"
    >
      <ModelsEndpointFormFields draft={draft} labels={labels} onPatch={patchDraft} />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
      <ModelsEndpointFormFooter
        disabled={!canSubmit}
        labels={labels}
        onCancel={onCancel}
        onSubmit={handleSubmit}
      />
    </fieldset>
  );
};
const ModelsEndpointRow = ({
  endpoint,
  labels,
  onRemove,
}: {
  endpoint: SettingsModelsEndpointItem;
  labels: SettingsModelsScreenLabels;
  onRemove: () => void;
}) => (
  <li
    data-slot="settings-models-endpoint-row"
    data-endpoint-id={endpoint.id}
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-foreground">{endpoint.name}</span>
        <span className={`${settingsModelsBadgeVariants({ tone: "muted" })} font-mono`}>
          {endpoint.modelId}
        </span>
        {endpoint.regionLabel && (
          <span className={settingsModelsBadgeVariants({ tone: "muted" })}>
            {endpoint.regionLabel}
          </span>
        )}
        {endpoint.statusLabel && (
          <span className={settingsModelsBadgeVariants({ tone: "success" })}>
            {endpoint.statusLabel}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        <code className="break-all font-mono text-foreground">{endpoint.baseUrl}</code>
        {endpoint.updatedAt && <span className="font-mono tabular-nums">{endpoint.updatedAt}</span>}
      </div>
    </div>
    <button
      type="button"
      aria-label={labels.removeEndpointAriaLabel(endpoint.name)}
      onClick={onRemove}
      className={settingsModelsDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.removeEndpointAction}
    </button>
  </li>
);

const EndpointsSectionHeader = ({
  labels,
  onToggleAdd,
}: {
  labels: SettingsModelsScreenLabels;
  onToggleAdd: () => void;
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.endpointsSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.endpointsSectionDescription}</p>
    </div>
    <button
      type="button"
      data-slot="settings-models-add-endpoint-trigger"
      onClick={onToggleAdd}
      className={settingsModelsSecondaryBtnClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.addEndpointAction}
    </button>
  </div>
);

interface SettingsModelsEndpointsSectionProps {
  endpoints: readonly SettingsModelsEndpointItem[];
  labels: SettingsModelsScreenLabels;
  onAddEndpoint: (payload: SettingsModelsAddEndpointPayload) => void;
  onRemoveEndpoint: (endpointId: string) => void;
}

const SettingsModelsEndpointsSection = ({
  endpoints,
  labels,
  onAddEndpoint,
  onRemoveEndpoint,
}: SettingsModelsEndpointsSectionProps) => {
  const [adding, setAdding] = useState(false);

  const handleSubmit = (payload: SettingsModelsAddEndpointPayload) => {
    onAddEndpoint(payload);
    setAdding(false);
  };

  return (
    <section
      data-slot="settings-models-endpoints-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <EndpointsSectionHeader labels={labels} onToggleAdd={() => setAdding((prev) => !prev)} />
      <div className={settingsModelsCardClass}>
        {adding && (
          <ModelsEndpointForm
            labels={labels}
            onCancel={() => setAdding(false)}
            onSubmit={handleSubmit}
          />
        )}
        {endpoints.length === 0 ? (
          <div className="p-4">
            <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-3.5 text-center text-xs text-muted-foreground">
              {labels.endpointsEmpty}
            </p>
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
            {endpoints.map((endpoint) => (
              <ModelsEndpointRow
                key={endpoint.id}
                endpoint={endpoint}
                labels={labels}
                onRemove={() => onRemoveEndpoint(endpoint.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
const ApiKeyTextField = ({
  label,
  value,
  placeholder,
  type = "text",
  mono = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: "text" | "password";
  mono?: boolean;
  onChange: (value: string) => void;
}) => {
  const fieldId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={fieldId}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={mono ? `${settingsModelsInputClass} font-mono` : settingsModelsInputClass}
      />
    </div>
  );
};

const ModelsApiKeyFormFooter = ({
  disabled,
  labels,
  onCancel,
  onSubmit,
}: {
  disabled: boolean;
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button
      type="button"
      onClick={onCancel}
      className={`${settingsModelsSecondaryBtnClass} h-8 px-3`}
    >
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={disabled}
      data-slot="settings-models-apikey-submit"
      onClick={onSubmit}
      className={settingsModelsPrimaryBtnClass}
    >
      {labels.apiKeySubmitAction}
    </button>
  </div>
);

interface ModelsApiKeyFormProps {
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: (payload: SettingsModelsAddApiKeyPayload) => void;
}

const ModelsApiKeyForm = ({ labels, onCancel, onSubmit }: ModelsApiKeyFormProps) => {
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("");
  const [secret, setSecret] = useState("");
  const canSubmit = Boolean(name.trim() && provider.trim() && secret.trim());

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({ name: name.trim(), provider: provider.trim(), secret: secret.trim() });
    setName("");
    setProvider("");
    setSecret("");
  };

  return (
    <fieldset
      data-slot="settings-models-apikey-form"
      className="m-0 flex flex-col gap-3 border-0 border-b border-border/50 bg-secondary/45 px-4 py-3.5"
    >
      <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-3">
        <ApiKeyTextField
          label={labels.apiKeyNameLabel}
          value={name}
          placeholder={labels.apiKeyNamePlaceholder}
          onChange={setName}
        />
        <ApiKeyTextField
          label={labels.apiKeyProviderLabel}
          value={provider}
          placeholder={labels.apiKeyProviderPlaceholder}
          onChange={setProvider}
        />
        <ApiKeyTextField
          label={labels.apiKeySecretLabel}
          value={secret}
          placeholder={labels.apiKeySecretPlaceholder}
          type="password"
          mono
          onChange={setSecret}
        />
      </div>
      <ModelsApiKeyFormFooter
        disabled={!canSubmit}
        labels={labels}
        onCancel={onCancel}
        onSubmit={handleSubmit}
      />
    </fieldset>
  );
};

const ModelsApiKeyMeta = ({
  apiKey,
  labels,
}: {
  apiKey: SettingsModelsApiKeyItem;
  labels: SettingsModelsScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
    <code className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-foreground tabular-nums">
      {apiKey.maskedKey}
    </code>
    {apiKey.lastUsedAt && (
      <span className="font-mono tabular-nums">
        {labels.apiKeyLastUsedPrefix(apiKey.lastUsedAt)}
      </span>
    )}
    {apiKey.createdAt && <span className="font-mono tabular-nums">{apiKey.createdAt}</span>}
  </div>
);

const ModelsApiKeyRow = ({
  apiKey,
  labels,
  onRevoke,
}: {
  apiKey: SettingsModelsApiKeyItem;
  labels: SettingsModelsScreenLabels;
  onRevoke: () => void;
}) => {
  const revoked = apiKey.status === "revoked";

  return (
    <li
      data-slot="settings-models-apikey-row"
      data-key-id={apiKey.id}
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-foreground">{apiKey.name}</span>
          <span className={settingsModelsBadgeVariants({ tone: "muted" })}>{apiKey.provider}</span>
          <span
            className={settingsModelsBadgeVariants({ tone: revoked ? "destructive" : "success" })}
          >
            {revoked ? labels.apiKeyStatusRevoked : labels.apiKeyStatusActive}
          </span>
        </div>
        <ModelsApiKeyMeta apiKey={apiKey} labels={labels} />
      </div>
      <button
        type="button"
        disabled={revoked}
        aria-label={labels.revokeApiKeyAriaLabel(apiKey.name)}
        onClick={onRevoke}
        className={settingsModelsDangerGhostBtnClass}
      >
        <ShieldOff className="size-3.5" aria-hidden="true" />
        {labels.revokeApiKeyAction}
      </button>
    </li>
  );
};

const ApiKeysSectionHeader = ({
  labels,
  onToggleAdd,
}: {
  labels: SettingsModelsScreenLabels;
  onToggleAdd: () => void;
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.apiKeysSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.apiKeysSectionDescription}</p>
    </div>
    <button
      type="button"
      data-slot="settings-models-add-apikey-trigger"
      onClick={onToggleAdd}
      className={settingsModelsSecondaryBtnClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.addApiKeyAction}
    </button>
  </div>
);

interface SettingsModelsApiKeysSectionProps {
  apiKeys: readonly SettingsModelsApiKeyItem[];
  labels: SettingsModelsScreenLabels;
  onAddApiKey: (payload: SettingsModelsAddApiKeyPayload) => void;
  onRevokeApiKey: (keyId: string) => void;
}

const SettingsModelsApiKeysSection = ({
  apiKeys,
  labels,
  onAddApiKey,
  onRevokeApiKey,
}: SettingsModelsApiKeysSectionProps) => {
  const [adding, setAdding] = useState(false);

  const handleSubmit = (payload: SettingsModelsAddApiKeyPayload) => {
    onAddApiKey(payload);
    setAdding(false);
  };

  return (
    <section data-slot="settings-models-apikeys-section" className="flex min-w-0 flex-col gap-2.5">
      <ApiKeysSectionHeader labels={labels} onToggleAdd={() => setAdding((prev) => !prev)} />
      <div className={settingsModelsCardClass}>
        {adding && (
          <ModelsApiKeyForm
            labels={labels}
            onCancel={() => setAdding(false)}
            onSubmit={handleSubmit}
          />
        )}
        {apiKeys.length === 0 ? (
          <div className="p-4">
            <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-3.5 text-center text-xs text-muted-foreground">
              {labels.apiKeysEmpty}
            </p>
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
            {apiKeys.map((apiKey) => (
              <ModelsApiKeyRow
                key={apiKey.id}
                apiKey={apiKey}
                labels={labels}
                onRevoke={() => onRevokeApiKey(apiKey.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
const useModelsEndpointsState = (
  baseEndpoints: readonly SettingsModelsEndpointItem[] | undefined,
  onAddEndpoint?: (payload: SettingsModelsAddEndpointPayload) => void,
  onRemoveEndpoint?: (endpointId: string) => void,
) => {
  const [addedEndpoints, setAddedEndpoints] = useState<readonly SettingsModelsEndpointItem[]>([]);
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);
  const endpoints = useMemo(() => {
    const removedSet = new Set(removedIds);
    return [...(baseEndpoints ?? []), ...addedEndpoints].filter((item) => !removedSet.has(item.id));
  }, [baseEndpoints, addedEndpoints, removedIds]);

  const handleAddEndpoint = (payload: SettingsModelsAddEndpointPayload) => {
    const item: SettingsModelsEndpointItem = {
      id: `ep-custom-${addedEndpoints.length + 1}`,
      ...payload,
    };
    setAddedEndpoints((prev) => [...prev, item]);
    onAddEndpoint?.(payload);
  };
  const handleRemoveEndpoint = (endpointId: string) => {
    setRemovedIds((prev) => (prev.includes(endpointId) ? prev : [...prev, endpointId]));
    onRemoveEndpoint?.(endpointId);
  };
  return { endpoints, handleAddEndpoint, handleRemoveEndpoint };
};

const useModelsKeysState = (
  baseKeys: readonly SettingsModelsApiKeyItem[] | undefined,
  onAddApiKey?: (payload: SettingsModelsAddApiKeyPayload) => void,
  onRevokeApiKey?: (keyId: string) => void,
) => {
  const [addedKeys, setAddedKeys] = useState<readonly SettingsModelsApiKeyItem[]>([]);
  const [revokedIds, setRevokedIds] = useState<readonly string[]>([]);
  const apiKeys = useMemo(() => {
    const revokedSet = new Set(revokedIds);
    return [...(baseKeys ?? []), ...addedKeys].map((item) => ({
      ...item,
      status: revokedSet.has(item.id) ? "revoked" : (item.status ?? "active"),
    }));
  }, [baseKeys, addedKeys, revokedIds]);

  const handleAddApiKey = (payload: SettingsModelsAddApiKeyPayload) => {
    const item: SettingsModelsApiKeyItem = {
      id: `key-custom-${addedKeys.length + 1}`,
      name: payload.name,
      provider: payload.provider,
      maskedKey: maskSettingsModelsSecret(payload.secret),
      status: "active",
    };
    setAddedKeys((prev) => [...prev, item]);
    onAddApiKey?.(payload);
  };
  const handleRevokeApiKey = (keyId: string) => {
    setRevokedIds((prev) => (prev.includes(keyId) ? prev : [...prev, keyId]));
    onRevokeApiKey?.(keyId);
  };
  return { apiKeys, handleAddApiKey, handleRevokeApiKey };
};

const useModelsCatalogState = (
  model: SettingsModelsScreenData,
  fallbackRegionName: string,
  onToggleModel?: (modelId: string, enabled: boolean) => void,
) => {
  const [activeRegionId, setActiveRegionId] = useState("all");
  const [modelOverrides, setModelOverrides] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(),
  );
  const models = useMemo(
    () =>
      (model.models ?? []).map((item) => ({
        ...item,
        enabled: modelOverrides.has(item.id) ? Boolean(modelOverrides.get(item.id)) : item.enabled,
      })),
    [model.models, modelOverrides],
  );
  const buckets = useMemo(
    () => groupSettingsModelsByRegion(models, model.regions ?? [], fallbackRegionName),
    [models, model.regions, fallbackRegionName],
  );
  const handleToggleModel = (modelId: string, enabled: boolean) => {
    setModelOverrides((prev) => new Map(prev).set(modelId, enabled));
    onToggleModel?.(modelId, enabled);
  };
  return { activeRegionId, setActiveRegionId, models, buckets, handleToggleModel };
};

const useSettingsModelsState = <TSource,>(props: SettingsModelsScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsModelsScreenData, TSource>(props);
  const model = useMemo<SettingsModelsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsModelsScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_MODELS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [activeSection, setActiveSection] = useSettingsModelsControlledState(
    props.activeSettingsSection,
    resolveSettingsModelsInitialSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const [defaults, setDefaults] = useSettingsModelsControlledState(
    props.defaults,
    resolveSettingsModelsDefaults(props.defaultDefaults, model),
    props.onChangeDefaults,
  );
  const catalog = useModelsCatalogState(model, labels.fallbackRegionName, props.onToggleModel);
  const endpointsState = useModelsEndpointsState(
    model.endpoints,
    props.onAddEndpoint,
    props.onRemoveEndpoint,
  );
  const keysState = useModelsKeysState(model.apiKeys, props.onAddApiKey, props.onRevokeApiKey);

  return {
    model,
    labels,
    sections: model.settingsSections ?? [],
    activeSection,
    setActiveSection,
    defaults,
    setDefaults,
    ...catalog,
    resources: { ...endpointsState, ...keysState },
    resolvedStatus: resolveDataStatus(props.status, isSettingsModelsDataEmpty(adapted)),
  };
};

const SettingsModelsMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsModelsState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    {state.models.length > 0 && (
      <SettingsModelsDefaultsSection
        models={state.models}
        defaults={state.defaults}
        labels={state.labels}
        onChangeDefaults={state.setDefaults}
      />
    )}
    <SettingsModelsCatalogSection
      buckets={state.buckets}
      activeRegionId={state.activeRegionId}
      labels={state.labels}
      formatValue={formatValue}
      onSelectRegion={state.setActiveRegionId}
      onToggleModel={state.handleToggleModel}
    />
    <SettingsModelsEndpointsSection
      endpoints={state.resources.endpoints}
      labels={state.labels}
      onAddEndpoint={state.resources.handleAddEndpoint}
      onRemoveEndpoint={state.resources.handleRemoveEndpoint}
    />
    <SettingsModelsApiKeysSection
      apiKeys={state.resources.apiKeys}
      labels={state.labels}
      onAddApiKey={state.resources.handleAddApiKey}
      onRevokeApiKey={state.resources.handleRevokeApiKey}
    />
  </>
);

const SettingsModelsContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsModelsState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsModelsSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsModelsScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-6 py-8">
        <SettingsModelsHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsModelsMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsModelsScreen = <TSource = SettingsModelsScreenData,>(
  props: SettingsModelsScreenProps<TSource>,
) => {
  const state = useSettingsModelsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsModelsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-models-screen"
      className={cn(settingsModelsRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsModelsContent state={state} formatValue={props.formatValue} />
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
