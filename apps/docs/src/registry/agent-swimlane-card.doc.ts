import type { ComponentDoc } from "./registry.types";

export const AGENT_SWIMLANE_CARD_DOC: ComponentDoc = {
  slug: "agent-swimlane-card",
  name: "Agent Swimlane Card",
  description:
    "多智能体交接泳道任务卡片：折叠态为双行紧凑摘要按钮，展开后实时滚动呈现多泳道计划蓝图、智能体着色进度条、跨泳道正交交接连线与四项运行指标。",
  category: "ai",
  registryName: "agent-swimlane-card",
  createdAt: "2026-12-24",
  usage: `import { AgentSwimlaneCard, type AgentSwimlaneCardData } from "@/components/ui/agent-swimlane-card";

export function Example({ data }: { data: AgentSwimlaneCardData }) {
  return <AgentSwimlaneCard data={data} defaultOpen running />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时交接泳道与循环回放（默认）",
      description:
        "实时推进「定价页改版」3 名智能体、5 个步骤与 4 次跨泳道交接，展示半窗自动左移时间轴、着色进度条白光扫掠、正交交接连线点亮、顶部折叠切换与更多操作菜单。",
      file: "agent-swimlane-card/basic.tsx",
    },
    {
      slug: "classic",
      name: "折叠双行卡片与 Classic 展开态",
      description:
        "并排对比 79px 高度的双行折叠摘要按钮（含活跃智能体微光名称与右侧重叠像素头像堆）与 Classic 显式边框展开泳道卡片。",
      file: "agent-swimlane-card/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空数据提示以及附带重试回调的错误视图。",
      file: "agent-swimlane-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部任务流适配与受控时间轴",
      description:
        "借助 adapter 映射自有流水线负载，并通过受控 time 滑块与 priority 切换实时观察交接连线与底部四项指标变化。",
      file: "agent-swimlane-card/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentSwimlaneCardData | TSource",
      defaultValue: "—",
      description:
        "完整任务泳道数据 { title, priority?, agents, steps, duration?, menuItems? }；配合 adapter 可接入外部任务流负载。",
    },
    {
      name: "title / priority / agents / steps / menuItems",
      type: "快捷直传字段",
      defaultValue: "—",
      description: "快捷字段直传，优先级高于 data 对应字段；缺少 agents 或 steps 时自动进入空态。",
    },
    {
      name: "time / defaultTime / onTimeChange",
      type: "number / number / (time: number) => void",
      defaultValue: "0",
      description: "受控或非受控当前播放时间（秒）及变更回调。",
    },
    {
      name: "running / loop / speed / windowSpan",
      type: "boolean / boolean / number / number",
      defaultValue: "false / true / 1 / 20",
      description: "控制实时计时推进、到达末尾后自动循环重播、播放倍率以及可视时间窗跨度（秒）。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控展开态及切换回调。",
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
      type: "Partial<AgentSwimlaneCardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖四项运行指标标题、优先级文案、折叠/展开及菜单无障碍标签与数据状态文案。",
    },
  ],
  accessibility: [
    "折叠态为单个语义化 <button aria-expanded='false'>，完整播报任务标题、进度百分比、当前活跃智能体与已运行时长。",
    "展开态容器使用 <section aria-label> 标识区域，按 Escape 自动折叠并将焦点归还折叠按钮。",
    "左侧智能体像素点阵按钮支持悬停与键盘聚焦展示角色名 role='tooltip'，并通过 aria-describedby 关联。",
    "右上角更多操作下拉菜单实现 role='menu' 与 role='menuitem'，支持 ArrowDown / ArrowUp / Enter / Escape 键盘导航，关闭后焦点回到触发按钮。",
    "活动步骤扫掠、3×3 像素呼吸、微光文字与实时计时推进均遵循 prefers-reduced-motion 偏好设置。",
  ],
};
