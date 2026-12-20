/**
 * PromptQueue 示例数据。正式组件不内置任何业务队列数据，这里的数据只服务于展示站示例。
 */
import type { PromptQueueItem } from "@matt-ui/motion";

export const INITIAL_QUEUE: PromptQueueItem[] = [
  { id: "q1", content: "补充一份移动端 390px 宽度下的响应式停靠策略", priority: "high" },
  { id: "q2", content: "为检查点回滚动作加上撤销 Toast 提示", meta: "@checkpoint" },
];

export const SEED_DOCK_QUEUE: PromptQueueItem[] = [
  {
    id: "q1",
    content: "把刚才的京都日程整理成可导出的 Markdown 表格",
    priority: "high",
    meta: "下一步",
  },
  { id: "q2", content: "顺便补充清水寺到二年坂的雨天备选方案", meta: "2 分钟内" },
];

export const COMPACT_QUEUE_ITEMS: PromptQueueItem[] = [
  { id: "c1", content: "执行 pnpm typecheck 并汇总错误行号", meta: "2 文件" },
  { id: "c2", content: "把变更说明整理成 PR 描述模板", priority: "high" },
];

export interface RawQueuedTask {
  task_id: string;
  instruction: string;
  is_urgent: boolean;
  context_tag?: string;
}

export const RAW_QUEUED_TASKS: RawQueuedTask[] = [
  {
    task_id: "job-101",
    instruction: "Verify dark-mode border contrast across all card surfaces",
    is_urgent: true,
    context_tag: "tokens.css",
  },
  {
    task_id: "job-102",
    instruction: "Export updated regression snapshots for review",
    is_urgent: false,
    context_tag: "3 files",
  },
];

export const toPromptQueueItems = (tasks: RawQueuedTask[]): PromptQueueItem[] =>
  tasks.map((task) => ({
    id: task.task_id,
    content: task.instruction,
    priority: task.is_urgent ? "high" : "normal",
    meta: task.context_tag,
  }));
