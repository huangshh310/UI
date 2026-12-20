/**
 * Combobox 的默认文案与表面预设配置。
 */
import type { ComboboxLabels, ComboboxProps, ComboboxSurface } from "./combobox.types.js";

export const DEFAULT_COMBOBOX_LABELS: ComboboxLabels = {
  placeholder: "输入关键词搜索…",
  empty: "没有匹配项",
  loading: "正在搜索…",
  create: (text) => `创建 “${text}”`,
  clear: "清除选项",
  toggle: "展开选项",
  removeTag: (label) => `移除 ${label}`,
  hiddenTags: (count) => `另有 ${count} 项已选`,
  selectedCount: (count) => `${count} 项已选`,
  navigateHint: "移动",
  selectHint: "选择",
  toggleHint: "切换",
};

const SURFACE_DEFAULTS = {
  default: { size: "md" as const, radius: "md" as const, clearable: true, showFooter: false },
  clean: { size: "sm" as const, radius: "md" as const, clearable: false, showFooter: true },
  classic: { size: "md" as const, radius: "lg" as const, clearable: false, showFooter: true },
};

/** 合并表面预设、显式属性与文案，得到渲染所需的完整配置 */
export const normalizeComboboxConfig = (props: ComboboxProps, labels: ComboboxLabels) => {
  const surface: ComboboxSurface = props.surface ?? "default";
  const preset = SURFACE_DEFAULTS[surface];
  return {
    surface,
    labels,
    placeholder: props.placeholder ?? labels.placeholder,
    variant: props.variant ?? "default",
    size: props.size ?? preset.size,
    radius: props.radius ?? preset.radius,
    showSearchIcon: Boolean(props.showSearchIcon),
    loading: Boolean(props.loading),
    clearable: (props.clearable ?? preset.clearable) && !props.readOnly,
    showFooter: props.showFooter ?? preset.showFooter,
    invalid: Boolean(props.error),
  };
};
