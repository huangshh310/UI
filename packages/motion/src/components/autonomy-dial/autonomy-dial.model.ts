import type { AgentAction, AutonomyLevel } from "./autonomy-dial.types.js";

export interface AutonomyLevelSpec {
  value: AutonomyLevel;
  label: string;
  description: string;
}

export const AUTONOMY_LEVELS: readonly AutonomyLevelSpec[] = [
  {
    value: 0,
    label: "始终询问",
    description: "所有操作执行前都需要你的确认",
  },
  {
    value: 1,
    label: "风险时询问",
    description: "安全操作自主执行，有风险操作等待确认",
  },
  {
    value: 2,
    label: "全自动",
    description: "除已锁定项外，全部操作自主执行",
  },
];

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
  action: AgentAction,
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): boolean {
  if (pinnedSet.has(action.id)) return false;
  if (level === 2) return true;
  if (level === 1) return action.risk === "safe";
  return false;
}

export function partitionActions(
  actions: readonly AgentAction[],
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): { auto: AgentAction[]; ask: AgentAction[] } {
  const auto: AgentAction[] = [];
  const ask: AgentAction[] = [];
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

export function autonomySummary(level: AutonomyLevel, autoCount: number, askCount: number): string {
  const label = AUTONOMY_LEVELS[level]?.label ?? "";
  return `${label}：${autoCount} 项自主执行，${askCount} 项先询问你`;
}
