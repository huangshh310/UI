import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AgentSteeringLabels } from "./agent-steering.types.js";

export const DEFAULT_AGENT_STEERING_LABELS: AgentSteeringLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行计划",
  defaultTitle: "智能体引导",
  defaultAgent: "智能体",
  defaultPlaceholder: "补充执行指令…",
  running: "运行中",
  paused: "已暂停",
  done: "已完成",
  stepProgress: (current, total) => `第 ${current}/${total} 步`,
  stepTotal: (total) => `共 ${total} 步`,
  pause: "暂停运行",
  resume: "继续运行",
  planList: "执行计划",
  pickedNow: "已立即执行",
  pickedNext: "已采纳",
  queueTitle: "下一步执行",
  queueDoneTitle: "未采纳的指令",
  interrupt: "立即执行",
  interruptItem: (text) => `立即执行“${text}”`,
  removeItem: (text) => `移除“${text}”`,
  inputLabel: "引导智能体",
  submitQueue: "加入下一步",
  submitInterrupt: "立即执行",
  hintQueue: "下一步",
  hintInterrupt: "立即执行",
  hintEnterKey: "Enter",
  hintModifierKey: "Command 或 Ctrl 加",
  announcePicked: (agent, detail) => `${agent}已采纳，${detail}`,
  announceInterrupt: (text) => `立即执行：${text}`,
  announceQueue: (text) => `已加入下一步：${text}`,
};

export function formatSteerDuration(ms: number, detail: boolean): string {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${detail ? (ms / 1000).toFixed(1) : sec}s`;
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}
