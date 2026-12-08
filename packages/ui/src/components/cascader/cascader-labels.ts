/**
 * Cascader 的默认中文文案。使用方可通过 labels 属性整体或逐项覆盖。
 */
import type { CascaderLabels } from "./cascader.types.js";

export const CASCADER_DEFAULT_LABELS: CascaderLabels = {
  search: (parentLabel) => (parentLabel ? `在${parentLabel}中搜索…` : "搜索…"),
  back: "返回上一层",
  loading: "正在加载…",
  loadingMore: "正在加载更多…",
  loadMore: "加载更多",
  error: "加载失败",
  retry: "重试",
  empty: "没有可选项",
  placeholder: "请选择…",
  listSeparator: "、",
  selectedCount: (count) => `已选 ${count} 项`,
  breadcrumbLabel: "面包屑",
  chipsLabel: "已选项目",
  removeChip: (label) => `移除 ${label}`,
  pathSeparator: "/",
  rootLevel: "顶层",
  itemCount: (count) => `${count} 项`,
  branchAffordance: "子菜单",
  selectedState: "已选中",
  partiallySelectedState: "部分选中",
  columnsLabel: "层级列",
  actionsLabel: "操作",
  panelLabel: "级联选择面板",
  clearLabel: "清除选择",
  keyboardHint: (mode, dir) => {
    const forward = dir === "rtl" ? "左" : "右";
    const back = dir === "rtl" ? "右" : "左";
    if (mode === "tree") return `按${forward}方向键展开分支，按${back}方向键收起或移到父级`;
    return `按${forward}方向键进入分支，按${back}方向键或退格键返回上一层`;
  },
  rootAnnouncement: (count) => `顶层，共 ${count} 项`,
  levelAnnouncement: (parentLabel, depth, count) =>
    `${parentLabel}，第 ${depth} 层，共 ${count} 项`,
  expandedAnnouncement: (label, count) => `已展开 ${label}，共 ${count} 项`,
  collapsedAnnouncement: (label) => `已收起 ${label}`,
  resultsAnnouncement: (count) => `共 ${count} 个匹配结果`,
  maxReachedAnnouncement: (max) => `最多只能选择 ${max} 项`,
  cascadeAnnouncement: (label, count, selecting) =>
    selecting ? `已选中 ${label} 及其 ${count} 个后代` : `已移除 ${label} 及其 ${count} 个后代`,
};

/** 合并使用方覆盖项与默认值 */
export const mergeCascaderLabels = (overrides?: Partial<CascaderLabels>): CascaderLabels => ({
  ...CASCADER_DEFAULT_LABELS,
  ...overrides,
});
