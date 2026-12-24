import type { ComponentDoc } from "./registry.types";

export const AUTOMATION_SIDEBAR_DOC: ComponentDoc = {
  slug: "automation-sidebar",
  name: "Automation Sidebar",
  description:
    "自动化工作流侧边导航栏区块：集成工作区切换与版本胶囊、272px/56px 窄轨折叠、新建工作流主按钮与搜索触发器、实时运行脉冲导航、双应用重叠图标与最近 8 次运行状态条的置顶工作流列表、月度任务额度进度卡及底部人员栏。",
  category: "blocks",
  registryName: "automation-sidebar",
  createdAt: "2026-12-24",
  usage: `import { AutomationSidebar, type AutomationSidebarData } from "@/components/ui/automation-sidebar";

export function Example({ data }: { data: AutomationSidebarData }) {
  return (
    <div className="h-[648px]">
      <AutomationSidebar
        data={data}
        defaultCurrent="flow-lead-crm"
        onSearch={() => console.log("search")}
        onSelect={(id, meta) => console.log(id, meta.label)}
      />
    </div>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 自动化工作流双栏窗口（默认）",
      description:
        "左侧 272px 侧边栏搭配右侧联动预览画布：支持实时运行脉冲点、双应用重叠图标、最近 8 次运行状态竖条、已暂停态、月度额度进度卡与 56px 窄轨折叠。",
      file: "automation-sidebar/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框层次与高水位额度告警",
      description:
        "展示 Classic 视觉表面、任务额度超过 90% 时进度条切换为粉色高水位提示以及十万级以上大数缩写。",
      file: "automation-sidebar/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空导航提示与带重试回调的错误视图。",
      file: "automation-sidebar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部编排引擎映射与受控折叠",
      description:
        "通过 adapter 将外部编排引擎结构转换为 AutomationSidebarData，并演示外部按钮受控切换展开与窄轨状态。",
      file: "automation-sidebar/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AutomationSidebarData | TSource",
      defaultValue: "—",
      description:
        "结构化数据源与外部适配函数，也支持通过 workspace、nav、flows、usage、user 独立覆写。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格：clean 为 0.5px 内嵌细描边，classic 为显式边框与层次阴影。",
    },
    {
      name: "current / defaultCurrent / onSelect",
      type: "string / (id, meta) => void",
      defaultValue: "首个置顶工作流",
      description: "受控或非受控当前激活的导航或工作流 ID 及选中回调。",
    },
    {
      name: "collapsed / defaultCollapsed / onCollapsedChange",
      type: "boolean / (collapsed) => void",
      defaultValue: "false",
      description: "受控或非受控 56px 窄轨折叠状态；收起后自动隐藏次级文本、重叠第二图标与额度卡。",
    },
    {
      name: "create / onSearch",
      type: "AutomationCreateAction / () => void",
      defaultValue: "—",
      description: "顶部深色新建工作流主按钮与右侧方形搜索触发器。",
    },
    {
      name: "flows",
      type: "AutomationFlowsGroup",
      defaultValue: "—",
      description:
        "置顶工作流列表，支持双应用磁贴、3×3 智能体像素标、最近 8 次运行状态条与暂停态。",
    },
    {
      name: "usage",
      type: "AutomationUsageMeter",
      defaultValue: "—",
      description:
        "月度任务运行额度进度卡，使用率达到 90% 自动切换粉色高亮并在大数时保留完整千分位提示。",
    },
  ],
  accessibility: [
    '外层 <aside> 与主导航 <nav> 均结合 useId() 保持唯一无障碍地标名称；当前激活行标注 aria-current="page"。',
    "每条置顶工作流将最近 8 次运行状态条聚合为可读无障碍摘要（成功/失败/跳过/运行中次数或已暂停），装饰性竖条与脉冲点标记 aria-hidden。",
    "所有宽度过渡、脉冲点与运行中呼吸动效均完整响应 prefers-reduced-motion。",
  ],
};
