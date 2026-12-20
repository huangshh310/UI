import type { ComponentDoc } from "./registry.types";

export const ORIGIN_DROPDOWN_DOC: ComponentDoc = {
  slug: "origin-dropdown",
  name: "Origin Dropdown",
  description:
    "从触发器锚点缩放展开的磨砂下拉菜单，支持丝滑胶囊悬停态、副标题、快捷键键帽、勾选项与信号/危险色调。",
  category: "overlays",
  registryName: "origin-dropdown",
  usage: `import { useState } from "react";
import { OriginDropdown } from "@/components/ui/origin-dropdown";

export function ProjectMenu({ onRename, onDelete }: { onRename: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  return (
    <OriginDropdown
      open={open}
      onOpenChange={setOpen}
      labels={{ trigger: "项目菜单" }}
      items={[
        { kind: "action", id: "rename", label: "重命名", shortcut: "⌘R", onSelect: onRename },
        { kind: "checkbox", id: "grid", label: "显示网格", checked: showGrid, onCheckedChange: setShowGrid },
        { kind: "separator" },
        { kind: "action", id: "delete", label: "删除", tone: "destructive", onSelect: onDelete },
      ]}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "分组与勾选项",
      description: "锚点 transform-origin 展开，内置快捷键键帽、checkbox 项与危险操作色调。",
      file: "origin-dropdown/basic.tsx",
    },
    {
      slug: "account",
      name: "账户菜单与复选开关",
      description: "组合分组标题、快捷键提示、勾选状态项与危险退出项的完整菜单。",
      file: "origin-dropdown/account.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑密度与信号色调",
      description: '展示 size="sm" 紧凑密度、subtle 触发风格、信号蓝强调项与条目徽章。',
      file: "origin-dropdown/compact.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "OriginDropdownEntry[]",
      defaultValue: "必填",
      description:
        "声明式菜单条目数组（支持 action / checkbox / separator / group，动作项支持 badge 与 tone）；未提供 onSelect 的动作项不渲染。",
    },
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "自定义触发元素；省略时渲染默认按钮。",
    },
    {
      name: "triggerVariant",
      type: '"default" | "subtle" | "ghost"',
      defaultValue: '"default"',
      description: "默认触发按钮的视觉风格。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "菜单项与触发按钮密度尺寸。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的打开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始打开状态。",
    },
    {
      name: "side",
      type: '"top" | "bottom" | "left" | "right"',
      defaultValue: '"bottom"',
      description: "展开方向。",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"start"',
      description: "对齐方式。",
    },
    {
      name: "sideOffset",
      type: "number",
      defaultValue: "6",
      description: "菜单与触发器的间距（像素）。",
    },
    {
      name: "labels",
      type: "Partial<OriginDropdownLabels>",
      defaultValue: '{ trigger: "操作菜单", empty: "暂无可用操作" }',
      description: "覆盖默认触发按钮文案与空菜单提示。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "菜单面板附加类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "菜单面板内联样式。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开状态变化时触发。",
    },
  ],
  accessibility: [
    "完整支持上下方向键移动、Enter/Space 激活与 Escape 退出并恢复触发器焦点。",
    "勾选项使用 menuitemcheckbox 语义并同步 aria-checked；没有可用条目时面板内显示文字空态。",
  ],
};
