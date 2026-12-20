/**
 * Combobox 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const COMBOBOX_DOC: ComponentDoc = {
  slug: "combobox",
  name: "Combobox",
  description:
    "极简可搜索组合选择器，支持单选与多选可移除芯片（multiple）、实时过滤、命中高亮、异步加载与校验反馈。",
  category: "forms",
  registryName: "combobox",
  usage: `import { useState } from "react";
import { Combobox } from "@/components/ui/combobox";

export function Demo() {
  const [value, setValue] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  return (
    <Combobox
      multiple
      label="技术栈"
      showSearchIcon
      required
      value={value}
      onValueChange={setValue}
      open={open}
      onOpenChange={setOpen}
      labels={{ empty: "没有匹配的技术栈" }}
      error={value.length ? undefined : "至少选择一项"}
      options={[
        { value: "next", label: "Next.js", badge: "v16" },
        { value: "vite", label: "Vite", badge: "v7" },
      ]}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "combobox-basic",
      name: "搜索过滤与命中高亮",
      description: "输入关键字实时过滤并高亮标注命中子串，支持空状态与一键清空。",
      file: "combobox/basic.tsx",
    },
    {
      slug: "reviewers-clean",
      name: "Clean · 分组评审人、头像芯片与即时邀请",
      description:
        '使用 surface="clean"、group 分组、首字母头像、maxVisibleTags 单行溢出折叠与 creatable 动态邀请新成员，并附带底部已选计数与键盘提示栏。',
      file: "combobox/reviewers-clean.tsx",
      directory: false,
    },
    {
      slug: "reviewers-classic",
      name: "Classic · 托盘嵌卡浮层与可换行边框芯片",
      description:
        '使用 surface="classic" 呈现外层浅灰托盘包裹内卡的浮层结构、可换行描边芯片与真人头像选项。',
      file: "combobox/reviewers-classic.tsx",
      directory: false,
    },
    {
      slug: "color-labels",
      name: "色点标签动态创建与单选分组",
      description:
        "组合自定义 color 色点圆点与 creatable 即时新建标签，并对照展示 Clean 风格下的单选分组模式。",
      file: "combobox/color-labels.tsx",
      directory: false,
    },
    {
      slug: "multi",
      name: "多选可移除芯片搜索器",
      description: "传入 multiple 开启原生 Chips 多选模式，支持边搜边加、点击芯片 × 或退格删除。",
      file: "combobox/multi.tsx",
      directory: false,
    },
    {
      slug: "assignee",
      name: "成员指派可搜索下拉",
      description: "支持中文姓名过滤，结合在线状态圆点与角色信息快速指派负责人。",
      file: "combobox/assignee.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "视觉变体、加载与校验态",
      description: "展示 filled 填充风、异步 loading 检索与 error 校验态。",
      file: "combobox/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "options",
      type: "ComboboxOption[]",
      defaultValue: "—",
      description:
        "候选项列表（必填），支持 hint、description、icon、avatar、color、badge、dot、group、keywords 与 disabled。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description: "开启多选可移除芯片模式，value 自动切换为 string[]。",
    },
    {
      name: "value",
      type: "string | null | string[]",
      defaultValue: "—",
      description: "受控选中值，随 multiple 推导类型。",
    },
    {
      name: "defaultValue",
      type: "string | null | string[]",
      defaultValue: "—",
      description: "非受控初始选中值。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的下拉面板展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始展开状态。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见标签，自动关联到输入框。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"输入关键词搜索…"',
      description: "输入框占位文本。",
    },
    {
      name: "hint",
      type: "string",
      defaultValue: "—",
      description: "下方辅助说明。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误提示，渲染为 role=alert 并设置 aria-invalid。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用组件。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：可聚焦浏览但不可修改选中值，同时隐藏清除按钮。",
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
      description: "表单字段名。",
    },
    {
      name: "surface",
      type: '"default" | "clean" | "classic"',
      defaultValue: '"default"',
      description: "基础 / Clean 单层卡 / Classic 托盘嵌卡表面风格。",
    },
    {
      name: "showFooter",
      type: "boolean",
      defaultValue: "随 surface",
      description: "是否显示底部已选计数与键盘提示栏。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "elevated"',
      defaultValue: '"default"',
      description: "输入框视觉风格。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: "随 surface",
      description: "输入框高度尺寸。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "pill"',
      defaultValue: "随 surface",
      description: "圆角风格。",
    },
    {
      name: "prefix",
      type: "ReactNode",
      defaultValue: "—",
      description: "自定义前置图标。",
    },
    {
      name: "showSearchIcon",
      type: "boolean",
      defaultValue: "false",
      description: "显示前置搜索图标。",
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "远程检索中，浮层显示加载提示。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "随 surface",
      description: "是否显示一键清除按钮。",
    },
    {
      name: "creatable",
      type: "boolean",
      defaultValue: "false",
      description: "无精确匹配时显示创建新选项行。",
    },
    {
      name: "maxVisibleTags",
      type: "number",
      defaultValue: "—",
      description: "多选模式下可见芯片上限，超出折叠为 +N。",
    },
    {
      name: "labels",
      type: "Partial<ComboboxLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖空状态、加载、创建行、清除 / 展开按钮、芯片移除、已选计数与键盘提示等内部文案。",
    },
    {
      name: "onValueChange",
      type: "(value: string | null | string[]) => void",
      defaultValue: "—",
      description: "选中值变化回调。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "下拉面板展开状态变化时触发。",
    },
    {
      name: "onInputValueChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索关键词变化时触发，可用于远程检索。",
    },
    {
      name: "onCreate",
      type: "(text: string) => ComboboxOption | void",
      defaultValue: "—",
      description: "自定义创建新选项；不返回时默认生成 { value, label }。",
    },
  ],
  accessibility: [
    "输入框保持 combobox 角色，过滤、空状态与选中过程中焦点稳定留在输入框内。",
    "多选模式下每个芯片的移除按钮均带独立无障碍标签，同时支持 Backspace 键盘快捷移除。",
    "浮层打开与关闭期间持续通过端到端无障碍焦点审计监控。",
    "readOnly 时输入框保留可聚焦与读屏能力但不可修改；清除、展开与芯片移除按钮的无障碍名称可经 labels 本地化。",
  ],
};
