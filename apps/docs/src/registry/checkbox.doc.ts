/**
 * Checkbox 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const CHECKBOX_DOC: ComponentDoc = {
  slug: "checkbox",
  name: "Checkbox",
  description:
    "标准复选框。支持多种尺寸、形状、语义色调、说明文案、错误校验、不定态全选与表单隐藏输入。",
  category: "forms",
  registryName: "checkbox",
  usage: `import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export function Demo() {
  const [agreed, setAgreed] = useState(false);
  return (
    <Checkbox
      tone="signal"
      label="接收产品更新"
      checked={agreed}
      onCheckedChange={setAgreed}
      required
      error={agreed ? undefined : "请先勾选"}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "checkbox-basic",
      name: "基本用法",
      description: "点击标签或按空格切换选中状态。",
      file: "checkbox/basic.tsx",
    },
    {
      slug: "card-options",
      name: "卡片式材质多选",
      description: "结合信号紫边框高亮与状态徽章，呈现触感十足的卡片多选列表。",
      file: "checkbox/card-options.tsx",
      directory: false,
    },
    {
      slug: "indeterminate",
      name: "不定态父子全选清单",
      description: "父级复选框根据子项勾选数量自动切换 indeterminate 半选与全选状态。",
      file: "checkbox/indeterminate.tsx",
      directory: false,
    },
    {
      slug: "tones-shapes",
      name: "尺寸、形状与色调矩阵",
      description: "对比 sm / md / lg 尺寸、rounded / circle / square 形状与三种语义强调色。",
      file: "checkbox/tones-shapes.tsx",
      directory: false,
    },
    {
      slug: "validation",
      name: "辅助说明、禁用与条款校验",
      description: "展示 description 说明、disabled 禁用态与提交触发的 error 校验提示。",
      file: "checkbox/validation.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "—",
      description: "可见标签；不传时仅渲染复选框本身，需提供 aria-label。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "标签下方的辅助说明。",
    },
    {
      name: "checked",
      type: "boolean",
      defaultValue: "—",
      description: "受控勾选状态。",
    },
    {
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始勾选状态。",
    },
    {
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: "半选状态，适合树形或清单全选父节点。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误文案；存在时渲染 role=alert 提示并标记 aria-invalid。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用复选框。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：可聚焦但不可切换。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，配合隐藏输入提交。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "勾选时提交的表单值。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "复选框尺寸。",
    },
    {
      name: "shape",
      type: '"rounded" | "circle" | "square"',
      defaultValue: '"rounded"',
      description: "复选框圆角外形。",
    },
    {
      name: "tone",
      type: '"primary" | "signal" | "destructive"',
      defaultValue: '"primary"',
      description: "选中强调色调。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "—",
      description: "勾选状态变化回调。",
    },
  ],
  accessibility: [
    "支持键盘空格切换与隐藏表单输入。",
    "error 渲染为 role=alert 提示，并经 aria-describedby 与 aria-invalid 关联到复选框（无标签时同样生效）。",
    "label 与控制件通过 htmlFor/id 关联，点击文本即可切换。",
  ],
};
