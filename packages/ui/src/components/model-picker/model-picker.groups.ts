import type {
  ModelPickerEffort,
  ModelPickerGroupLayout,
  ModelPickerLabels,
  PickerGroup,
  PickerModel,
} from "./model-picker.types.js";
import { EFFORT_MULTIPLIERS } from "./model-picker.variants.js";

export const ALL_GROUP_ID = "__all__";

export const DEFAULT_MODEL_PICKER_LABELS: ModelPickerLabels = {
  placeholder: "选择模型",
  triggerLabel: (name, groupLabel, thinking) => {
    const prefix = groupLabel ? `${groupLabel} · ${name}` : name;
    return thinking ? `当前模型：${prefix}，已开启深度思考` : `当前模型：${prefix}`;
  },
  panelLabel: "模型选择菜单",
  modelColumn: "模型",
  speedColumn: "速度",
  qualityColumn: "质量",
  costColumn: "成本",
  modelListLabel: "可用模型",
  groupTabsLabel: "模型分组",
  allGroup: "全部",
  scrollGroupsLeft: "向左滚动分组",
  scrollGroupsRight: "向右滚动分组",
  autoMatch: "按需匹配",
  autoFallback: "按消息自动分配",
  empty: "暂无可用模型",
  thinking: "深度思考",
  webSearch: "联网搜索",
  effortLabel: "推理强度",
  effortOptions: { low: "低", medium: "中", high: "高" },
  firstToken: "首字",
  perMillionTokens: "/ 百万 tokens",
  announceGroup: (label) => `已切换分组为 ${label}`,
  announceModel: (name) => `已切换模型为 ${name}`,
  announceThinkingOn: (effortLabel) => `已开启深度思考（推理强度：${effortLabel}）`,
  announceThinkingOff: "已关闭深度思考",
  announceEffort: (effortLabel) => `推理强度已切换为${effortLabel}`,
  announceWebSearchOn: "已开启联网搜索",
  announceWebSearchOff: "已关闭联网搜索",
};

export function mergeModelPickerLabels(overrides?: Partial<ModelPickerLabels>): ModelPickerLabels {
  if (!overrides) return DEFAULT_MODEL_PICKER_LABELS;
  return {
    ...DEFAULT_MODEL_PICKER_LABELS,
    ...overrides,
    effortOptions: {
      ...DEFAULT_MODEL_PICKER_LABELS.effortOptions,
      ...overrides.effortOptions,
    },
  };
}

export interface PickerModelEntry {
  model: PickerModel;
  flatIndex: number;
}

export interface PickerModelSection {
  key: string;
  group: PickerGroup | null;
  dividerBefore?: boolean;
  entries: PickerModelEntry[];
}

export function hasModelRatings(model: PickerModel): boolean {
  return model.speed !== undefined || model.quality !== undefined || model.cost !== undefined;
}

export function clampRating(value: number | undefined): number {
  if (value === undefined || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(5, Math.round(value)));
}

export function formatEstimatedLatency(
  latencyMs: number | undefined,
  thinking: boolean,
  effort: ModelPickerEffort,
  formatLatency?: (ms: number, thinking: boolean, effort: ModelPickerEffort) => string,
): string | null {
  if (latencyMs === undefined || latencyMs <= 0) return null;
  if (formatLatency) return formatLatency(latencyMs, thinking, effort);
  const effectiveMs = thinking ? latencyMs * EFFORT_MULTIPLIERS[effort] : latencyMs;
  const seconds = Math.round((effectiveMs / 1000) * 10) / 10;
  return `~${seconds.toFixed(1)}s`;
}

export function resolveListKeyIndex(key: string, current: number, total: number): number | null {
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

export function resolveVisibleIndices(params: {
  visibleModels: readonly PickerModel[];
  selectedModel: PickerModel | undefined;
  activeIndex: number;
  hoveredIndex: number | null;
  listFocused: boolean;
}) {
  const { visibleModels, selectedModel, activeIndex, hoveredIndex, listFocused } = params;
  const selectedVisibleIndex = selectedModel
    ? visibleModels.findIndex((item) => item.id === selectedModel.id)
    : -1;
  const maxIndex = Math.max(0, visibleModels.length - 1);
  const safeActiveIndex = Math.max(0, Math.min(maxIndex, activeIndex));
  const defaultPreview = selectedVisibleIndex >= 0 ? selectedVisibleIndex : 0;
  const previewIndex =
    hoveredIndex !== null ? hoveredIndex : listFocused ? safeActiveIndex : defaultPreview;
  return {
    selectedVisibleIndex,
    previewIndex,
    previewModel: visibleModels[previewIndex] ?? selectedModel,
    activeIndex: safeActiveIndex,
  };
}

export function resolvePickerGroups(
  models: readonly PickerModel[],
  explicitGroups?: readonly PickerGroup[],
): PickerGroup[] {
  const result: PickerGroup[] = [];
  const seen = new Set<string>();

  for (const group of explicitGroups ?? []) {
    if (seen.has(group.id)) continue;
    seen.add(group.id);
    result.push(group);
  }
  for (const model of models) {
    if (!model.group || seen.has(model.group)) continue;
    seen.add(model.group);
    result.push({ id: model.group, label: model.groupLabel ?? model.group });
  }
  return result;
}

export function resolveDefaultGroupId(
  groups: readonly PickerGroup[],
  selectedModel: PickerModel | undefined,
  defaultActiveGroup: string | undefined,
  showAllGroup: boolean,
): string {
  if (defaultActiveGroup) return defaultActiveGroup;
  if (selectedModel?.group && groups.some((g) => g.id === selectedModel.group)) {
    return selectedModel.group;
  }
  if (showAllGroup) return ALL_GROUP_ID;
  return groups[0]?.id ?? ALL_GROUP_ID;
}

function appendGroupedSections(
  models: readonly PickerModel[],
  groups: readonly PickerGroup[],
): { visibleModels: PickerModel[]; sections: PickerModelSection[] } {
  const visibleModels: PickerModel[] = [];
  const sections: PickerModelSection[] = [];

  for (const group of groups) {
    const entries: PickerModelEntry[] = [];
    for (const model of models) {
      if (model.group !== group.id) continue;
      entries.push({ model, flatIndex: visibleModels.length });
      visibleModels.push(model);
    }
    if (entries.length > 0) sections.push({ key: group.id, group, entries });
  }

  const ungrouped: PickerModelEntry[] = [];
  for (const model of models) {
    if (model.group) continue;
    ungrouped.push({ model, flatIndex: visibleModels.length });
    visibleModels.push(model);
  }
  if (ungrouped.length > 0) {
    sections.push({
      key: "__ungrouped__",
      group: null,
      dividerBefore: sections.length > 0,
      entries: ungrouped,
    });
  }
  return { visibleModels, sections };
}

function buildTabSection(
  models: readonly PickerModel[],
  activeGroupId: string,
): { visibleModels: PickerModel[]; sections: PickerModelSection[] } {
  const visibleModels: PickerModel[] = [];
  const primary: PickerModelEntry[] = [];
  const fallback: PickerModelEntry[] = [];

  for (const model of models) {
    if (model.group === activeGroupId) {
      primary.push({ model, flatIndex: visibleModels.length });
      visibleModels.push(model);
    }
  }
  for (const model of models) {
    if (!model.group) {
      fallback.push({ model, flatIndex: visibleModels.length });
      visibleModels.push(model);
    }
  }

  const sections: PickerModelSection[] = [];
  if (primary.length > 0) sections.push({ key: activeGroupId, group: null, entries: primary });
  if (fallback.length > 0) {
    sections.push({
      key: "__shared__",
      group: null,
      dividerBefore: primary.length > 0,
      entries: fallback,
    });
  }
  return { visibleModels, sections };
}

export function buildPickerSections(
  models: readonly PickerModel[],
  groups: readonly PickerGroup[],
  layout: ModelPickerGroupLayout,
  activeGroupId: string,
): { visibleModels: PickerModel[]; sections: PickerModelSection[] } {
  if (groups.length < 2) {
    const entries = models.map((model, flatIndex) => ({ model, flatIndex }));
    return {
      visibleModels: [...models],
      sections: [{ key: "__flat__", group: null, entries }],
    };
  }
  if (layout === "sections" || activeGroupId === ALL_GROUP_ID) {
    return appendGroupedSections(models, groups);
  }
  return buildTabSection(models, activeGroupId);
}
