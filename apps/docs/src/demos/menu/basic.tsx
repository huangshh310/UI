/**
 * 示例：Menu 的基本用法。
 */
import { Menu } from "@matt-ui/ui";

export const MenuBasic = () => (
  <Menu
    triggerLabel="文件"
    items={[
      { id: "save", label: "保存", shortcut: "⌘S" },
      { id: "duplicate", label: "创建副本" },
      { id: "delete", label: "删除", destructive: true },
    ]}
  />
);
