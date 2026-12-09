/**
 * Checkbox 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { CheckboxBasic } from "@/demos/checkbox/basic";
import CheckboxCardOptionsDemo from "@/demos/checkbox/card-options";
import CheckboxIndeterminateDemo from "@/demos/checkbox/indeterminate";
import CheckboxTonesShapesDemo from "@/demos/checkbox/tones-shapes";
import CheckboxValidationDemo from "@/demos/checkbox/validation";
import type { ComponentDoc } from "./registry.types";

export const CHECKBOX_DOC: ComponentDoc = {
  slug: "checkbox",
  name: "Checkbox",
  description:
    "标准复选框。支持多种尺寸、形状、语义色调、说明文案、错误校验、不定态全选与表单隐藏输入。",
  category: "forms",
  registryName: "checkbox",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Checkbox } from "@/components/ui/checkbox";

export function Demo() {
  return <Checkbox tone="signal" label="接收产品更新" defaultChecked />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "checkbox-basic",
      name: "基本用法",
      description: "点击标签或按空格切换选中状态。",
      file: "checkbox/basic.tsx",
      Demo: CheckboxBasic,
    },
    {
      slug: "card-options",
      name: "卡片式材质多选",
      description: "结合信号紫边框高亮与状态徽章，呈现触感十足的卡片多选列表。",
      file: "checkbox/card-options.tsx",
      Demo: CheckboxCardOptionsDemo,
      directory: false,
    },
    {
      slug: "indeterminate",
      name: "不定态父子全选清单",
      description: "父级复选框根据子项勾选数量自动切换 indeterminate 半选与全选状态。",
      file: "checkbox/indeterminate.tsx",
      Demo: CheckboxIndeterminateDemo,
      directory: false,
    },
    {
      slug: "tones-shapes",
      name: "尺寸、形状与色调矩阵",
      description: "对比 sm / md / lg 尺寸、rounded / circle / square 形状与三种语义强调色。",
      file: "checkbox/tones-shapes.tsx",
      Demo: CheckboxTonesShapesDemo,
      directory: false,
    },
    {
      slug: "validation",
      name: "辅助说明、禁用与条款校验",
      description: "展示 description 说明、disabled 禁用态与提交触发的 error 校验提示。",
      file: "checkbox/validation.tsx",
      Demo: CheckboxValidationDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "label / description",
      type: "ReactNode / string",
      defaultValue: "—",
      description: "可见标签与下方辅助说明；不传 label 时仅渲染复选框本身。",
    },
    {
      name: "size / shape / tone",
      type: '"sm" | "md" | "lg" / "rounded" | "circle" | "square" / "primary" | "signal" | "destructive"',
      defaultValue: '"md" / "rounded" / "primary"',
      description: "控制复选框尺寸、圆角外形与选中强调色调。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误文案；存在时自动标记 aria-invalid。",
    },
    {
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: "半选状态，适合树形或清单全选父节点。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "—",
      description: "选中状态变化回调。",
    },
  ],
  accessibility: [
    "支持键盘空格切换与隐藏表单输入。",
    "label 与控制件通过 htmlFor/id 关联，点击文本即可切换。",
  ],
};
