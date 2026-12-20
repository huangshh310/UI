import type { ComponentDoc } from "./registry.types";

export const TOOL_ACTIVITY_DOC: ComponentDoc = {
  slug: "tool-activity",
  name: "Tool Activity",
  category: "ai",
  registryName: "tool-activity",
  createdAt: "2026-12-20",
  description:
    "按天展示各工具调用频次的点阵活跃度卡片。数据由使用者提供并可经 adapter 从自有接口转换，支持今日汇总、点击或方向键下钻（选中可受控）、加载 / 空 / 错误状态与动作回调。",
  usage: `import { ToolActivity, type ToolActivityData } from "@/components/ui/tool-activity";

// 业务接口返回的扁平调用记录，字段命名由你的后端决定
interface UsageResponse {
  tools: { key: string; name: string }[];
  records: { tool: string; date: string; calls: number }[];
}

const toActivity = (res: UsageResponse): ToolActivityData => {
  const dates = [...new Set(res.records.map((row) => row.date))];
  return {
    tools: res.tools.map((tool) => ({ id: tool.key, name: tool.name })),
    days: dates.map((date) => ({
      label: date,
      counts: Object.fromEntries(
        res.records.filter((row) => row.date === date).map((row) => [row.tool, row.calls]),
      ),
    })),
  };
};

export function AgentToolActivity({ response, isLoading, error, refetch }: {
  response?: UsageResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <ToolActivity
      title="研究代理工具活跃度"
      data={response}
      adapter={toActivity}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelectedChange={(cell) => cell && openToolLog(cell.toolId, cell.dayIndex)}
      onAction={() => openUsageReport()}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 受控选中与动作回调",
      description:
        "selected 受控：点击圆点或方向键移动时回调 { toolId, dayIndex }，Escape 取消选中；「查看」按钮只触发 onAction。",
      file: "tool-activity/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动点阵区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "tool-activity/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入扁平调用记录",
      description:
        "data 直接传入后端「工具 × 日期」扁平记录，adapter 聚合为 ToolActivityData；同时演示 formatValue 与英文 labels。",
      file: "tool-activity/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式调用概览",
      description: "Classic 外托盘外观，defaultSelected 非受控初始选中一个单元格。",
      file: "tool-activity/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ToolActivityData | TSource",
      defaultValue: "—",
      description:
        "活跃度数据：tools 工具定义与 days 每日各工具调用次数，最后一天视为今日；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ToolActivityData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ToolActivityData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时工具或日期为空即为 empty，否则为 success。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "卡片标题。",
    },
    { name: "icon", type: "ReactNode", defaultValue: "闪电图标", description: "标题左侧图标。" },
    { name: "unit", type: "string", defaultValue: '"次调用"', description: "计数单位。" },
    {
      name: "selected",
      type: "ToolActivitySelection | null",
      defaultValue: "—",
      description: "受控的选中单元格 { toolId, dayIndex }；null 为未选中。",
    },
    {
      name: "defaultSelected",
      type: "ToolActivitySelection | null",
      defaultValue: "null",
      description: "非受控的初始选中单元格。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "千分位，十万以上缩写",
      description: "覆盖全部计数格式化。",
    },
    {
      name: "labels",
      type: "Partial<ToolActivityLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认标题、动作按钮、今日、摘要、单元格读数与状态文案。",
    },
    {
      name: "onSelectedChange",
      type: "(selection: ToolActivitySelection | null) => void",
      defaultValue: "—",
      description: "点击、方向键移动或 Escape 取消选中时触发。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "提供时标题栏渲染动作按钮，点击触发；未提供时不渲染。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "点阵单元格为原生 button，采用漫游焦点（roving tabIndex），支持方向键、Home/End 移动与 Escape 取消，选中态以 aria-pressed 暴露。",
    "每个单元格带完整读数 aria-label（工具、日期、次数），选中读数经 aria-live=polite 播报。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报。",
  ],
};
