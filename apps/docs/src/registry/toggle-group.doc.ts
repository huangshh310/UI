/**
 * ToggleGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ToggleGroupBasic } from "@/demos/toggle-group/basic";
import type { ComponentDoc } from "./registry.types";

export const TOGGLE_GROUP_DOC: ComponentDoc = {
  slug: "toggle-group",
  name: "ToggleGroup",
  description: "共享选中状态的一组切换按钮，支持单选、多选与方向键漫游。",
  category: "forms",
  registryName: "toggle-group",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { ToggleGroup } from "@/components/ui/toggle-group";

export function Demo() {
  return <ToggleGroup options={[{ value: "left", label: "左对齐" }]} />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "toggle-group-basic",
      name: "基本用法",
      description: "单选对齐方式切换。",
      file: "toggle-group/basic.tsx",
      Demo: ToggleGroupBasic,
    },
  ],
  api: [
    {
      name: "options",
      type: "ToggleGroupOption[]",
      defaultValue: "—",
      description: "选项值、标签与禁用状态。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description: "是否允许多个选项同时按下。",
    },
  ],
  accessibility: ["组内方向键漫游，按钮通过 aria-pressed 表达状态。"],
};
