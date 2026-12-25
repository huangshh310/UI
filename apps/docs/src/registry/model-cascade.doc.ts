import type { ComponentDoc } from "./registry.types";

export const MODEL_CASCADE_DOC: ComponentDoc = {
  slug: "model-cascade",
  name: "Model Cascade",
  description:
    "模型级联路由拓扑：将请求按极速抽取模型、大型推理模型与人工复核组三级逐层分发，以落点方块矩阵、动态流光连线与底栏基线对比呈现早退占比、每千次成本、中位耗时与节省比例。",
  category: "ai",
  registryName: "model-cascade",
  createdAt: "2026-12-24",
  usage: `import { ModelCascade, type ModelCascadeData } from "@/components/ui/model-cascade";

export function Example({ data }: { data: ModelCascadeData }) {
  return <ModelCascade data={data} window={120} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时票据级联路由与早退矩阵（默认）",
      description:
        "以 96 条初始分布（82 / 9 / 5）起步并低频流转覆盖三级的票据请求；请求在第 1 级早退或逐级升级至第 2/3 级时，对应连线、端口圆点与层级光晕同步点亮。",
      file: "model-cascade/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框表面风格",
      description:
        "通过 surface='classic' 切换为显式边框与轻量阴影的卡片容器，适配财务票据审计与监控工作台。",
      file: "model-cascade/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态占位与带重试按钮的错误提示状态。",
      file: "model-cascade/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部路由报表适配与基线切换",
      description:
        "通过 adapter 映射外部接口字段并演示第 3 级人工复核终审路径全亮，同时可动态切换 baseline 重新计算对比基线与节省比例。",
      file: "model-cascade/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "ModelCascadeData | TSource",
      defaultValue: "—",
      description:
        "级联拓扑数据 { tiers, requests, latest? }；传入 adapter 可将任意外部数据结构转换为组件契约。",
    },
    {
      name: "baseline",
      type: "string | { costPer1k: number; latencyMs: number }",
      defaultValue: "最后一级模型层",
      description:
        "指定成本与耗时的对比基线，可传层级 id 或显式 { costPer1k, latencyMs }，切换后实时重算节省百分比。",
    },
    {
      name: "window",
      type: "number",
      defaultValue: "120",
      description: "滑动统计窗口上限，仅保留最近 N 条请求用于绘制落点方块矩阵与计算汇总指标。",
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
        "加载、空态与错误重试状态配置，支持 loadingState / emptyState / errorState 覆盖。",
    },
    {
      name: "labels",
      type: "Partial<ModelCascadeLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖区域无障碍标签、默认来源、费用格式化与底栏指标标题等全部内置文案。",
    },
  ],
  accessibility: [
    "整体拓扑使用原生 <section>、单据与层级卡使用原生 <article>，层级占比与底栏三格汇总使用原生 <dl> 与 <output>，避免在 <div> 上滥用 ARIA role。",
    "全部连线与脉冲流光 SVG 标记 aria-hidden='true'，垂直虚线渐变采用 userSpaceOnUse 避免零宽失效，且严格遵循 prefers-reduced-motion。",
    "三色胶囊（蓝/紫/玫红）与绿色节省百分比均使用项目 --ui-* 语义色与 11% 柔和底色，在浅色与深色主题下保持清晰对比度。",
  ],
};
