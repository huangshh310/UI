/**
 * Textarea 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TEXTAREA_DOC: ComponentDoc = {
  slug: "textarea",
  name: "Textarea",
  description: "多行文本输入框。与 Input 共用同一套 Field 集成和表面样式。",
  category: "forms",
  registryName: "textarea",
  usage: `import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export function Demo() {
  const [value, setValue] = useState("");
  return (
    <Textarea
      rows={4}
      placeholder="写一段说明……"
      aria-label="说明"
      value={value}
      onValueChange={setValue}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "textarea-basic",
      name: "基本用法",
      description: "输入多行文本，默认可纵向调整尺寸。",
      file: "textarea/basic.tsx",
    },
  ],
  api: [
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控值。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "—",
      description: "非受控初始值。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "值变化回调，只回传最新字符串。",
    },
    {
      name: "rows",
      type: "number",
      defaultValue: "3",
      description: "初始可见行数。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "字号、内边距与最小高度。",
    },
    {
      name: "radius",
      type: '"md" | "lg"',
      defaultValue: '"md"',
      description: "圆角。textarea 不提供 pill 圆角。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "ghost"',
      defaultValue: '"default"',
      description: "外观变体：标准描边、柔灰填充或无框。",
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
      description: "只读。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填；错误提示由 Field 承载。",
    },
  ],
  accessibility: [
    "放进 Field 时会自动关联标签、描述与错误。",
    "使用原生 textarea，不引入第二套文本输入行为。",
  ],
};
