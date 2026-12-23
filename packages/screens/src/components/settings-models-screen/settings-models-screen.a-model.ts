import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  SettingsModelsCapability,
  SettingsModelsCatalogItem,
  SettingsModelsDefaults,
  SettingsModelsNavSection,
  SettingsModelsRegionGroup,
  SettingsModelsScreenBaseProps,
  SettingsModelsScreenData,
  SettingsModelsScreenLabels,
} from "./settings-models-screen.types.js";

export const DEFAULT_SETTINGS_MODELS_LABELS: SettingsModelsScreenLabels = {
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

export const isSettingsModelsDataEmpty = (data?: SettingsModelsScreenData): boolean => {
  if (!data) return true;
  const collections = [data.models, data.endpoints, data.apiKeys];
  return !collections.some((list) => Boolean(list && list.length > 0)) && !data.defaults;
};

export const formatSettingsModelsNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isSafeSettingsModelsUrl = (url: string): boolean => {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 512) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const maskSettingsModelsSecret = (secret: string): string => {
  const trimmed = secret.trim();
  if (trimmed.length <= 6) return `••••${trimmed.slice(-2)}`;
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
};

export const resolveSettingsModelsCapabilityLabel = (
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

export const resolveSettingsModelsInitialSection = (
  preferred: string | undefined,
  model: SettingsModelsScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

export const resolveSettingsModelsDefaults = (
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

export interface SettingsModelsRegionBucket {
  region: SettingsModelsRegionGroup;
  models: readonly SettingsModelsCatalogItem[];
}

export const groupSettingsModelsByRegion = (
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

export interface SettingsModelsNavGroup {
  group: string;
  items: readonly SettingsModelsNavSection[];
}

export const groupSettingsModelsSections = (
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

export const useSettingsModelsControlledState = <T>(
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

export const stripSettingsModelsProps = (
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
