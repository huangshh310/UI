import type { ComponentDoc } from "./registry.types";

export const AGENT_OVERVIEW_DOC: ComponentDoc = {
  slug: "agent-overview",
  name: "Agent Overview",
  description:
    "单智能体六宫格运行概览仪表盘区块：在 2×3 响应式网格中组合复用工具调用点阵、本周耗时切片、单次运行 Token 预算、响应延迟区间、实时迁移进度与下次计划运行时间窗六张遥测卡片。",
  category: "blocks",
  registryName: "agent-overview",
  createdAt: "2026-12-24",
  usage: `import { AgentOverview, type AgentOverviewData } from "@/components/ui/agent-overview";

export function Example({ data }: { data: AgentOverviewData }) {
  return (
    <AgentOverview
      data={data}
      liveSimulation
      onOpenCard={(card) => console.log("open", card)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 六宫格智能体遥测概览（默认）",
      description:
        "2×3 响应式容器网格统一呈现工具调用点阵、本周耗时分布、单次运行 Token 预算、响应耗时区间、实时数据迁移进度与可拖拽调整的下次计划运行时间窗。",
      file: "agent-overview/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 风格与超限预警展示",
      description:
        "启用 Classic 托盘层次与可选顶部标题栏，展示单次 Token 超预算柱条、p95 响应延迟超标提示与运行中窗口阶段。",
      file: "agent-overview/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换聚合加载骨架、空遥测提示与带重试回调的错误视图。",
      file: "agent-overview/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部快照映射与回调联动",
      description:
        "通过 adapter 将外部监控聚合接口映射为 AgentOverviewData，并联动展示窗口拖拽受控值与六卡下钻回调。",
      file: "agent-overview/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentOverviewData | TSource",
      defaultValue: "—",
      description: "六张遥测卡片的聚合数据源及可选外部接口适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "卡片外观风格：clean 为 12px 外壳与 2px 细描边托盘，classic 为 16px 外壳与 4px 托盘。",
    },
    {
      name: "title / subtitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "可选顶部标题与说明文案；均未传入时不渲染顶栏，直接呈现六宫格卡片。",
    },
    {
      name: "showCardActions",
      type: "boolean",
      defaultValue: "true",
      description: "是否在六张卡片右上角展示「打开 →」操作按钮。",
    },
    {
      name: "onOpenCard",
      type: "(card: AgentOverviewCardKey) => void",
      defaultValue: "—",
      description: "点击任一卡片右上角操作按钮时触发，返回对应卡片键名。",
    },
    {
      name: "windowValue / onWindowChange",
      type: "RunWindowValue / (value: [number, number]) => void",
      defaultValue: "—",
      description: "受控读取或监听「下次计划运行」时间窗口的拖拽、缩放与键盘步进变更。",
    },
    {
      name: "selectedToolCell / activeTimeSliceId / selectedBudgetRunId",
      type: "受控选中态与变更回调",
      defaultValue: "—",
      description: "透传并联动工具调用点阵、本周耗时切片与 Token 预算柱条的交互高亮态。",
    },
    {
      name: "liveSimulation / liveIntervalMs",
      type: "boolean / number",
      defaultValue: "false / 2200",
      description: "开启后在未开启减弱动效时定时平滑推进工具调用、耗时切片与迁移进度仿真。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"智能体运行概览"',
      description: "外层 <section> 地标无障碍名称，未传入时自动附加唯一实例标识。",
    },
  ],
  accessibility: [
    "外层使用语义化 <section aria-label> 并结合 useId() 保持多实例页面地标唯一名称。",
    "六张遥测卡片完整继承底层组件的无障碍交互契约：点阵与柱状图支持键盘方向键下钻、耗时切片支持键盘聚焦联动、迁移进度条提供 progressbar 读屏语义、运行窗口与左右手柄支持键盘步进调整。",
    "全面遵循 prefers-reduced-motion: reduce，开启系统减弱动效时自动暂停实时仿真与流光动画。",
  ],
};
