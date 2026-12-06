/**
 * Toolbar 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ToolbarBasic } from "@/demos/toolbar/basic";
import type { ComponentDoc } from "./registry.types";

export const TOOLBAR_DOC: ComponentDoc = {
  slug: "toolbar",
  name: "Toolbar",
  description: "把相关命令按钮组织为一个可键盘漫游的工具条。",
  category: "navigation",
  registryName: "toolbar",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Toolbar } from "@/components/ui/toolbar";

export function Demo() {
  return <Toolbar groups={[[{ id: "save", label: "保存" }]]} />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "toolbar-basic",
      name: "基本用法",
      description: "两组编辑命令之间有分隔符，方向键可漫游。",
      file: "toolbar/basic.tsx",
      Demo: ToolbarBasic,
    },
  ],
  api: [
    {
      name: "groups",
      type: "ToolbarButtonItem[][]",
      defaultValue: "—",
      description: "按组划分的命令按钮。",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "工具条方向与键盘导航方向。",
    },
  ],
  accessibility: ["使用 toolbar 角色；方向键在按钮之间漫游，分组之间保留语义分隔。"],
};
