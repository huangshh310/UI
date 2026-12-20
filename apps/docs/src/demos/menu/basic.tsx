"use client";

/**
 * 示例：Menu 的基本用法，动作、快捷键、分组、分隔线与破坏性命令。
 */
import { Menu } from "@matt-ui/ui";

export default function MenuBasicDemo() {
  return (
    <Menu
      labels={{ trigger: "文件操作" }}
      items={[
        { id: "rename", label: "重命名", shortcut: "⏎" },
        { id: "duplicate", label: "创建副本", shortcut: "⌘D" },
        { type: "separator", id: "s1" },
        {
          type: "group",
          id: "move",
          label: "移动到",
          items: [
            { id: "inbox", label: "收件箱" },
            { id: "archive", label: "归档" },
          ],
        },
        { type: "separator", id: "s2" },
        { id: "delete", label: "删除", destructive: true, shortcut: "⌘⌫" },
      ]}
    />
  );
}
