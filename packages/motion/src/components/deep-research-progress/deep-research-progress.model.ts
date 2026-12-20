import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { DeepResearchProgressLabels } from "./deep-research-progress.types.js";

const defaultNumberFormat = new Intl.NumberFormat();

export const formatResearchNumber = (value: number): string => defaultNumberFormat.format(value);

export const formatResearchDuration = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

export const DEFAULT_DEEP_RESEARCH_LABELS: DeepResearchProgressLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无研究任务数据",
  defaultAgentName: "研究智能体",
  ready: "已完成",
  stopped: "已停止",
  stop: "停止",
  sourcesHeading: "来源",
  reportHeading: "报告",
  reading: "阅读中",
  noSources: "暂无来源",
  sourcesMetric: "来源",
  citationsMetric: "引用",
  wordsMetric: "字数",
  openReport: "打开报告",
  sectionsUnit: "章节",
  deeperBadge: "深入",
  digDeeperTitle: "深入研究",
  digDeeper: (title) => `深入研究：${title}`,
  wordsCount: (formatted) => `${formatted} 字`,
  writingFallback: "撰写中…",
  waitingFallback: "等待来源",
  citedIn: "引用位置",
  citationsCount: (count) => `${count} 处引用`,
  regionLabel: (question) => (question ? `深度研究：${question}` : "深度研究"),
  sourceStatus: {
    queued: "排队中",
    reading: "阅读中",
    read: "已读",
    skipped: "已跳过",
  },
  readingAnnouncement: (title) => `正在阅读 ${title}`,
  writingAnnouncement: (title) => `正在撰写 ${title}`,
  reportReady: "报告已生成",
  researchStopped: "研究已停止",
};
