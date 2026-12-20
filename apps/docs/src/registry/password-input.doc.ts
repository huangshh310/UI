/**
 * PasswordInput 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const PASSWORD_INPUT_DOC: ComponentDoc = {
  slug: "password-input",
  name: "PasswordInput",
  description: "带显隐切换按钮的密码输入框，输入行为沿用 Input 与原生 password 控件。",
  category: "forms",
  registryName: "password-input",
  usage: `import { useState } from "react";
import { PasswordInput } from "@/components/ui/password-input";

export function Demo() {
  const [revealed, setRevealed] = useState(false);
  return (
    <PasswordInput
      label="密码"
      placeholder="输入密码"
      required
      revealed={revealed}
      onRevealedChange={setRevealed}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "password-input-basic",
      name: "基本用法",
      description: "展示密码显隐切换、辅助说明与错误状态。",
      file: "password-input/basic.tsx",
    },
  ],
  api: [
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "输入框上方的可见标签，同时作为可访问名称。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "辅助说明，经 aria-describedby 关联到输入框。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误提示；传入时输入框标记 aria-invalid。",
    },
    {
      name: "revealed",
      type: "boolean",
      defaultValue: "—",
      description: "受控的明文可见状态。",
    },
    {
      name: "defaultRevealed",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始明文可见状态。",
    },
    {
      name: "revealable",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示显隐切换按钮；disabled 时按钮自动隐藏。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入框。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "原生必填校验。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "原生只读。",
    },
    {
      name: "labels",
      type: "Partial<PasswordInputLabels>",
      defaultValue: '{ show: "显示密码", hide: "隐藏密码" }',
      description: "覆盖显隐按钮的无障碍名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名；style 同样作用于根节点，其余原生属性透传到 input。",
    },
    {
      name: "onRevealedChange",
      type: "(revealed: boolean) => void",
      defaultValue: "—",
      description: "显隐状态变化时触发。",
    },
  ],
  accessibility: [
    "切换按钮按当前状态使用「显示密码 / 隐藏密码」的明确可访问名称（可经 labels 覆盖），并以 aria-controls 关联输入框。",
    "错误提示与辅助说明经 aria-describedby 关联，错误态标记 aria-invalid。",
    "隐藏时保持原生 type=password 的自动填充与密码管理器语义。",
  ],
};
