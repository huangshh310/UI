import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useState } from "react";
import type { SetupGroup, SetupGuideLabels } from "./setup-guide.types.js";

export const DEFAULT_SETUP_GUIDE_LABELS: SetupGuideLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无初始化任务",
  title: "初始化指南",
  edit: "编辑",
  expand: "展开引导",
  collapse: "折叠引导",
  close: "关闭引导",
  progress: "初始化完成进度",
  count: (completed, total) => `${completed}/${total}`,
};

/** 受控与非受控通用状态：value 不为 undefined 时以其为准（允许 null），变更始终回调 onChange */
export const useControllable = <T>(
  value: T | undefined,
  defaultValue: () => T,
  onChange: ((next: T) => void) | undefined,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
};

export function collectInitialDone(groups: readonly SetupGroup[]): string[] {
  const done: string[] = [];
  for (const g of groups) {
    for (const t of g.tasks) {
      if (t.done) done.push(t.id);
    }
  }
  return done;
}

export function isGroupComplete(group: SetupGroup, doneSet: ReadonlySet<string>): boolean {
  return group.tasks.length > 0 && group.tasks.every((t) => doneSet.has(t.id));
}

export function findFirstOpenGroup(
  groups: readonly SetupGroup[],
  doneSet: ReadonlySet<string>,
): string | null {
  const firstUnfinished = groups.find((g) => !isGroupComplete(g, doneSet));
  return firstUnfinished?.id ?? groups[0]?.id ?? null;
}

export function computeSetupProgress(groups: readonly SetupGroup[], doneSet: ReadonlySet<string>) {
  let total = 0;
  let completed = 0;
  for (const g of groups) {
    for (const t of g.tasks) {
      total += 1;
      if (doneSet.has(t.id)) completed += 1;
    }
  }
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, pct };
}
