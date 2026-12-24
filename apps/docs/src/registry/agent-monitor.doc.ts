import type { ComponentDoc } from "./registry.types";

export const AGENT_MONITOR_DOC: ComponentDoc = {
  slug: "agent-monitor",
  name: "Agent Monitor",
  description:
    "单智能体运行监控卡片：聚合模型角色、实时扫光计费、运行态微光活动槽、分段耗时分布条、可展开步骤命令详情、审批确认与折叠工具栈条。",
  category: "ai",
  registryName: "agent-monitor",
  createdAt: "2026-12-24",
  usage: `import { AgentMonitor, type AgentMonitorData } from "@/components/ui/agent-monitor";

export function Example({ data }: { data: AgentMonitorData }) {
  return (
    <AgentMonitor
      data={data}
      onAllow={() => console.log("allow")}
      onDecline={() => console.log("decline")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时发版管线推进与命令审批（默认）",
      description:
        "自动推进发版智能体前 3 步并停在「需你确认」命令审批态；支持点击「允许」或按 Enter 继续完成发布，也可暂停、拒绝、点击任意步骤查看四列详情或折叠为 44px 工具栈条。",
      file: "agent-monitor/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框与折叠工具栈条",
      description:
        "并排对比 Classic 表面展开态（默认展开步骤详情）与 44px 折叠紧凑条；悬停折叠条中的重叠工具图标可上浮预览步骤名称、工具名与耗时。",
      file: "agent-monitor/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空运行提示与附带重试回调的错误视图。",
      file: "agent-monitor/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部运行日志适配与多状态切换",
      description:
        "通过 adapter 将自有运行日志负载映射为组件标准数据，并支持一键切换运行中、需你确认、失败重试与已完成状态。",
      file: "agent-monitor/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "AgentMonitorData | TSource",
      defaultValue: "—",
      description:
        "包含 agent、state、steps、elapsed、cost、ask 与 outcome 的运行监控数据，或配合 adapter 映射外部负载。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换通透微阴影卡片（clean）或显式边框容器（classic）。",
    },
    {
      name: "folded / defaultFolded / onFoldedChange",
      type: "boolean / boolean / (folded: boolean) => void",
      defaultValue: "false",
      description: "受控或非受控切换 340px 展开卡片与 44px 折叠工具栈条。",
    },
    {
      name: "selectedStepId / defaultSelectedStepId / onSelectStep",
      type: "string | null / string | null / (stepId: string | null) => void",
      defaultValue: "null",
      description: "受控或非受控展开指定步骤的四列耗时事实与命令输出详情面板。",
    },
    {
      name: "onPause / onResume / onCancel / onAllow / onDecline / onRestart / onOpenLogs",
      type: "() => void",
      defaultValue: "—",
      description: "底栏运行控制、命令审批确认/拒绝、失败重试与外部日志跳转回调。",
    },
    {
      name: "status / error / onRetry",
      type: "DataStatus / ReactNode / () => void",
      defaultValue: "按数据推导",
      description: "数据加载、空态与错误重试视图配置，由 DataState 统一承载。",
    },
    {
      name: "labels",
      type: "Partial<AgentMonitorLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖各运行态标签、按钮文字、步骤详情列名与无障碍播报文案。",
    },
  ],
  accessibility: [
    "分段耗时条提供自然语言 aria-label 概括总耗时、分段数与当前状态，每个分段和步骤行均为可键盘聚焦按钮并与悬停态双向联动。",
    "步骤详情采用语义化 <section> 展示四列事实网格与可键盘滚动的等宽命令输出框，按 Escape 优先关闭详情。",
    "等待审批态支持卡片内按 Enter 触发允许、按 Escape 触发拒绝；折叠与展开切换后自动将焦点移至对应触发按钮。",
    "呼吸像素点、文字与费用扫光、运行分段流光及布局过渡均遵循 prefers-reduced-motion 偏好设置。",
  ],
};
