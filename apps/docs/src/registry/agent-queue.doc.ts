import { AgentQueueBasic } from "@/demos/agent-queue/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_QUEUE_DOC: ComponentDoc = {
  slug: "agent-queue",
  name: "AgentQueue",
  description:
    "智能体实时任务队列监控面板：展示排队积压与缩略方块网格、工作槽并发进度、限流暂停、背压告警、吞吐 P95 指标及队列深度趋势图。",
  category: "ai",
  registryName: "agent-queue",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentQueue, type QueueJob, type QueueWorker } from "@/components/ui/agent-queue";

const workers: QueueWorker[] = [
  { id: "w1", name: "Sonnet 5.5" },
  { id: "w2", name: "GPT-6 Sol" },
];

const jobs: QueueJob[] = [
  { id: "j1", name: "汇总工单 #4821", kind: "llm", status: "running", worker: "w1", enqueuedAt: t0, startedAt: t0 + 1200, progress: 0.4 },
  { id: "j2", name: "向量化 240 篇文档", kind: "tool", status: "queued", enqueuedAt: t0 + 800 },
];

export function Jobs() {
  return <AgentQueue jobs={jobs} workers={workers} backpressure={12} />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "实时并发队列与深度趋势",
      description:
        "支持暂停/继续队列、调节工作槽并发数（1–6）、点击任意任务打开详情卡执行「移至队首」或「取消任务」，下方实时绘制含限流窗口与背压线的深度曲线。",
      file: "agent-queue/basic.tsx",
      Demo: AgentQueueBasic,
    },
  ],
  api: [
    {
      name: "jobs",
      type: "QueueJob[]",
      defaultValue: "必填",
      description:
        "排队、运行中及近期结束的任务列表，按 kind（llm/tool/agent/human）分色，支持 priority、progress/estimate、attempt/maxAttempts。",
    },
    {
      name: "workers",
      type: "QueueWorker[]",
      defaultValue: "必填",
      description: "工作槽列表，其数量代表当前并发度。",
    },
    {
      name: "now / window",
      type: "number",
      defaultValue: "Date.now / 120000",
      description: "统一毫秒时钟（省略时自动计时）与深度图回看时间窗。",
    },
    {
      name: "rateLimits / backpressure",
      type: "QueueRateLimit[] / number",
      defaultValue: "-",
      description:
        "限流时间段（激活时运行任务以琥珀态暂停并倒计时，图表绘制琥珀带）与背压阈值虚线。",
    },
    {
      name: "paused / onPausedChange / onConcurrencyChange",
      type: "boolean / callbacks",
      defaultValue: "false",
      description:
        "暂停切换按钮与并发度增减步进器（范围由 minConcurrency / maxConcurrency 控制）。",
    },
    {
      name: "openId / defaultOpenId / onOpenChange / onPromote / onCancel",
      type: "string | null / callbacks",
      defaultValue: "null",
      description: "受控或非受控固定详情弹窗，以及弹窗内的「移至队首」「取消任务」操作回调。",
    },
  ],
  accessibility: [
    "所有运行中与排队任务采用单 Tab 漫游焦点（方向键与 Home/End 切换），Enter/Space 固定或关闭详情卡。",
    "详情卡为原生 dialog，按 Escape 或点击外部关闭并还原焦点至触发任务。",
    "限流触发/恢复、失败新增、重试入队与突破背压阈值均在 aria-live=polite 区域播报。",
    "深度图标记 role=img 并提供含当前等待数、峰值、均值与限流窗口数的文本摘要。",
  ],
};
