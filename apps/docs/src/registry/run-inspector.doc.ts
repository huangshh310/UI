import type { ComponentDoc } from "./registry.types";

export const RUN_INSPECTOR_DOC: ComponentDoc = {
  slug: "run-inspector",
  name: "Run Inspector",
  description:
    "多智能体运行观测器区块：顶部汇总任务标题、运行中智能体数量与六维指标卡，主体以双层拓扑树串联编排智能体、旁路监督智能体与子智能体卡片，每张卡片内置迷你调用时间瀑布条、溢出展开与点击即开的内联报错/入参详情抽屉。",
  category: "blocks",
  registryName: "run-inspector",
  createdAt: "2026-12-24",
  usage: `import { RunInspector, type RunInspectorData } from "@/components/ui/run-inspector";

export function Example({ data }: { data: RunInspectorData }) {
  return <RunInspector data={data} defaultCall="cd-4" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 多智能体运行观测拓扑（默认）",
      description:
        "点击任意智能体卡片头部即可将顶部六维指标切换为该智能体作用域并淡化其余节点；点击任一调用行就地展开工具入参、输出摘要或失败报错。",
      file: "run-inspector/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 显式边框与默认定位失败调用",
      description: "以 Classic 显式边框默认选中工程研发智能体并展开失败的结账回归测试调用详情。",
      file: "run-inspector/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空轨迹提示与带重试回调的错误视图。",
      file: "run-inspector/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 外部追踪接口映射与受控调用定位",
      description:
        "通过 adapter 接入外部追踪响应，并演示外部快捷按钮受控定位并展开指定失败调用或编排规划详情。",
      file: "run-inspector/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / adapter",
      type: "RunInspectorData | TSource",
      defaultValue: "—",
      description:
        "包含根编排器 run、可选旁路 supervisor 与时钟 now 的运行轨迹数据或外部适配函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格：clean 为柔和细描边层次，classic 为显式 1px 边框。",
    },
    {
      name: "selected / defaultSelected / onSelectedChange",
      type: "string | null / (id) => void",
      defaultValue: "null",
      description: "受控或非受控选中智能体 ID；选中后顶部六维指标实时收敛到该节点作用域。",
    },
    {
      name: "call / defaultCall / onCallChange",
      type: "string | null / (id) => void",
      defaultValue: "null",
      description: "受控或非受控展开内联详情抽屉的模型或工具调用 ID。",
    },
    {
      name: "formatCost / maxVisibleCalls",
      type: "(amount: number) => string / number",
      defaultValue: "$0.00 / 4",
      description: "成本格式化函数与每张智能体卡片默认可见的调用行数（超出部分可折叠展开）。",
    },
  ],
  accessibility: [
    "顶部六维汇总指标使用语义化 <dl> 与动态作用域 aria-label，标题栏计数使用 aria-live='polite'。",
    "智能体选中按钮使用 aria-pressed，调用行使用 aria-expanded 与 aria-controls 关联内联详情抽屉并支持 Escape 快速收起。",
    "所有运行中旋转与脉冲动效均遵循 prefers-reduced-motion。",
  ],
};
