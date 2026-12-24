import type { ComponentDoc } from "./registry.types";

export const AGENT_OPS_SIDEBAR_DOC: ComponentDoc = {
  slug: "agent-ops-sidebar",
  name: "Agent Ops Sidebar",
  description:
    "智能体运维侧边导航栏区块：集成工作区切换与 272px/56px 窄轨折叠过渡、快捷检索与待审批计数导航、带 3×3 像素活跃标与工具链叠放芯片的置顶智能体卡片、独立启停开关、24 小时运行与重试柱状图及底部运维人员栏。",
  category: "blocks",
  registryName: "agent-ops-sidebar",
  createdAt: "2026-12-24",
  usage: `import { AgentOpsSidebar, type AgentOpsSidebarData } from "@/components/ui/agent-ops-sidebar";

export function Example({ data }: { data: AgentOpsSidebarData }) {
  return (
    <div className="h-[648px]">
      <AgentOpsSidebar
        data={data}
        defaultActiveId="lead-qualifier"
        liveTicker
        onActiveChange={(id, meta) => console.log(id, meta.label)}
      />
    </div>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 智能体运维双栏窗口（默认）",
      description:
        "左侧 272px 极简侧边栏搭配右侧联动预览画布：支持导航与置顶智能体选中联动、右上角开关独立启停、24 小时重试柱悬浮提示、实时运行增量跳动及 56px 窄轨折叠。",
      file: "agent-ops-sidebar/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边界层次与工具链溢出模式",
      description:
        "以 Classic 边框投影呈现多置顶智能体、超出 4 枚工具自动折叠为 +N 计数芯片以及偶发波动告警状态点。",
      file: "agent-ops-sidebar/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空导航提示与带重试回调的错误视图。",
      file: "agent-ops-sidebar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部监控接口映射与受控折叠",
      description:
        "通过 adapter 将外部接口负载转换为 AgentOpsSidebarData，并演示外部按钮受控切换展开与窄轨折叠状态。",
      file: "agent-ops-sidebar/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentOpsSidebarData | TSource",
      defaultValue: "—",
      description:
        "可选结构化数据源与外部接口适配函数；也可通过 workspace、navItems、pinnedAgents、activity、user 单独传入。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉风格：clean 为 0.5px 内嵌细描边，classic 为显式边框与层次阴影。",
    },
    {
      name: "activeId / defaultActiveId",
      type: "string",
      defaultValue: "首个置顶智能体",
      description: "受控或非受控当前激活的导航项或置顶智能体 ID。",
    },
    {
      name: "onActiveChange",
      type: "(id: string, meta: AgentOpsActiveMeta) => void",
      defaultValue: "—",
      description: "切换选中导航项或置顶智能体时触发，返回目标 ID 与类型/标签元信息。",
    },
    {
      name: "collapsed / defaultCollapsed",
      type: "boolean",
      defaultValue: "false",
      description: "受控或非受控折叠窄轨状态（展开 272px，收起 56px）。",
    },
    {
      name: "onCollapsedChange",
      type: "(collapsed: boolean) => void",
      defaultValue: "—",
      description: "点击头部折叠/展开按钮时触发。",
    },
    {
      name: "onToggleAgent",
      type: "(agentId: string, enabled: boolean) => void",
      defaultValue: "—",
      description: "点击置顶智能体卡片右上角独立开关时触发，不干扰底层卡片选中状态。",
    },
    {
      name: "onQuickFind",
      type: "() => void",
      defaultValue: "—",
      description: "点击不可选快捷动作导航项（如「查找智能体」）时触发。",
    },
    {
      name: "liveTicker / liveIntervalMs",
      type: "boolean / number",
      defaultValue: "false / 2800",
      description: "开启后定时平滑递增启用中智能体运行次数及当前时段柱高（遵循减弱动效偏好）。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"智能体运维导航"',
      description: "外层 <aside> 地标无障碍名称，未传入时自动附加唯一实例标识。",
    },
  ],
  accessibility: [
    '外层 <aside> 与主导航 <nav> 均结合 useId() 保持多实例页面地标唯一名称；当前激活导航项与智能体按钮标注 aria-current="page"。',
    '置顶智能体启停按钮采用原生 <button role="switch" aria-checked> 并阻断冒泡，键盘与点击均可独立启停而不误切换当前页面。',
    "24 小时运行直方图基于原生 <fieldset> 与 24 个漫游 tabIndex <button> 实现，支持 ArrowLeft / ArrowRight / Home / End / Escape 键盘浏览时段详情并完整遵循 prefers-reduced-motion。",
  ],
};
