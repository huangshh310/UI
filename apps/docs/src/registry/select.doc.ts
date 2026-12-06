/**
 * Select 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { SelectBasic } from "@/demos/select/basic";
import type { ComponentDoc } from "./registry.types";

export const SELECT_DOC: ComponentDoc = {
  slug: "select",
  name: "Select",
  description: "标准下拉选择器。支持单选、多选芯片、分组、状态点、清除按钮与表单隐藏值。",
  category: "forms",
  registryName: "select",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
    "lucide-react",
  ],
  usage: `import { Select } from "@/components/ui/select";

export function Demo() {
  return (
    <Select
      label="部署区域"
      options={[
        { value: "tokyo", label: "东京" },
        { value: "singapore", label: "新加坡" },
      ]}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "select-basic",
      name: "单选与多选",
      description: "展示分组选项、单选清空、多选芯片折叠与表单语义。",
      file: "select/basic.tsx",
      Demo: SelectBasic,
    },
  ],
  api: [
    {
      name: "options",
      type: "SelectOption[]",
      defaultValue: "—",
      description: "选项列表，支持 description、icon、badge、dot、group 和 disabled。",
    },
    {
      name: "value / defaultValue",
      type: "string | null / string[]",
      defaultValue: "null / []",
      description: "单选或多选模式下的受控与非受控值。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description: "开启后以数组值连续选择多个选项。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "选中后显示一键清空按钮。",
    },
  ],
  accessibility: [
    "触发器使用 combobox 语义，弹层选项使用 listbox/option 语义。",
    "方向键、Home/End、首字母检索、关闭后焦点恢复由统一交互底座提供。",
    "禁用选项不会响应指针或键盘选择。",
  ],
};
