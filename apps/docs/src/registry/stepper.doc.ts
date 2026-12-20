/**
 * Stepper 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const STEPPER_DOC: ComponentDoc = {
  slug: "stepper",
  name: "Stepper",
  description:
    "步骤编排基元：Stepper / StepperItem / StepperTrigger / StepperSeparator / StepperContent 组合式 API，支持受控/非受控、横向/纵向、linear 线性约束与全键盘漫游。",
  category: "navigation",
  registryName: "stepper",
  usage: `import { useState } from "react";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "@/components/ui/stepper";

export function Demo() {
  const [value, setValue] = useState(0);
  return (
    <Stepper value={value} onValueChange={setValue}>
      {steps.map((step, index) => (
        <StepperItem key={step.title} step={index} title={step.title}>
          <StepperTrigger />
          {index < steps.length - 1 && <StepperSeparator />}
        </StepperItem>
      ))}
      {steps.map((step, index) => (
        <StepperContent key={step.title} step={index}>
          {step.content}
        </StepperContent>
      ))}
    </Stepper>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "受控四步结账流程",
      description:
        "value/onValueChange 受控，上一步/下一步按钮在首尾边界自动禁用，内容面板随步骤切换。",
      file: "stepper/basic.tsx",
    },
    {
      slug: "vertical",
      name: "纵向流水线与 linear 约束",
      description:
        'orientation="vertical" 带步骤描述，linear 模式下未就绪的后续步骤自动禁用，内容面板内嵌在步骤项中。',
      file: "stepper/vertical.tsx",
    },
    {
      slug: "icons-status",
      name: "图标指示器与执行中状态",
      description:
        "StepperItem 传入自定义 icon，当前步骤执行时 StepperTrigger loading 渲染旋转指示并标记 aria-busy。",
      file: "stepper/icons-status.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "number",
      defaultValue: "—",
      description: "受控当前步骤索引（从 0 开始）。",
    },
    {
      name: "defaultValue",
      type: "number",
      defaultValue: "0",
      description: "非受控初始步骤索引。",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "排列方向，决定键盘漫游键位（水平用 Left/Right，垂直用 Up/Down）。",
    },
    {
      name: "linear",
      type: "boolean",
      defaultValue: "false",
      description: "线性模式：禁止跳到未完成的后续步骤（仅允许已完成步骤与紧邻下一步）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名；其余原生 div 属性同样透传。",
    },
    {
      name: "step（StepperItem）",
      type: "number",
      defaultValue: "必填",
      description: "步骤索引。",
    },
    {
      name: "title（StepperItem）",
      type: "ReactNode",
      defaultValue: "必填",
      description: "步骤标题，同时作为触发器的可访问名称。",
    },
    {
      name: "description（StepperItem）",
      type: "ReactNode",
      defaultValue: "—",
      description: "步骤描述。",
    },
    {
      name: "icon（StepperItem）",
      type: "ReactNode",
      defaultValue: "—",
      description: "指示器自定义图标，completed 时仍以对勾呈现。",
    },
    {
      name: "disabled（StepperItem）",
      type: "boolean",
      defaultValue: "false",
      description: "禁用该步骤。",
    },
    {
      name: "loading（StepperTrigger）",
      type: "boolean",
      defaultValue: "false",
      description: "当前步骤执行中：指示器替换为 spinner 并标记 aria-busy。",
    },
    {
      name: "step（StepperContent）",
      type: "number",
      defaultValue: "必填",
      description: "内容对应的步骤索引。",
    },
    {
      name: "forceMount（StepperContent）",
      type: "boolean",
      defaultValue: "false",
      description: "未激活内容保持挂载并以 hidden 隐藏。",
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      defaultValue: "—",
      description: "步骤变化回调；受控模式下不自动跳转。",
    },
  ],
  accessibility: [
    "触发器为原生 button：Enter/Space 激活跳转，禁用步骤不可聚焦点击。",
    "当前步骤触发器携带 aria-current=step，并通过 aria-controls/aria-labelledby 与内容面板双向关联（useId 保证多实例唯一）。",
    "roving tabindex 单停靠点：水平方向 Left/Right、垂直方向 Up/Down 漫游，Home/End 跳转首尾，禁用步骤自动跳过。",
    "loading 步骤以 aria-busy 提示忙碌，spinner 动画在减弱动效模式下静止。",
    "容器为 role=list/listitem 语义，标题文本即按钮可访问名称，描述随按钮一并朗读。",
  ],
};
