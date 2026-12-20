/**
 * Input 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const INPUT_DOC: ComponentDoc = {
  slug: "input",
  name: "Input",
  description: "单行文本输入框。自动接入字段标签、描述、校验与禁用状态。",
  category: "forms",
  registryName: "input",
  usage: `import { useState } from "react";
import { Input, InputFeedback } from "@/components/ui/input";

export function EmailField() {
  const [email, setEmail] = useState("");
  const invalid = email.length > 0 && !email.includes("@");
  return (
    <>
      <Input
        type="email"
        required
        aria-label="邮箱"
        aria-describedby="email-feedback"
        aria-invalid={invalid || undefined}
        value={email}
        onValueChange={setEmail}
      />
      <InputFeedback id="email-feedback" error={invalid ? "请输入有效的邮箱地址。" : undefined} />
    </>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "input-basic",
      name: "基本用法",
      description: "受控输入与校验错误提示，另含只读与禁用状态。",
      file: "input/basic.tsx",
    },
  ],
  api: [
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控值；配合 onValueChange 使用。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "—",
      description: "非受控的初始值。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：可聚焦与复制，不可编辑。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "必填，参与原生与 Field 校验。",
    },
    {
      name: "aria-invalid",
      type: "boolean",
      defaultValue: "—",
      description:
        "标记错误态，描边转为 destructive；错误文案用 InputFeedback 输出并以 aria-describedby 关联。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "ghost"',
      defaultValue: '"default"',
      description: "表面质感。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "高度、内边距与字号。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "pill"',
      defaultValue: '"md"',
      description: "圆角。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "值变化时接收最新字符串。",
    },
  ],
  accessibility: [
    "放进 Field 时会自动关联标签、描述与错误。",
    "键盘输入、拼写检查与表单提交沿用原生 input 行为。",
  ],
};
