/**
 * Toolbar 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TOOLBAR_DOC: ComponentDoc = {
  slug: "toolbar",
  name: "Toolbar",
  description: "把相关命令按钮组织为一个可键盘漫游的工具条；命令只触发回调，具体行为由使用者实现。",
  category: "navigation",
  registryName: "toolbar",
  usage: `import { Toolbar } from "@/components/ui/toolbar";

export function Demo({ editor }: { editor: Editor }) {
  return (
    <Toolbar
      aria-label="编辑命令"
      onItemClick={(item) => editor.run(item.id)}
      groups={[
        [{ id: "undo", label: "撤销" }, { id: "redo", label: "重做" }],
        [{ id: "bold", label: "加粗" }],
      ]}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "toolbar-basic",
      name: "基本用法",
      description: "两组编辑命令之间有分隔符，方向键可漫游，点击经 onItemClick 回调。",
      file: "toolbar/basic.tsx",
    },
  ],
  api: [
    {
      name: "groups",
      type: "ToolbarButtonItem[][]",
      defaultValue: "—",
      description: "按组划分的命令按钮：id、label、可选 ariaLabel、disabled 与 onClick。",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "工具条方向与键盘导航方向。",
    },
    { name: "disabled", type: "boolean", defaultValue: "false", description: "禁用整个工具条。" },
    {
      name: "loopFocus",
      type: "boolean",
      defaultValue: "true",
      description: "方向键到达首尾时是否循环。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
    { name: "aria-label", type: "string", defaultValue: "—", description: "工具条的无障碍名称。" },
    {
      name: "aria-labelledby",
      type: "string",
      defaultValue: "—",
      description: "以外部元素作为工具条的无障碍名称。",
    },
    {
      name: "onItemClick",
      type: "(item: ToolbarButtonItem) => void",
      defaultValue: "—",
      description: "任意命令被点击时回调该条目；与条目自身 onClick 同时生效。",
    },
  ],
  accessibility: [
    "使用 toolbar 角色，建议通过 aria-label 命名；方向键在按钮之间漫游，分组之间保留语义分隔。",
    "仅图标的命令需设置条目 ariaLabel；禁用命令保留在 Tab 序列外不可触发。",
  ],
};
