import ModelFitBasicDemo from "@/demos/model-fit/basic";
import ModelFitClassicDemo from "@/demos/model-fit/classic";
import type { ComponentDoc } from "./registry.types";

export const MODEL_FIT_DOC: ComponentDoc = {
  slug: "model-fit",
  name: "Model Fit",
  description:
    "根据本机可用显存或统一内存上限，按 Q4/Q5/Q8/F16 量化精度实时评估本地大模型的运行适配度、内存占用进度条与可运行汇总。",
  category: "ai",
  registryName: "model-fit",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ModelFit } from "@/components/ui/model-fit";

<ModelFit
  machine={{ name: "MacBook Pro · M3 Max", total: 36, free: 24 }}
  models={[{ id: "llama-8b", name: "Llama 3.1 8B", params: 8 }]}
  defaultQuant="q4"
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 本机内存适配评估与量化切换",
      description:
        'surface="clean" 风格：顶部本机硬件摘要与 Q4/Q5/Q8/F16 切换胶囊，实时重算每个模型的适配档位（流畅/良好/偏紧/超出）与内存占用条。',
      file: "model-fit/basic.tsx",
      Demo: ModelFitBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 实心圆角徽章与高对比度轨道",
      description:
        'surface="classic" 风格：16px 圆角卡片、胶囊态适配徽章与平滑布局过渡，默认以 Q5 精度对比各参数量级模型。',
      file: "model-fit/classic.tsx",
      Demo: ModelFitClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "machine",
      type: "FitMachine",
      defaultValue: "必填",
      description: "目标硬件规格：名称、总内存（GB）与可用上限（GB）。",
    },
    {
      name: "models",
      type: "FitModel[]",
      defaultValue: "必填",
      description: "候选模型列表，含参数量（B）与可选各量化实测体积。",
    },
    {
      name: "quants",
      type: "FitQuant[]",
      defaultValue: "Q4 / Q5 / Q8 / F16",
      description: "自定义量化精度选项及每参数位数。",
    },
    {
      name: "quant / defaultQuant / onQuantChange",
      type: "string / string / (q: string) => void",
      defaultValue: '"q4"',
      description: "受控或非受控的当前量化精度选择。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "根容器采用 article 语义与 aria-label 标识，避免多实例页面地标冲突。",
    "量化精度切换采用 fieldset 与 aria-pressed 按钮组，键盘 Tab 与空格可切换。",
    "内存进度条与装饰图标标记 aria-hidden，数值列使用 tabular-nums 防止跳动。",
  ],
};
