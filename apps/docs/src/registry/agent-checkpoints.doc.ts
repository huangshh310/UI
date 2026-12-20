/**
 * AgentCheckpoints 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const AGENT_CHECKPOINTS_DOC: ComponentDoc = {
  slug: "agent-checkpoints",
  name: "Agent Checkpoints",
  description:
    "沿时间线查看智能体的执行检查点。数据由使用者提供并可经 adapter 转换；支持受控当前位置、回退回调、自定义时间与费用格式，以及加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-checkpoints",
  usage: `import { AgentCheckpoints, type Checkpoint } from "@/components/ui/agent-checkpoints";

interface SnapshotRow {
  sha: string;
  parent?: string;
  label: string;
  ms: number;
  cost: number;
}

const toCheckpoints = (rows: SnapshotRow[]): Checkpoint[] =>
  rows.map((row) => ({
    id: row.sha,
    parent: row.parent,
    title: row.label,
    at: row.ms,
    cost: row.cost,
  }));

export function RunCheckpoints({ rows, head, isLoading, error, refetch, onRewind }: {
  rows?: SnapshotRow[];
  head?: string;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onRewind: (point: Checkpoint) => void;
}) {
  return (
    <AgentCheckpoints
      task="生成报告"
      data={rows}
      adapter={toCheckpoints}
      head={head}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRewind={onRewind}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "回退并重新尝试",
      description:
        "支付测试失败后，主路径从价格表处分叉。悬停历史记录并点击「回退」，可从任意旧节点重新执行。演示仅更新本地数据。",
      file: "agent-checkpoints/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动列表区域的加载骨架、空态与带重试的错误态，标题栏在各状态下保持可见。",
      file: "agent-checkpoints/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入快照接口结构",
      description:
        "data 直接传入后端快照响应，adapter 转换为 Checkpoint[]；演示受控 head 切换、formatValue 与英文 labels。",
      file: "agent-checkpoints/adapter.tsx",
      directory: false,
    },
    {
      slug: "history",
      name: "只读运行记录",
      description: "省略回退操作，自定义时间和费用格式。",
      file: "agent-checkpoints/history.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly Checkpoint[] | TSource",
      defaultValue: "—",
      description:
        "按创建顺序传入的检查点数组；每项包含唯一 id 和 title，可传 parent、status、icon、at、files 与 cost；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly Checkpoint[]",
      defaultValue: "—",
      description: "将业务接口数据转换为 Checkpoint[]；提供时 data 可为任意结构。",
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
      name: "head",
      type: "string",
      defaultValue: "最后一个检查点",
      description: "受控的当前位置 id，高亮该节点及其祖先路径。",
    },
    {
      name: "defaultHead",
      type: "string",
      defaultValue: "—",
      description: "非受控模式的初始当前位置 id。",
    },
    { name: "title", type: "ReactNode", defaultValue: '"检查点"', description: "卡片标题。" },
    { name: "task", type: "ReactNode", defaultValue: "—", description: "任务名称，窄屏隐藏。" },
    {
      name: "formatDate",
      type: "(ms: number) => string",
      defaultValue: "分:秒",
      description: "格式化单步耗时（毫秒）。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "运行环境两位小数",
      description: "格式化全部尝试的累计费用。",
    },
    {
      name: "labels",
      type: "Partial<AgentCheckpointsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖计数、尝试徽章、回退按钮、状态标签、读屏描述及加载 / 空 / 错误文案。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根容器附加样式。" },
    {
      name: "onHeadChange",
      type: "(head: string) => void",
      defaultValue: "—",
      description: "选中非当前检查点变更当前位置时触发。",
    },
    {
      name: "onRewind",
      type: "(point: Checkpoint) => void",
      defaultValue: "—",
      description: "点击回退时传回所选检查点；未提供时不渲染回退提示按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发；未提供时不渲染重试按钮。",
    },
  ],
  accessibility: [
    "Tab 进入列表，方向键逐项移动，Home 和 End 跳转首尾，Enter 或空格执行回退。",
    '当前位置带有 aria-current="step"，加载态标记 aria-busy，错误态以 role=alert 播报。',
    "超过 14 条时在卡片内滚动。启用减弱动态效果后关闭扫光与入场动画。",
  ],
};
