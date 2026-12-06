/**
 * RadioGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { RadioGroupBasic } from "@/demos/radio-group/basic";
import type { ComponentDoc } from "./registry.types";

export const RADIO_GROUP_DOC: ComponentDoc = {
  slug: "radio-group",
  name: "RadioGroup",
  description: "共享一个值的一组单选项，支持方向键漫游和卡片式选项。",
  category: "forms",
  registryName: "radio-group",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { RadioGroup } from "@/components/ui/radio-group";

export function Demo() {
  return <RadioGroup options={[{ value: "pro", label: "专业版" }]} />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "radio-group-basic",
      name: "基本用法",
      description: "点击选择一项，方向键在选项之间移动。",
      file: "radio-group/basic.tsx",
      Demo: RadioGroupBasic,
    },
  ],
  api: [
    {
      name: "options",
      type: "RadioGroupOption[]",
      defaultValue: "—",
      description: "选项数组，每项含 value、label、description、badge、disabled。",
    },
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
      name: "orientation",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "选项排布方向。",
    },
    {
      name: "variant",
      type: '"default" | "card" | "minimal"',
      defaultValue: '"default"',
      description: "选项容器风格。",
    },
  ],
  accessibility: [
    "使用 roving tabindex 与方向键导航。",
    "每个选项通过内部标签文本获得独立可访问名称。",
  ],
};
