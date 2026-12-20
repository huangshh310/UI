import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { RunningNowLabels } from "./running-now.types.js";

export const DEFAULT_RUNNING_NOW_LABELS: RunningNowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无后台任务",
  error: "后台任务加载失败",
  heading: "后台任务",
  running: "运行中",
  needsYou: "待处理",
  paused: "已暂停",
  done: "已完成",
  idle: "无运行任务",
  open: "打开",
  openAll: "查看全部任务",
  pauseAction: "暂停",
  resumeAction: "继续",
};
