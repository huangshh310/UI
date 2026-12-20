/**
 * TipsPanel 的默认文案与完成态集合推导。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { TipsPanelItem, TipsPanelLabels } from "./tips-panel.types.js";

export const DEFAULT_TIPS_PANEL_LABELS: TipsPanelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "小提示",
  defaultAction: "试一下",
  done: "已完成",
  allDone: "全部完成",
  progress: (done, total) => `${done} / ${total} 已完成`,
  list: "提示列表",
  dismiss: "不再显示",
};

/** 合并默认与自定义文案 */
export function mergeTipsLabels(custom?: Partial<TipsPanelLabels>): TipsPanelLabels {
  return custom ? { ...DEFAULT_TIPS_PANEL_LABELS, ...custom } : DEFAULT_TIPS_PANEL_LABELS;
}

/** 根据受控/非受控来源解析已完成 id 集合 */
export function resolveDoneSet(
  items: readonly TipsPanelItem[],
  controlled: readonly string[] | undefined,
  defaultDoneIds: readonly string[] | undefined,
  innerDoneIds: readonly string[],
): Set<string> {
  if (controlled !== undefined) return new Set(controlled);
  if (defaultDoneIds !== undefined) return new Set(innerDoneIds);
  const next = new Set(innerDoneIds);
  for (const item of items) {
    if (item.done) next.add(item.id);
  }
  return next;
}
