/**
 * Select 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const SELECT_DOC: ComponentDoc = {
  slug: "select",
  name: "Select",
  description:
    "标准下拉选择器。选项由使用者提供，支持受控 / 非受控单选与多选芯片、分组、状态点、清除按钮、空态与表单隐藏值。",
  category: "forms",
  registryName: "select",
  usage: `import { useState } from "react";
import { Select, type SelectOption } from "@/components/ui/select";

export function RegionPicker({ regions }: { regions: SelectOption[] }) {
  const [region, setRegion] = useState<string | null>(null);
  return (
    <Select
      label="部署区域"
      options={regions}
      value={region}
      onValueChange={setRegion}
      clearable
      emptyState="当前账号暂无可用区域"
      labels={{ clear: "清空区域" }}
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
    },
  ],
  api: [
    {
      name: "options",
      type: "SelectOption[]",
      defaultValue: "—（必填）",
      description:
        "选项列表，支持 description、icon、badge、dot、group 和 disabled，由使用者提供。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description: "开启后以数组值连续选择多个选项。",
    },
    {
      name: "value",
      type: "string | null | string[]",
      defaultValue: "—",
      description: "受控选中值：单选为 string | null，多选为 string[]。",
    },
    {
      name: "defaultValue",
      type: "string | null | string[]",
      defaultValue: "null / []",
      description: "非受控初始选中值。",
    },
    {
      name: "onValueChange",
      type: "(value: string | null | string[]) => void",
      defaultValue: "—",
      description: "选中值变化回调，多选模式回调数组。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "选择器上方标签，同时作为触发器的可访问名称。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"请选择…"',
      description: "未选择时的占位提示。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "elevated" | "ghost"',
      defaultValue: '"default"',
      description: "触发器视觉风格。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "触发器尺寸。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "pill"',
      defaultValue: '"md"',
      description: "圆角风格。",
    },
    {
      name: "tone",
      type: "SelectTone",
      defaultValue: '"default"',
      description: "选中态与勾选图标色调。",
    },
    {
      name: "prefix",
      type: "ReactNode",
      defaultValue: "—",
      description: "触发器前置装饰图标（未选中时显示）。",
    },
    {
      name: "showSelectedDescription",
      type: "boolean",
      defaultValue: "false",
      description: "单选时在触发器内一并显示已选项说明。",
    },
    {
      name: "maxTagCount",
      type: "number",
      defaultValue: "3",
      description: "多选触发器内最多展示的芯片数量，超出折叠为 +N。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "选中后显示一键清空按钮。",
    },
    {
      name: "popupHeader",
      type: "ReactNode",
      defaultValue: "—",
      description: "下拉面板顶部标题栏。",
    },
    {
      name: "popupFooter",
      type: "ReactNode",
      defaultValue: "—",
      description: "下拉面板底部信息栏，传入时替代多选计数底栏。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "—",
      description: "options 为空时面板内的自定义空态，缺省显示 labels.empty。",
    },
    {
      name: "hint",
      type: "string",
      defaultValue: "—",
      description: "下方辅助提示文案。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误校验文案，传入时显示错误边框并标记 aria-invalid。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，随表单提交隐藏值。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用选择器。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填校验。",
    },
    {
      name: "labels",
      type: "Partial<SelectLabels>",
      defaultValue: "DEFAULT_SELECT_LABELS",
      description: "覆盖内部文案：clear、selectedCount(count)、clearAll、empty。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，可用 max-w-none 等覆盖默认 max-w-xs 宽度。",
    },
  ],
  accessibility: [
    "触发器使用 combobox 语义，弹层选项使用 listbox/option 语义。",
    "方向键、Home/End、首字母检索、关闭后焦点恢复由统一交互底座提供。",
    "禁用选项不会响应指针或键盘选择。",
    "清空按钮、多选计数与空态文案可经 labels 按语言覆盖。",
  ],
};
