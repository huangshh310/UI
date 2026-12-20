import type { ComponentDoc } from "./registry.types";

export const STEPPER_FORM_DOC: ComponentDoc = {
  slug: "stepper-form",
  name: "Stepper Form",
  description:
    "多步骤分步表单向导，内置步骤进度条、逐页表单校验、方向感知切换动效、标签输入（StepperTags）、方案卡片单选（StepperChoices）、摘要回跳编辑（StepperReview）与完成态；步骤与表单值均支持受控 / 非受控，文案经 labels 覆盖。",
  category: "forms",
  registryName: "stepper-form",
  usage: `import { useState } from "react";
import { StepperForm, StepperField, StepperInput, type StepperStepConfig } from "@/components/ui/stepper-form";

interface Values {
  name: string;
}

const steps: StepperStepConfig<Values>[] = [
  {
    id: "name",
    title: "工作区",
    validate: (v) => (v.name.trim() ? undefined : { name: "请填写名称" }),
    render: ({ values, setValues, errors }) => (
      <StepperField name="name" label="工作区名称" error={errors.name}>
        <StepperInput value={values.name} onChange={(e) => setValues({ name: e.target.value })} />
      </StepperField>
    ),
  },
];

export function CreateWorkspace({ draft, onDraftChange, submit }: {
  draft: Values;
  onDraftChange: (values: Values) => void;
  submit: (values: Values) => Promise<void>;
}) {
  const [step, setStep] = useState(0);
  return (
    <StepperForm
      steps={steps}
      step={step}
      onStepChange={setStep}
      values={draft}
      defaultValues={{ name: "" }}
      onValuesChange={onDraftChange}
      onComplete={submit}
      labels={{ submit: "创建工作区" }}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 四步工作区创建向导",
      description:
        'surface="clean" 风格：覆盖工作区信息校验、成员邮箱标签录入、计费方案单选、摘要一键跳回修改与创建成功态。',
      file: "stepper-form/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 双层托盘与方案选择态",
      description:
        'surface="classic" 风格：外层托盘表面搭配高对比度方案选择卡片，默认从第 3 步展示。',
      file: "stepper-form/classic.tsx",
      directory: false,
    },
    {
      slug: "controlled",
      name: "受控 · 步骤与表单值由使用者持有",
      description:
        "step / onStepChange 与 values / onValuesChange 受控，外部同步展示当前步骤与草稿；提交返回 Promise 时展示提交中状态。",
      file: "stepper-form/controlled.tsx",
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
    { name: "values", type: "V", defaultValue: "—", description: "受控的表单值。" },
    {
      name: "defaultValues",
      type: "V",
      defaultValue: "必填",
      description: "非受控的初始表单值；受控时作为 reset 的回退值。",
    },
    { name: "step", type: "number", defaultValue: "—", description: "受控的当前步骤索引。" },
    {
      name: "defaultStep",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始步骤索引。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用步骤回跳与全部导航按钮。",
    },
    {
      name: "success",
      type: "(values: V, reset: () => void) => ReactNode",
      defaultValue: "—",
      description: "提交成功后的结果视图；未提供时提交后停留在末步。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "labels.form",
      description: "表单的无障碍名称。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "labels",
      type: "Partial<StepperFormLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖上一步、继续、提交、提交中、提交失败与窄屏步骤提示文案。",
    },
    {
      name: "onValuesChange",
      type: "(values: V) => void",
      defaultValue: "—",
      description: "表单值变化时触发。",
    },
    {
      name: "onStepChange",
      type: "(step: number) => void",
      defaultValue: "—",
      description: "切换步骤时触发。",
    },
    {
      name: "onComplete",
      type: "(values: V) => void | Promise<void>",
      defaultValue: "—",
      description: "末步提交；返回 Promise 时展示提交中状态，抛错时以 role=alert 展示错误信息。",
    },
  ],
  accessibility: [
    "步骤指示栏对当前步骤标记 aria-current='step'，字段错误与提交错误以 role='alert' 即时播报。",
    "配套组件 StepperChoices 使用原生按钮与 aria-pressed 表达单选态，StepperTags 的输入框与移除按钮名称可经 labels 覆盖。",
    "disabled 时导航按钮使用原生 disabled；步骤切换动画遵循 prefers-reduced-motion。",
  ],
};
