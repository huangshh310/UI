/**
 * Filters 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const FILTERS_DOC: ComponentDoc = {
  slug: "filters",
  name: "Filters",
  description:
    "结构化多条件筛选胶囊条：支持字段追加、运算符切换（是/不是/包含/大于/小于）、枚举/文本/数值弹层编辑、清空重置与纯函数过滤。",
  category: "forms",
  registryName: "filters",
  usage: `import { Filters, type FilterRule } from "@/components/ui/filters";
import { useState } from "react";

export function Demo() {
  const [rules, setRules] = useState<FilterRule[]>([
    { id: "1", field: "craft", operator: "is", value: "ceramic" },
  ]);
  return (
    <Filters
      fields={[{ key: "craft", label: "Craft", type: "select", options: [{ value: "ceramic", label: "Ceramic" }] }]}
      rules={rules}
      onRulesChange={setRules}
      labels={{ add: "Add filter", clear: "Clear", operatorIs: "is", operatorIsNot: "is not" }}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "多条件实时数据筛选",
      description:
        "结合 applyFilterRules 实时过滤作品卡片网格，支持动态增删字段、切换运算符与编辑值。",
      file: "filters/basic.tsx",
    },
    {
      slug: "presets",
      name: "快捷视图预设联动",
      description: "通过受控 rules 一键载入「全部视图」「在展青釉」「典藏级」等常用筛选组合。",
      file: "filters/presets.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑工具栏规格",
      description: '使用 size="sm" 嵌入数据表格或工具栏顶栏，展示实时生效条件计数。',
      file: "filters/compact.tsx",
      directory: false,
    },
    {
      slug: "numeric",
      name: "数值比较与排除条件",
      description: "组合大于 / 小于数值运算与“不是”排除运算符，并实时预览结构化规则数据。",
      file: "filters/numeric.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "fields",
      type: "FilterFieldConfig[]",
      defaultValue: "必填",
      description: "字段定义列表，支持 select / text / number 类型、自定义运算符与前导图标。",
    },
    {
      name: "rules",
      type: "FilterRule[]",
      defaultValue: "—",
      description: "受控筛选规则数组。",
    },
    {
      name: "defaultRules",
      type: "FilterRule[]",
      defaultValue: "[]",
      description: "非受控初始筛选规则。",
    },
    {
      name: "size",
      type: '"default" | "sm"',
      defaultValue: '"default"',
      description: "胶囊高度密度。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用添加、编辑、移除与清空全部操作。",
    },
    {
      name: "labels",
      type: "Partial<FiltersLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖按钮、运算符（operatorIs 等）、占位提示与可访问名称模板。",
    },
    {
      name: "onRulesChange",
      type: "(rules: FilterRule[]) => void",
      defaultValue: "—",
      description: "规则增删改或清空时回传新的规则数组。",
    },
    {
      name: "applyFilterRules",
      type: "(items, rules, getFieldValue) => T[]",
      defaultValue: "导出辅助函数",
      description: "零依赖 AND 组合过滤函数，直接对接前端列表或表格数据。",
    },
  ],
  accessibility: [
    "所有弹层基于 Base UI Popover，支持 Escape 关闭、焦点恢复与键盘导航。",
    "每条筛选胶囊的运算符切换钮、值编辑钮与移除钮均具备清晰可访问名称，模板可经 labels 本地化；disabled 时全部操作钮原生禁用。",
  ],
};
