/**
 * AgentRoadmap 的默认文案与共享文本上下文，文案可经 labels 覆盖。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentRoadmapLabels } from "./agent-roadmap.types.js";

export const DEFAULT_AGENT_ROADMAP_LABELS: AgentRoadmapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无排期",
  lateCount: (count) => `${count} 项延期`,
  waitingCount: (count) => `${count} 项待处理`,
  health: {
    "on-track": "按计划",
    "at-risk": "有风险",
    "off-track": "已偏离计划",
    waiting: "待处理",
    done: "已完成",
  },
  completed: "已完成",
  completedPercent: (percent) => `已完成 ${percent}`,
  targetOn: (date) => `目标 ${date}`,
  delay: (days) => (days >= 14 && days % 7 === 0 ? `${days / 7} 周` : `${days} 天`),
  lateBy: (delay) => `延期 ${delay}`,
  current: "当前",
  targetDate: "目标日期",
  projectedDone: "预计完成",
  actualDone: "实际完成",
  month: (year, month, showYear) => `${showYear ? `${year}年` : ""}${month}月`,
};

/** 组件内部共享的文案与日期格式化（参数为自 1970-01-01 起的天数） */
export interface RoadText {
  labels: AgentRoadmapLabels;
  date: (day: number) => string;
}
