import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AutonomyDialItem, AutonomyDialLabels, AutonomyLevel } from "./autonomy-dial.types.js";

export interface AutonomyLevelSpec {
  value: AutonomyLevel;
  label: string;
  description: string;
}

export const DEFAULT_AUTONOMY_DIAL_LABELS: AutonomyDialLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可配置的操作权限",
  title: "智能体权限",
  subtitle: "可在不询问的情况下执行的操作",
  levelGroup: "自主度",
  levelAlwaysAsk: "始终询问",
  levelAlwaysAskDesc: "所有操作执行前都需要你的确认",
  levelAskRisky: "风险时询问",
  levelAskRiskyDesc: "安全操作自主执行，有风险操作等待确认",
  levelFullAuto: "全自动",
  levelFullAutoDesc: "除已锁定项外，全部操作自主执行",
  autoHeading: "自主执行",
  autoEmpty: "所有操作均会先向你确认",
  askHeading: "先询问你",
  askEmpty: "所有操作均由智能体自主执行",
  riskRisky: "风险",
  riskDestructive: "破坏性",
  pinAction: (label) => `锁定为始终询问：${label}`,
  unpinAction: (label) => `${label}：已锁定为始终询问，点击解锁`,
  summary: (levelLabel, autoCount, askCount) =>
    `${levelLabel}：${autoCount} 项自主执行，${askCount} 项先询问你`,
};

export function resolveAutonomyLevels(labels: AutonomyDialLabels): readonly AutonomyLevelSpec[] {
  return [
    { value: 0, label: labels.levelAlwaysAsk, description: labels.levelAlwaysAskDesc },
    { value: 1, label: labels.levelAskRisky, description: labels.levelAskRiskyDesc },
    { value: 2, label: labels.levelFullAuto, description: labels.levelFullAutoDesc },
  ];
}

export function clampAutonomyLevel(level: number): AutonomyLevel {
  if (level <= 0) return 0;
  if (level >= 2) return 2;
  return 1;
}

export function nextAutonomyLevel(current: AutonomyLevel, key: string): AutonomyLevel | null {
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return clampAutonomyLevel(current - 1);
  }
  if (key === "ArrowRight" || key === "ArrowDown") {
    return clampAutonomyLevel(current + 1);
  }
  if (key === "Home") return 0;
  if (key === "End") return 2;
  return null;
}

export function runsOnItsOwn(
  action: AutonomyDialItem,
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): boolean {
  if (pinnedSet.has(action.id)) return false;
  if (level === 2) return true;
  if (level === 1) return action.risk === "safe";
  return false;
}

export function partitionActions(
  actions: readonly AutonomyDialItem[],
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): { auto: AutonomyDialItem[]; ask: AutonomyDialItem[] } {
  const auto: AutonomyDialItem[] = [];
  const ask: AutonomyDialItem[] = [];
  for (const action of actions) {
    if (runsOnItsOwn(action, level, pinnedSet)) {
      auto.push(action);
    } else {
      ask.push(action);
    }
  }
  return { auto, ask };
}

export function togglePinnedId(current: readonly string[], id: string): string[] {
  if (current.includes(id)) {
    return current.filter((item) => item !== id);
  }
  return [...current, id];
}

export function autonomySummary(
  level: AutonomyLevel,
  autoCount: number,
  askCount: number,
  labels: AutonomyDialLabels = DEFAULT_AUTONOMY_DIAL_LABELS,
): string {
  const levels = resolveAutonomyLevels(labels);
  const label = levels[level]?.label ?? "";
  return labels.summary(label, autoCount, askCount);
}
