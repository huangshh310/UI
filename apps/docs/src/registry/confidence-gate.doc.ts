import type { ComponentDoc } from "./registry.types";

export const CONFIDENCE_GATE_DOC: ComponentDoc = {
  slug: "confidence-gate",
  name: "Confidence Gate",
  description:
    "置信度门禁分流拓扑：将决策置信度分布绘制为 10 列点阵直方图，通过原生滑块实时调节自动执行与人工复核的阈值分界，联动流光分支、准确率与异常拦截指标。",
  category: "ai",
  registryName: "confidence-gate",
  createdAt: "2026-12-24",
  usage: `import { ConfidenceGate, type ConfidenceGateData } from "@/components/ui/confidence-gate";

export function Example({ data }: { data: ConfidenceGateData }) {
  return <ConfidenceGate data={data} defaultThreshold={0.85} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时决策流与交互式阈值门禁（默认）",
      description:
        "以三列连线拓扑连接最新输入事件、10 列点阵直方图与自动执行/人工复核目标卡；支持低频流转新事件、拖拽或键盘调节阈值线并实时重算自动放行率、准确率与异常拦截数。",
      file: "confidence-gate/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 边框表面风格",
      description:
        "通过 surface='classic' 切换为显式边框与轻量阴影的卡片容器，适配高对比度工单审核工作台。",
      file: "confidence-gate/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 正常、加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态占位与带重试回调的错误提示视图。",
      file: "confidence-gate/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部理赔风控流适配与低置信分流",
      description:
        "通过 adapter 将外部风控记录映射为门禁数据模型，并演示最新决策低于阈值时分数胶囊切为玫红并点亮下方人工复核分支。",
      file: "confidence-gate/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "ConfidenceGateData | TSource",
      defaultValue: "—",
      description:
        "门禁决策数据 { model?, decisions, latest?, autoTarget?, humanTarget? }；传入 adapter 可适配外部接口结构。",
    },
    {
      name: "threshold / defaultThreshold / onThresholdChange",
      type: "number / number / (threshold: number) => void",
      defaultValue: "0.85",
      description: "受控或非受控置信度分界阈值，拖动或键盘调节滑块时实时重算指标并回调最新阈值。",
    },
    {
      name: "min",
      type: "number",
      defaultValue: "0.5",
      description: "直方图横轴下界（范围 0~0.9），与 1.00 之间等分为 10 个统计桶。",
    },
    {
      name: "window",
      type: "number",
      defaultValue: "80",
      description: "滑动统计窗口上限，仅保留最近 N 条决策参与点阵图绘制与指标统计。",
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
        "加载、空态与错误重试视图配置，支持 loadingState / emptyState / errorState 覆盖。",
    },
    {
      name: "labels",
      type: "Partial<ConfidenceGateLabels>",
      defaultValue: "简体中文默认文案",
      description: "覆盖模型标题、分支标题、指标项、滑块无障碍标签及状态提示等全部内置文案。",
    },
  ],
  accessibility: [
    "阈值调节使用原生 <input type='range'> 覆盖于直方图区域，原生支持鼠标拖拽与 ArrowLeft / ArrowRight / PageUp / PageDown / Home / End 键盘操作，并提供动态 aria-valuetext 播报当前阈值与自动放行比例。",
    "键盘聚焦阈值滑块时，顶部蓝色阈值旗标通过 :focus-visible 显示高对比度焦点环。",
    "所有连线与流光 SVG 标记 aria-hidden='true'，底栏指标与目标计数采用原生 <dl> 与 <output>；全部流光脉冲严格遵循 prefers-reduced-motion。",
  ],
};
