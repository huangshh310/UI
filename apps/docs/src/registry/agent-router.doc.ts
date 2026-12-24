import type { ComponentDoc } from "./registry.types";

export const AGENT_ROUTER_DOC: ComponentDoc = {
  slug: "agent-router",
  name: "Agent Router",
  description:
    "多智能体意图路由拓扑：以定向流光脉冲连接待路由请求、中枢路由节点、人工升级分支与专家智能体任务队列，支持点击改派与单智能体隔离聚焦。",
  category: "ai",
  registryName: "agent-router",
  createdAt: "2026-12-24",
  usage: `import { AgentRouter, type AgentRouterData } from "@/components/ui/agent-router";

export function Example({ data }: { data: AgentRouterData }) {
  return <AgentRouter data={data} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时意图路由与定向流光（默认）",
      description:
        "以三层拓扑呈现工单进入、意图路由中枢、人工升级分支与三名专家智能体任务队列，按周期推进工单流转；点击专家卡片可隔离聚焦对应链路，点击任务卡查看置信度评分并即时改派队列。",
      file: "agent-router/basic.tsx",
    },
    {
      slug: "classic",
      name: "横向三栏布局与 Classic 边框风格",
      description:
        "通过 layout='columns' 与 surface='classic' 将三层拓扑切换为横向三栏排布与显式边框容器，适配宽屏工单值守面板。",
      file: "agent-router/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态占位以及附带重试回调的错误视图。",
      file: "agent-router/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部工单队列适配与改派日志",
      description: "通过 adapter 映射自有工单分流接口数据，并结合 onReroute 监听人工点击改派事件。",
      file: "agent-router/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentRouterData | TSource",
      defaultValue: "—",
      description:
        "完整路由数据 { title?, router, agents, requests, activeRequestId? }；传入 adapter 可适配外部接口结构。",
    },
    {
      name: "layout",
      type: '"lanes" | "columns"',
      defaultValue: '"lanes"',
      description: "切换三层纵向连线拓扑（lanes）或横向三栏排布（columns）。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换发丝阴影通透表面（clean）或显式边框容器（classic）。",
    },
    {
      name: "selectedAgentId / defaultSelectedAgentId / onSelectedAgentChange",
      type: "string | null / (agentId: string | null) => void",
      defaultValue: "null",
      description: "受控或非受控单智能体隔离聚焦状态，聚焦后弱化无关连线与队列。",
    },
    {
      name: "onReroute",
      type: "(requestId: string, targetAgentId: string, previousAgentId?: string) => void",
      defaultValue: "—",
      description: "用户在请求详情浮层点击目标智能体改派时触发；未受控时组件同步迁移队列。",
    },
    {
      name: "onRequestSelect",
      type: "(request: RouterRequest) => void",
      defaultValue: "—",
      description: "点击任意请求卡片打开详情浮层时触发。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description:
        "加载、空态与错误重试视图配置，支持 loadingState / emptyState / errorState 覆盖。",
    },
    {
      name: "labels",
      type: "Partial<AgentRouterLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖标题、状态胶囊、队列标题、评分列表及读屏播报等全部内置文案。",
    },
  ],
  accessibility: [
    "请求详情与改派浮层采用原生 <dialog open aria-modal='true'>，内置 Tab 焦点循环、Escape 关闭与点击外部关闭。",
    "专家智能体卡片使用 aria-pressed 表达隔离聚焦状态，支持 ArrowLeft / ArrowRight / ArrowUp / ArrowDown / Home / End 键盘漫游及 Escape 清除聚焦。",
    "所有装饰性连线与流光 SVG 标记 aria-hidden='true'，改派与聚焦变化通过 aria-live='polite' 区域播报；全部流光与闪烁动画遵循 prefers-reduced-motion。",
  ],
};
