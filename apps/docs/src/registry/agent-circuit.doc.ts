/**
 * AgentCircuit 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const AGENT_CIRCUIT_DOC: ComponentDoc = {
  slug: "agent-circuit",
  name: "Agent Circuit",
  description:
    "以工程电路原理图呈现 AI 智能体的单次运行与工具调用全链路：左侧芯片实时展示模型与思考状态，中间正交走线传导调用脉冲，右侧工具卡片按真实耗时比例绘制读取斜纹块、写入实心块与失败红叉块，并附带尺寸标注线、悬停结果检查与断点续跑能力。",
  category: "ai",
  registryName: "agent-circuit",
  usage: `import { AgentCircuit, type AgentCircuitData } from "@/components/ui/agent-circuit";

interface TraceLog {
  agentName: string;
  model: string;
  tools: { id: string; title: string }[];
  calls: { toolId: string; ms: number; write?: boolean; fail?: boolean; summary?: string }[];
}

const toCircuit = (log: TraceLog): AgentCircuitData => ({
  agent: log.agentName,
  model: { name: log.model },
  tools: log.tools.map((t) => ({ id: t.id, name: t.title })),
  steps: log.calls.map((c, idx) => ({
    id: String(idx),
    tool: c.toolId,
    latency: c.ms,
    write: c.write,
    fail: c.fail,
    result: c.summary,
  })),
});

export function RunCircuitPanel({ log, isLoading, error, retryRun }: {
  log?: TraceLog;
  isLoading: boolean;
  error?: string;
  retryRun: () => void;
}) {
  return (
    <AgentCircuit
      data={log}
      adapter={toCircuit}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={retryRun}
      onFinish={(stopped) => {
        if (stopped) console.info("运行因工具调用失败中止");
      }}
    />
  );
}`,
  createdAt: "2026-12-21",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 失败重试、断点续跑与结果检查",
      description:
        "展示工具调用链路中的读取斜纹块、写入实心块与 30s 超时红叉块；点击芯片下方「重试退款」可通过 from 索引保留已完成调用并断点续跑，悬停或点击任意调用块可在卡片右上角查看返回结果摘要。",
      file: "agent-circuit/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "通过 status 驱动加载骨架、空态、错误态（带重试）与成功电路视图，遵循统一数据状态契约。",
      file: "agent-circuit/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有编排日志结构",
      description:
        "直接传入后端编排日志对象并经 adapter 转换，同时演示 formatDuration 与 labels 英文文案覆盖。",
      file: "agent-circuit/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 柔和卡片与静态定格（at）",
      description:
        'surface="classic" 风格结合 at={4680} 将运行定格在第 3 次重试传导瞬间，适用于文档截图与状态复盘。',
      file: "agent-circuit/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentCircuitData | TSource",
      defaultValue: "—",
      description:
        "运行数据：agent、model、tools、steps，可选 task、startedAt、outcome；缺省或无工具列表时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentCircuitData",
      defaultValue: "—",
      description: "将自有后端日志或追踪数据结构转换为 AgentCircuitData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时存在工具列表为 success，否则为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误说明。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "自定义加载态内容。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "自定义空态内容。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "自定义错误态内容。",
    },
    {
      name: "from",
      type: "number",
      defaultValue: "0",
      description: "断点续跑起始索引：该索引之前的步骤视为已完成，运行从此索引继续执行。",
    },
    {
      name: "autoplay",
      type: "boolean",
      defaultValue: "true",
      description: "挂载后是否自动播放调用链路；为 false 且未传 at 时停留在就绪态。",
    },
    {
      name: "at",
      type: "number",
      defaultValue: "—",
      description: "将运行定格在指定回放时刻（毫秒）；传入 Infinity 可直接呈现最终状态。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "双视觉表面：clean 为紧凑工程线框，classic 为柔和圆润卡片。",
    },
    {
      name: "selectedStepId",
      type: "string | null",
      defaultValue: "—",
      description: "受控选中步骤 id，用于锁定某次调用的返回结果摘要。",
    },
    {
      name: "defaultSelectedStepId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控默认选中步骤 id。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / s / m s",
      description: "覆盖芯片总耗时、工具汇总与尺寸标注线的时长格式。",
    },
    {
      name: "formatStartTime",
      type: "(seconds: number) => string",
      defaultValue: "HH:MM:SS",
      description: "覆盖 startedAt 起始时刻的时钟格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<AgentCircuitLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：title、ready、thinking、calling、retrying、retryRun、状态文案等。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description:
        "运行失败中止时在芯片下方渲染重试按钮并触发回调，同时在 status=error 错误态作为重试入口；未提供时不渲染按钮。",
    },
    {
      name: "onFinish",
      type: "(stopped: boolean) => void",
      defaultValue: "—",
      description: "运行结束时触发一次；因步骤失败中止时参数为 true，否则为 false。",
    },
    {
      name: "onStepSelect",
      type: "(step: AgentCircuitStep | null, index: number) => void",
      defaultValue: "—",
      description: "用户点击或键盘选中/取消选中某次调用块时触发。",
    },
  ],
  accessibility: [
    "根容器使用 article 语义并通过 aria-label 读取 labels.title，加载态标记 aria-busy，错误态以 role=alert 播报；芯片状态文案配置 aria-live=polite。",
    "所有装饰性工程网格、正交走线、脉冲点与尺寸标注线均标记 aria-hidden；每个调用块提供可聚焦 button 热区，标注工具名、读/写/失败类别与耗时，支持键盘查看返回结果摘要。",
    "容器查询在宽度小于 544px 时自动切换为垂直栈式电路布局，保证 320px 窄屏可读且无横向溢出。",
    "思考斜纹滚动、脉冲传导与耗时块展开严格遵循 prefers-reduced-motion 降级。",
  ],
};
