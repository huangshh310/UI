import type { ComponentDoc } from "./registry.types";

export const MODEL_FIT_DOC: ComponentDoc = {
  slug: "model-fit",
  name: "Model Fit",
  description:
    "根据本机可用显存或统一内存上限，按 Q4/Q5/Q8/F16 量化精度实时评估本地大模型的运行适配度、内存占用进度条与可运行汇总；支持 adapter 转换与加载/空/错误状态。",
  category: "ai",
  registryName: "model-fit",
  usage: `import { ModelFit, type ModelFitData } from "@/components/ui/model-fit";

interface NodeSpec {
  name: string;
  vramTotal: number;
  vramFree: number;
  models: { id: string; label: string; paramsB: number }[];
}

const toFitData = (node: NodeSpec): ModelFitData => ({
  machine: { name: node.name, total: node.vramTotal, free: node.vramFree },
  models: node.models.map((m) => ({ id: m.id, name: m.label, params: m.paramsB })),
});

export function LocalFitCard({ spec, isLoading, error, retry }: {
  spec?: NodeSpec;
  isLoading: boolean;
  error?: string;
  retry: () => void;
}) {
  return (
    <ModelFit
      data={spec}
      adapter={toFitData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={retry}
      defaultQuant="Q4"
      onQuantChange={(q) => console.log("quant:", q)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 本机内存适配评估与量化切换",
      description:
        'surface="clean" 风格：顶部本机硬件摘要与 Q4/Q5/Q8/F16 切换胶囊，实时重算每个模型的适配档位（流畅/良好/偏紧/超出）与内存占用条。',
      file: "model-fit/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动模型网格的加载骨架、空态与带重试的错误态；顶部硬件栏与量化切换保持可见。",
      file: "model-fit/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有节点探测接口",
      description:
        "data 直接传入节点硬件探测响应，通过 adapter 转换为 ModelFitData，并覆盖数值与文案。",
      file: "model-fit/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 实心圆角徽章与高对比度轨道",
      description:
        'surface="classic" 风格：18px 圆角卡片与胶囊态量化切换，默认以 Q5 精度对比各参数量级模型。',
      file: "model-fit/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ModelFitData | TSource",
      defaultValue: "—",
      description:
        "评估数据：machine 硬件规格与 models 候选模型列表；缺省或模型列表为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ModelFitData",
      defaultValue: "—",
      description: "把自有接口结构转换为 ModelFitData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有模型为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "quants",
      type: "FitQuant[]",
      defaultValue: "Q4 / Q5 / Q8 / F16",
      description: "自定义量化精度选项及每参数位数。",
    },
    {
      name: "quant",
      type: "string",
      defaultValue: "—",
      description: "受控的当前量化精度 id。",
    },
    {
      name: "defaultQuant",
      type: "string",
      defaultValue: "quants[0].id",
      description: "非受控的初始量化精度 id。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "formatValue",
      type: "(gb: number) => string",
      defaultValue: "保留一位小数",
      description: "覆盖显存占用与容量数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<ModelFitLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、量化组名、适配等级、汇总与 DataState 文案。",
    },
    {
      name: "onQuantChange",
      type: "(quant: string) => void",
      defaultValue: "—",
      description: "切换量化精度时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "根容器采用 article 语义与 aria-label 标识，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "量化精度切换采用 fieldset 与 aria-pressed 按钮组，支持左右方向键、Home/End 与空格切换。",
    "适配等级提供独立读屏文案，内存进度条与装饰图标标记 aria-hidden，数值列使用 tabular-nums 防止跳动。",
  ],
};
