import type { ComponentDoc } from "./registry.types";

export const TOOL_CALL_LENS_DOC: ComponentDoc = {
  slug: "tool-call-lens",
  name: "Tool Call Lens",
  description:
    "工具调用延迟透视面板：以时间 × 对数延迟高分屏条形画布呈现高频工具调用分布，支持拖拽框选、平移与缩放时间窗、键盘边界微调、结果筛选隔离重算以及事故自动解读。",
  category: "ai",
  registryName: "tool-call-lens",
  createdAt: "2026-12-24",
  usage: `import { ToolCallLens, type ToolCallLensData } from "@/components/ui/tool-call-lens";

export function Example({ data }: { data: ToolCallLensData }) {
  return <ToolCallLens data={data} defaultRange="7d" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "延迟分布画布与可拖拽刷选时间窗（默认）",
      description:
        "默认开启限流事故时间窗，联动展示 p95 指标、较基线变慢徽章、信号蓝时间窗胶囊、智能体事故解读、结果筛选胶囊与三格汇总统计卡片，并支持切换 24h / 7d / 30d 周期。",
      file: "tool-call-lens/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框表面风格",
      description:
        "通过 surface='classic' 切换为显式边框与轻量阴影卡片，适配高对比度监控与排障工作台。",
      file: "tool-call-lens/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态占位与带重试回调的错误提示视图。",
      file: "tool-call-lens/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部审计流水适配与自定义解读",
      description:
        "通过 adapter 适配外部权限审计调用流，自动呈现「已拒绝」结果筛选胶囊，并使用 explain 回调按框选摘要动态生成解读文案。",
      file: "tool-call-lens/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "ToolCallLensData | TSource",
      defaultValue: "—",
      description:
        "工具调用数据 { title?, subtitle?, events, domain?, intro?, notes?, ranges?, baselineP95? }；传入 adapter 可适配外部接口结构。",
    },
    {
      name: "range / defaultRange / onRangeChange",
      type: '"24h" | "7d" | "30d" / (range) => void',
      defaultValue: '"7d"',
      description: "受控或非受控统计时间周期切换配置，点击顶栏周期按钮时回调最新周期。",
    },
    {
      name: "slowAfter",
      type: "number",
      defaultValue: "500",
      description: "自动判定为「偏慢」的延迟阈值（单位 ms），当事件未显式标记异常或拒绝时生效。",
    },
    {
      name: "explain",
      type: "(summary: ToolCallLensWindowSummary) => string | undefined",
      defaultValue: "—",
      description: "覆盖内置事故备注匹配与自动诊断文案的自定义解读回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "切换发丝阴影通透卡片（clean）或显式边框容器（classic）。",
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
      type: "Partial<ToolCallLensLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖标题、副标题、趋势徽章、滑块无障碍名称、解读引导与统计项等全部内置文案。",
    },
  ],
  accessibility: [
    "周期切换与结果筛选胶囊组采用原生 <fieldset> 与 <button type='button' aria-pressed>，不使用模拟容器角色。",
    "时间窗起止边界通过原生 <input type='range' aria-label='时间窗起点'> 与 <input type='range' aria-label='时间窗终点'> 暴露给键盘与读屏设备，支持 ArrowLeft / ArrowRight / Home / End 微调与 Escape 快速清除框选。",
    "解读栏与关键统计数值使用原生 <output> 语义呈现，画布高分屏渲染带空上下文保护，所有过渡动画遵循 prefers-reduced-motion。",
  ],
};
