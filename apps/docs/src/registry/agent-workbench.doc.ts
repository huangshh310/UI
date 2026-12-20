import type { ComponentDoc } from "./registry.types";

export const AGENT_WORKBENCH_DOC: ComponentDoc = {
  slug: "agent-workbench",
  name: "AgentWorkbench",
  description:
    "展示一个智能体如何处理请求。数据由使用者提供并可经 adapter 从运行记录接口转换；连线标出当前使用的文件或工具，点击卡片查看权限、进度和调用记录，打开文件与工具的动作经回调交回业务，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-workbench",
  createdAt: "2026-12-13",
  usage: `import { AgentWorkbench, type AgentWorkbenchData } from "@/components/ui/agent-workbench";

// 业务接口返回的运行记录，字段命名由你的后端决定
interface RunResponse {
  requester: { name: string; prompt: string };
  assistant: { key: string; label: string };
  events: { seq: number; target: string; summary: string; running: boolean }[];
  finished: boolean;
}

const toWorkbench = (run: RunResponse): AgentWorkbenchData => ({
  user: { name: run.requester.name, message: run.requester.prompt },
  agent: { id: run.assistant.key, name: run.assistant.label },
  tools: [{ id: "calendar", name: "日历", scope: "查询与预订" }],
  steps: run.events.map((e) => ({ id: String(e.seq), at: e.target, text: e.summary, running: e.running })),
  done: run.finished,
});

export function RunPanel({ run, isLoading, error, refetch }: {
  run?: RunResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentWorkbench
      data={run}
      adapter={toWorkbench}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOpenFile={(file) => openPreview(file.id)}
      onOpenTool={(tool) => openIntegration(tool.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "日程助手",
      description:
        "回放读取请求、查看预算表、预订会议和发送邀请的过程。点击智能体、文件或工具查看详情，详情卡中的打开按钮只触发回调。",
      file: "agent-workbench/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动工作台的加载骨架、空态与带重试的错误态。",
      file: "agent-workbench/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入运行记录接口与受控详情卡",
      description:
        "data 直接传入后端运行记录，adapter 转换为 AgentWorkbenchData；selected 与 onSelectedChange 受控打开的详情卡。",
      file: "agent-workbench/adapter.tsx",
      directory: false,
    },
    {
      slug: "summary",
      name: "已完成的请求",
      description: "没有附件时只显示请求和智能体。工具超过四个时，最后一张卡片汇总其余工具。",
      file: "agent-workbench/summary.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentWorkbenchData | TSource",
      defaultValue: "—",
      description:
        "工作台数据：user、agent，可选 tools、files、steps、reading、done；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentWorkbenchData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentWorkbenchData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<AgentWorkbenchLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案（工作进度、处理中、已完成、调用中、已上传文件、详情按钮名、打开按钮与状态文案等）。",
    },
    {
      name: "selected",
      type: "string | null",
      defaultValue: "—",
      description:
        '受控的当前详情卡："agent"、"file:<id>"、"tool:<id>"、"more:files" 或 "more:tools"，null 表示关闭。',
    },
    {
      name: "defaultSelected",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始详情卡。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"智能体工作台"',
      description: "工作台区域的无障碍名称。",
    },
    {
      name: "onSelectedChange",
      type: "(selected: string | null) => void",
      defaultValue: "—",
      description: "打开或关闭详情卡时触发。",
    },
    {
      name: "onOpenFile",
      type: "(file: WorkbenchFile) => void",
      defaultValue: "—",
      description: "提供时文件详情卡渲染「打开文件」按钮，点击回调该文件。",
    },
    {
      name: "onOpenTool",
      type: "(tool: WorkbenchTool) => void",
      defaultValue: "—",
      description: "提供时工具详情卡渲染「打开工具」按钮，点击回调该工具。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "工作区按最新步骤优先展示三条记录，读屏器会播报新增步骤；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "Tab 移动焦点，Enter 或空格打开详情，Escape 关闭并返回触发按钮；详情卡中的动作按钮只在提供回调时出现。",
    "宽度小于 720 像素时按请求、智能体、附件、工具的顺序堆叠。减少动态效果模式下直接展示回放结果。",
  ],
};
