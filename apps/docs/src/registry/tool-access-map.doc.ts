import type { ComponentDoc } from "./registry.types";

export const TOOL_ACCESS_MAP_DOC: ComponentDoc = {
  slug: "tool-access-map",
  name: "Tool Access Map",
  category: "ai",
  registryName: "tool-access-map",
  createdAt: "2026-12-20",
  description:
    "多智能体与工具之间的权限映射及调用检查器。数据由使用者提供并可经 adapter 转换，直观呈现每个代理已授权与未授权的工具集合，支持加载 / 空 / 错误状态与调用入参编辑重放。",
  usage: `import { ToolAccessMap, type ToolAccessMapData } from "@/components/ui/tool-access-map";

interface PolicyResponse {
  tools: { key: string; name: string }[];
  agents: { id: string; label: string; state: "running" | "done"; grants: string[] }[];
}

const toAccessMap = (res: PolicyResponse): ToolAccessMapData => ({
  tools: res.tools.map((t) => ({ id: t.key, name: t.name })),
  agents: res.agents.map((a) => ({
    id: a.id,
    name: a.label,
    status: a.state,
    tools: a.grants.map((id) => ({ id })),
  })),
});

export function AccessPanel({
  response,
  isLoading,
  error,
  refetch,
}: {
  response?: PolicyResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <ToolAccessMap
      title="多智能体工具授权地图"
      data={response}
      adapter={toAccessMap}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onReplay={({ call, input, tool, agent }) => replayToolCall(agent.id, tool.id, call.id, input)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 代理授权矩阵与调用重放",
      description: "切换不同智能体查看其获授权的工具连线，点击已调用工具可检查详情并修改参数重放。",
      file: "tool-access-map/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "tool-access-map/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有权限矩阵接口",
      description:
        "data 直接传入后端策略响应并经 adapter 转换，同时演示 formatValue 与 labels 覆盖。",
      file: "tool-access-map/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式授权面板",
      description: "Classic 外托盘样式下的工具授权与执行记录检查器。",
      file: "tool-access-map/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ToolAccessMapData | TSource",
      defaultValue: "—",
      description: "智能体与工具权限数据（agents 与 tools）；缺省或无代理时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ToolAccessMapData",
      defaultValue: "—",
      description: "将自有接口结构转换为 ToolAccessMapData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      type: "Partial<ToolAccessMapLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、统计摘要、代理状态、工具提示、抽屉文案及数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"工具权限地图"',
      description: "面板标题。",
    },
    {
      name: "agent",
      type: "string",
      defaultValue: "—",
      description: "受控的当前聚焦智能体 ID。",
    },
    {
      name: "defaultAgent",
      type: "string",
      defaultValue: "agents[0].id",
      description: "非受控模式下的初始聚焦智能体 ID。",
    },
    {
      name: "openTool",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开工具详情 ID。",
    },
    {
      name: "defaultOpenTool",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式下的初始展开工具 ID。",
    },
    {
      name: "formatValue",
      type: "(durationMs: number) => string",
      defaultValue: "(ms) => `${ms}ms`",
      description: "覆盖工具调用耗时格式化。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "外观风格。",
    },
    {
      name: "onAgentChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换智能体时触发。",
    },
    {
      name: "onOpenToolChange",
      type: "(toolId: string | null) => void",
      defaultValue: "—",
      description: "展开或关闭工具调用抽屉时触发。",
    },
    {
      name: "onReplay",
      type: "(payload: ToolAccessReplayPayload) => void",
      defaultValue: "—",
      description: "提供时显示编辑输入与重放按钮，提交重放时回调载荷。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "代理选择采用原生单选组（fieldset + radio），工具条目与调用列表均使用原生 button 并提供焦点环。",
    "授权与未授权状态同时以明确文本徽标区分，符合深浅双主题对比度要求。",
  ],
};
