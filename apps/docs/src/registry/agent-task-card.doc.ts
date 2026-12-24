import type { ComponentDoc } from "./registry.types";

export const AGENT_TASK_CARD_DOC: ComponentDoc = {
  slug: "agent-task-card",
  name: "Agent Task Card",
  description:
    "智能体分叉任务卡片：折叠态为双行紧凑摘要与全宽渐变进度条，展开后通过动态分叉 SVG 轨道呈现子任务实时活动流、重试渐隐短桩、元数据列表与底栏智能体胶囊。",
  category: "ai",
  registryName: "agent-task-card",
  createdAt: "2026-12-24",
  usage: `import { AgentTaskCard, type AgentTaskCardData } from "@/components/ui/agent-task-card";

export function Example({ data }: { data: AgentTaskCardData }) {
  return <AgentTaskCard data={data} defaultOpen />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "分叉重试轨道与阶段循环推进（默认）",
      description:
        "默认展开「定价页改版」，循环演示调研、语调校验重试分叉 SVG 轨道、卡片构建、无障碍巡检至 100% 完成的全链路，支持暂停、步进、折叠切换与更多操作菜单。",
      file: "agent-task-card/basic.tsx",
    },
    {
      slug: "classic",
      name: "折叠双行卡片与 Classic 展开态",
      description:
        "并排对比折叠双行摘要卡片（含优先级信号柱、运行时长、最多 3 枚重叠智能体芯片与 +N 溢出计数及右上独立菜单按钮）与 Classic 显式边框展开态。",
      file: "agent-task-card/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空数据提示与支持重试回调的错误状态。",
      file: "agent-task-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部任务结构映射与状态回退",
      description:
        "通过 adapter 将外部任务负载映射为组件数据，并展示无 runtime 时自动回退为状态字段及动态切换优先级。",
      file: "agent-task-card/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentTaskCardData | TSource",
      defaultValue: "—",
      description:
        "完整任务数据 { title, icon?, color?, priority?, runtime?, status?, progress?, agents, subtasks, menuItems? }；配合 adapter 可直接接入外部结构。",
    },
    {
      name: "title / priority / runtime / taskStatus / progress / agents / subtasks / menuItems",
      type: "快捷直传字段",
      defaultValue: "—",
      description: "快捷直传字段，优先级高于 data 对应字段；缺少 subtasks 时自动进入空态。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控展开状态及切换回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换发丝阴影通透表面（clean）或显式边框容器（classic）。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description:
        "加载、空态与错误重试状态配置，支持通过 loadingState / emptyState / errorState 自定义覆盖。",
    },
    {
      name: "labels",
      type: "Partial<AgentTaskCardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖优先级、运行时长、状态、重试角标、菜单无障碍标签及数据状态文案。",
    },
  ],
  accessibility: [
    "折叠态主按钮使用语义化 <button aria-expanded='false'>，右上更多操作菜单按钮位于同级容器绝对定位，避免按钮嵌套。",
    "展开态使用 <section aria-label> 标识区域，子任务列表采用 <ul>，元数据采用 <dl>，按 Escape 自动收起并将焦点归还折叠按钮。",
    "更多操作下拉菜单实现 role='menu' 与 role='menuitem'，支持 ArrowDown / ArrowUp / Home / End / Escape 键盘导航，关闭后焦点回到触发按钮。",
    "进度条流光、实时活动短语轮播、旋转状态弧与 3×3 像素呼吸动效均严格遵循 prefers-reduced-motion 偏好设置。",
  ],
};
