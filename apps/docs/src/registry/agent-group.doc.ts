import type { ComponentDoc } from "./registry.types";

export const AGENT_GROUP_DOC: ComponentDoc = {
  slug: "agent-group",
  name: "Agent Group",
  description:
    "主从智能体聚合胶囊与展开卡片：折叠态为重叠头像胶囊与溢出计数，展开后通过共享布局形变呈现主智能体统领的树形子智能体状态、微光任务与最新协作消息。",
  category: "ai",
  registryName: "agent-group",
  createdAt: "2026-12-24",
  usage: `import { AgentGroup, type AgentGroupData } from "@/components/ui/agent-group";

export function Example({ data }: { data: AgentGroupData }) {
  return <AgentGroup data={data} defaultOpen />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时协作进展与共享布局形变（默认）",
      description:
        "周期推进「定价页发布」主从编组中 6 名子智能体的执行阶段与最新协作消息，展示旋转弧、微光扫过任务文字与消息模糊淡入；点击卡片或收起按钮体验与重叠头像胶囊的无缝形变。",
      file: "agent-group/basic.tsx",
    },
    {
      slug: "classic",
      name: "折叠胶囊与 Classic 滚动树",
      description:
        "并排对比折叠态重叠头像胶囊与 Classic 显式边框展开卡片；当子智能体数量超过 8 项时启用键盘可聚焦滚动列表与底部渐隐遮罩。",
      file: "agent-group/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空数据提示以及附带重试回调的错误视图。",
      file: "agent-group/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部任务负载适配与受控开关",
      description:
        "借助 adapter 映射自有任务编排数据结构，并通过 open 与 onOpenChange 实现外部按钮与组件内部收起操作的双向受控联动。",
      file: "agent-group/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentGroupData | TSource",
      defaultValue: "—",
      description:
        "完整编组数据 { title, lead, agents, message? }；配合 adapter 可直接传入任意后端数据结构。",
    },
    {
      name: "title / lead / agents / message",
      type: "string / GroupAgent / readonly GroupAgent[] / GroupMessage",
      defaultValue: "—",
      description: "快捷字段直传，优先级高于 data 对应字段；当未提供 lead 时组件自动进入空态。",
    },
    {
      name: "max",
      type: "number",
      defaultValue: "4",
      description: "折叠胶囊最多展示的重叠头像数量，自动钳制在 2..6 区间，超出成员汇总为 +N 计数。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控展开状态以及切换回调。",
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
        "加载、空态与错误重试状态配置，支持通过 loadingState / emptyState / errorState 覆盖。",
    },
    {
      name: "labels",
      type: "Partial<AgentGroupLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖收起/展开无障碍标签、统领摘要、工作中徽章、状态名称及数据状态文案。",
    },
  ],
  accessibility: [
    "折叠态为单个语义化 <button aria-expanded='false'>，完整播报标题、主智能体与子智能体人数、工作中与已完成统计。",
    "展开态面板标记 role='group' 与 aria-label，打开时自动将焦点移至 44×44px 触控热区的收起按钮；按 Escape 或点击收起后自动将焦点归还折叠胶囊。",
    "子智能体超过 8 项时滚动容器设置 tabIndex={0} 与高对比焦点环，支持键盘滚动浏览。",
    "所有微光扫过、像素错峰闪烁、旋转弧与布局形变均遵循 prefers-reduced-motion 偏好设置。",
  ],
};
