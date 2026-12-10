"use client";

/**
 * 示例：编辑器应用菜单条，含动作、快捷键、分组、分隔线与破坏性命令。
 */
import { Menubar } from "@matt-ui/ui";

export default function MenubarBasicDemo() {
  return (
    <Menubar
      menus={[
        {
          id: "file",
          label: "文件",
          items: [
            { id: "new", label: "新建文件", shortcut: "⌘N" },
            { id: "open", label: "打开…", shortcut: "⌘O" },
            { type: "separator", id: "s1" },
            { id: "save", label: "保存", shortcut: "⌘S" },
            { id: "save-all", label: "全部保存", shortcut: "⌥⌘S", disabled: true },
          ],
        },
        {
          id: "edit",
          label: "编辑",
          items: [
            { id: "undo", label: "撤销", shortcut: "⌘Z" },
            { id: "redo", label: "重做", shortcut: "⇧⌘Z" },
            { type: "separator", id: "s2" },
            {
              type: "group",
              id: "clipboard",
              label: "剪贴板",
              items: [
                { id: "cut", label: "剪切", shortcut: "⌘X" },
                { id: "copy", label: "复制", shortcut: "⌘C" },
                { id: "paste", label: "粘贴", shortcut: "⌘V" },
              ],
            },
          ],
        },
        {
          id: "workspace",
          label: "工作区",
          items: [
            { id: "trust", label: "信任此工作区" },
            { type: "separator", id: "s3" },
            { id: "reset", label: "重置工作区", destructive: true },
          ],
        },
      ]}
    />
  );
}
