import StepperFormBasicDemo from "@/demos/stepper-form/basic";
import StepperFormClassicDemo from "@/demos/stepper-form/classic";
import type { ComponentDoc } from "./registry.types";

export const STEPPER_FORM_DOC: ComponentDoc = {
  slug: "stepper-form",
  name: "Stepper Form",
  description:
    "多步骤分步表单向导，内置步骤进度条、逐页表单校验、方向感知切换动效、标签输入（StepperTags）、方案卡片单选（StepperChoices）、摘要回跳编辑（StepperReview）与完成态。",
  category: "forms",
  registryName: "stepper-form",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { StepperForm, StepperField, StepperInput } from "@/components/ui/stepper-form";

<StepperForm
  steps={steps}
  initialValues={{ name: "" }}
  onComplete={async (values) => console.log(values)}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 四步工作区创建向导",
      description:
        'surface="clean" 风格：覆盖工作区信息校验、成员邮箱标签录入、计费方案单选、摘要一键跳回修改与创建成功态。',
      file: "stepper-form/basic.tsx",
      Demo: StepperFormBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 双层托盘与方案选择态",
      description:
        'surface="classic" 风格：外层托盘表面搭配高对比度方案选择卡片，默认从第 3 步展示。',
      file: "stepper-form/classic.tsx",
      Demo: StepperFormClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "steps",
      type: "StepperStepConfig<V>[]",
      defaultValue: "必填",
      description: "步骤配置数组，含标题、校验函数与内容渲染器。",
    },
    { name: "initialValues", type: "V", defaultValue: "必填", description: "表单初始值对象。" },
    {
      name: "onComplete / success",
      type: "(values: V) => void | Promise<void> / (values: V, reset: () => void) => ReactNode",
      defaultValue: "—",
      description: "末步提交回调与提交成功后的结果视图。",
    },
    {
      name: "step / initialStep / onStepChange",
      type: "number / number / (s: number) => void",
      defaultValue: "0",
      description: "受控或初始步骤索引与切换回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "步骤指示栏对当前步骤标记 aria-current='step'，表单错误通过行内提示即时呈现。",
    "配套组件 StepperChoices 使用原生按钮与 aria-pressed 表达单选态，步骤切换动画尊重 prefers-reduced-motion。",
  ],
};
