/**
 * 示例：Menubar 的基本用法。
 */
import { Menubar } from "@matt-ui/ui";

export const MenubarBasic = () => (
  <Menubar
    menus={[
      { id: "file", label: "文件", items: [{ id: "save", label: "保存", shortcut: "⌘S" }] },
      { id: "edit", label: "编辑", items: [{ id: "copy", label: "复制", shortcut: "⌘C" }] },
    ]}
  />
);
