import type { ComponentDoc } from "./registry.types";

export const AGENT_FINDER_DOC: ComponentDoc = {
  slug: "agent-finder",
  name: "Agent Finder",
  description:
    "像浏览文件夹一样查看使用者提供的多智能体运行记录（可经 adapter 从自有接口转换）。进入助手目录查看子任务，打开文件核对工具调用的请求和响应；支持加载 / 空 / 错误状态、受控视图与搜索，业务操作经回调交给使用者。",
  category: "ai",
  registryName: "agent-finder",
  usage: `import { AgentFinder, type FinderAgent } from "@/components/ui/agent-finder";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface RunRecord {
  run_id: string;
  agent_name: string;
  state: "RUNNING" | "SUCCEEDED" | "FAILED";
  calls: { call_id: string; tool: string; ok: boolean; input: string; output: string }[];
}

const toFinderAgents = (records: RunRecord[]): FinderAgent[] =>
  records.map((record) => ({
    id: record.run_id,
    name: record.agent_name,
    status: record.state === "RUNNING" ? "running" : record.state === "FAILED" ? "failed" : "done",
    files: record.calls.map((call) => ({
      id: call.call_id,
      name: \`\${call.tool}.json\`,
      tool: call.tool,
      failed: !call.ok,
      request: call.input,
      response: call.output,
    })),
  }));

export function RunBrowser({ records, isLoading, error, refetch }: {
  records?: RunRecord[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentFinder
      title="发布 v2.4"
      data={records}
      adapter={toFinderAgents}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOpenFile={(file, agent) => trackOpen(agent.id, file.id)}
      onAction={(action, agent, file) => runCommand(action, agent.id, file?.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "发布 v2.4",
      description:
        "双击「规划助手」查看「发布计划.pdf」，或在「文案助手」中右键重试「更新日志.md」。拖动图标可调整位置，右键菜单可暂停、启动或复制助手。示例使用 @lobehub/icons 展示模型和工具标识，操作由示例的 onAction 更新本地数据。",
      file: "agent-finder/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动内容区域的加载骨架、空态与带重试的错误态；工具栏与底栏在各状态下保持可见。",
      file: "agent-finder/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入运行记录接口与受控视图",
      description:
        "data 直接传入后端运行记录，adapter 转换为 FinderAgent 树；同时演示受控 view / query、formatValue 与 labels 覆盖。",
      file: "agent-finder/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly FinderAgent[] | TSource",
      defaultValue: "—",
      description:
        "根目录中的助手。每项包含唯一 id 和 name，可提供 status、progress、model、logo、task、tokens、cost、updated、children 和 files；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly FinderAgent[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 FinderAgent 树；提供时 data 可以是任意结构。",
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
      name: "title",
      type: "string",
      defaultValue: "labels.agents",
      description: "根目录名称，同时作为列表与搜索框的可访问名称。",
    },
    {
      name: "subtitle",
      type: "string",
      defaultValue: "—",
      description: "标题下的补充信息，例如任务开始时间。",
    },
    {
      name: "view",
      type: '"icons" | "list"',
      defaultValue: "—",
      description: "受控视图。",
    },
    {
      name: "defaultView",
      type: '"icons" | "list"',
      defaultValue: '"icons"',
      description: "非受控的初始视图。",
    },
    {
      name: "query",
      type: "string",
      defaultValue: "—",
      description: "受控的当前目录搜索词；切换目录时回调空字符串。",
    },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控的初始搜索词。",
    },
    {
      name: "formatValue",
      type: '(value: number, kind: "tokens" | "cost") => string',
      defaultValue: "跟随运行环境地区",
      description: "覆盖词元数与费用的展示格式。",
    },
    {
      name: "labels",
      type: "Partial<AgentFinderLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（状态名、菜单操作、工具栏、预览字段、计数模板与状态文案等）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onViewChange",
      type: '(view: "icons" | "list") => void',
      defaultValue: "—",
      description: "切换视图时触发。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索词变化时触发。",
    },
    {
      name: "onOpen",
      type: "(agent: FinderAgent) => void",
      defaultValue: "—",
      description: "打开助手目录时触发。",
    },
    {
      name: "onOpenFile",
      type: "(file: FinderFile, agent: FinderAgent) => void",
      defaultValue: "—",
      description: "打开文件时传回文件和所属助手。",
    },
    {
      name: "onSelect",
      type: "(agent: FinderAgent | null, file?: FinderFile) => void",
      defaultValue: "—",
      description: "选中文件时同时传回所属助手；清除选择时传回 null。",
    },
    {
      name: "onAction",
      type: "(action: FinderAction, agent: FinderAgent, file?: FinderFile) => void",
      defaultValue: "—",
      description:
        "菜单操作回调。调用方处理 pause、start、restart、duplicate、retry 和 remove 并更新 data；未提供时菜单不渲染这些操作。打开、预览、查看信息及复制到剪贴板由组件处理。",
    },
    {
      name: "onArrange",
      type: "(positions: Record<string, { x: number; y: number }>, folder: FinderAgent | null) => void",
      defaultValue: "—",
      description: "调整图标位置后传回当前目录各项的像素坐标。根目录的 folder 为 null。",
    },
  ],
  accessibility: [
    "用方向键移动选择，Home 和 End 跳到首项或末项。列表视图中可用左右方向键折叠和展开目录。",
    "Enter 打开目录或文件，空格键快速预览，Backspace 返回上一级。",
    "在图标视图中按 Alt 加方向键调整图标位置，无需拖动。",
    "按 Shift + F10 打开操作菜单，触屏可长按。按 Esc 关闭菜单或预览并返回原来的焦点。",
    "开启系统的减弱动态效果后，示例停止自动推进进度，仍可手动操作助手和文件。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报，工具栏在各状态下保持可用。",
  ],
};
