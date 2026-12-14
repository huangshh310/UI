/**
 * FanoutGrid 的文档数据：示例清单、API 表格与可访问性说明。
 */
import { FanoutGridBasic } from "@/demos/fan-out-grid/basic";
import type { ComponentDoc } from "./registry.types";

export const FAN_OUT_GRID_DOC: ComponentDoc = {
  slug: "fan-out-grid",
  name: "FanoutGrid",
  description:
    "把一次大任务分发给多个 worker 的实时网格：每个任务是一格，展示进度、费用与剩余时间，支持状态筛选、失败重试和键盘/悬停详情。",
  category: "ai",
  registryName: "fan-out-grid",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { FanoutGrid, type FanoutTask } from "@/components/ui/fan-out-grid";

const tasks: FanoutTask[] = [
  { id: "1", label: "northwind.io", status: "done", worker: "Researcher 1", start: 0, end: 1000, cost: 0.002, result: "Series B · CTO found" },
  { id: "2", label: "maplewind.ai", status: "running", worker: "Researcher 2", start: 1200, cost: 0.001 },
  { id: "3", label: "summitware.co", status: "failed", attempts: 2, error: "Timed out after 30s" },
];

export function Run() {
  return (
    <FanoutGrid
      tasks={tasks}
      job="Enrich 240 leads"
      workers={16}
      now={4000}
      onRetry={(ids) => retry(ids)}
      onSelect={(task) => console.log(task?.id ?? null)}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "实时 fan-out 网格",
      description:
        "240 条线索分发给 16 个 worker 的实时 enrichment 运行：格子随时间填充，点击底部状态计数筛选，悬停或键盘查看详情，失败任务可一键重试并经历 retrying、running 与 done。",
      file: "fan-out-grid/basic.tsx",
      Demo: FanoutGridBasic,
    },
  ],
  api: [
    {
      name: "tasks",
      type: "FanoutTask[]",
      defaultValue: "必填",
      description:
        "按格子顺序排列的任务列表。每项包含唯一 id、label 与 status；可选 worker、start/end（相对任务开始的毫秒数）、cost、attempts、result 与 error。",
    },
    {
      name: "tasks[].status",
      type: '"queued" | "running" | "retrying" | "done" | "failed"',
      defaultValue: "必填",
      description:
        "任务状态：排队灰、运行蓝（带流光）、重试琥珀、完成绿、失败红；也用于底部状态筛选。",
    },
    {
      name: "job",
      type: "string",
      defaultValue: "—",
      description: '整体任务说明，显示在标题旁，例如 "Enrich 240 leads"。',
    },
    {
      name: "workers",
      type: "number",
      defaultValue: "当前运行中的任务数",
      description: "并发 worker 数，用于根据已完成任务的平均耗时估算剩余时间。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "0",
      description: "当前时钟（毫秒，相对任务开始），用于运行中任务耗时、总耗时回退与剩余时间估算。",
    },
    {
      name: "onRetry",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "存在失败任务时显示 Retry failed，点击后回传所有失败任务的 id。",
    },
    {
      name: "onSelect",
      type: "(task: FanoutTask | null) => void",
      defaultValue: "—",
      description:
        "通过点击或 Enter/空格固定任务时回传该任务；释放固定（再次点击、Esc 或方向键移走）时回传 null。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description:
        "格式化所有费用；默认美元，小于 $0.01 时保留三位小数，极小时显示 <$0.001，其余保留两位。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"Fan-out"',
      description: "顶部汇总条标题。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "分支图标",
      description: "标题前的小图标，默认使用内置的分支图标。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "附加到根节点的类名；其余 div 原生属性与 ref 透传至根节点。",
    },
  ],
  accessibility: [
    "网格是单一 Tab 停靠点（role=group、tabIndex=0），方向键在格子间移动并展示详情，Home/End 跳到首尾；Enter/空格固定或释放详情，Esc 关闭。",
    "当前任务详情通过 aria-describedby 关联到 role=tooltip 浮层，包含任务名、状态、worker、耗时、费用、重试次数（≥2 显示）以及结果/错误；悬停离开时关闭，固定后保持。",
    "底部状态计数是带 aria-pressed 的切换按钮，一次只筛选一种状态；筛选只淡化非匹配格子，不改变网格布局，也不影响再次点击取消筛选。",
    "运行进度通过 role=status、aria-live=polite、aria-atomic=true 的隐藏区域按 10% 步进播报，完成时再播报一次，并在步进变化时附带失败数量。",
    "运行中格子的流光、格子入场与详情浮层动画均遵循 prefers-reduced-motion: reduce；过渡时长使用 --ui-duration-* Token，焦点环使用 ring Token。",
    '容器查询驱动响应式：容器宽度不足 520px 时格子缩小、间距收紧，顶部汇总数字换到独立一行；深色主题随祖先 .dark 或 data-theme="dark" 自动切换，全部颜色来自 --ui-* 语义 Token。',
  ],
};
