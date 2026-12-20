/**
 * SplitButton 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const SPLIT_BUTTON_DOC: ComponentDoc = {
  slug: "split-button",
  name: "Split Button",
  description: "一个主操作，加上一个打开相关操作菜单的箭头按钮，两者共用一个整体轮廓。",
  category: "buttons",
  registryName: "split-button",
  usage: `import { useState } from "react";
import { SplitButton } from "@/components/ui/split-button";

export function SaveButton({ onSave, onSaveDraft, onPublish }: {
  onSave: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <SplitButton
      variant="signal"
      onClick={onSave}
      open={open}
      onOpenChange={setOpen}
      labels={{ menu: "更多保存方式" }}
      actions={[
        { id: "draft", label: "保存为草稿", shortcut: "⌘S", onSelect: onSaveDraft },
        { id: "publish", label: "保存并发布", onSelect: onPublish },
      ]}
    >
      保存
    </SplitButton>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "split-button-basic",
      name: "主操作与菜单",
      description: "主操作直接执行，箭头按钮打开相关操作。",
      file: "split-button/basic.tsx",
    },
    {
      slug: "release",
      name: "信号色发布分体按钮",
      description: "主按钮直接发布生产环境，毛玻璃下拉菜单支持图标、说明、快捷键与高危操作项。",
      file: "split-button/release.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "多变体与圆角形态",
      description: "覆盖 primary、outline、secondary、destructive 变体以及标准圆角与紧凑尺寸。",
      file: "split-button/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "主操作按钮上显示的内容。",
    },
    {
      name: "actions",
      type: "SplitButtonAction[]",
      defaultValue: "—",
      description:
        "菜单中的操作（必填），每项包含 id、label、onSelect，可选 icon、description、shortcut、destructive、disabled。",
    },
    {
      name: "variant",
      type: '"primary" | "signal" | "secondary" | "outline" | "destructive"',
      defaultValue: '"primary"',
      description: "视觉变体。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "按钮尺寸。",
    },
    {
      name: "radius",
      type: '"pill" | "default"',
      defaultValue: '"pill"',
      description: "圆角风格：胶囊圆角或标准圆角。",
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "主操作处于加载中时显示旋转指示器并阻止重复触发，同时禁用菜单触发器。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个控件。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的菜单展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始菜单展开状态。",
    },
    {
      name: "labels",
      type: "Partial<SplitButtonLabels>",
      defaultValue: '{ menu: "More actions" }',
      description: "覆盖内部文案：menu 为箭头按钮的无障碍名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "根节点内联样式。",
    },
    {
      name: "onClick",
      type: "() => void",
      defaultValue: "—",
      description: "点击主操作时调用。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "菜单展开状态变化时触发。",
    },
  ],
  accessibility: [
    "下拉菜单内置完整的方向键导航、焦点锁定与关闭后焦点恢复。",
    "主操作与箭头按钮各自可以聚焦；菜单关闭后焦点回到箭头按钮。",
    "箭头按钮没有可见文字，通过 labels.menu 提供无障碍名称。",
  ],
};
