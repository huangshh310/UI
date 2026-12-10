"use client";

/**
 * 示例：编辑器格式化菜单——加粗/斜体/删除线开关、代码块单选风格与插入子菜单。
 */
import { Menubar } from "@matt-ui/ui";
import { useState } from "react";

/** 「插入」菜单：纯静态配置，与组件状态无关 */
const INSERT_MENU = {
  id: "insert",
  label: "插入",
  items: [
    {
      id: "media",
      type: "submenu" as const,
      label: "媒体",
      children: [
        { id: "image", label: "图片…", shortcut: "⌘P" },
        { id: "video", label: "视频…" },
        { id: "audio", label: "音频…" },
      ],
    },
    { id: "link", label: "链接…", shortcut: "⌘K" },
    { id: "table", label: "表格" },
  ],
};

export default function MenubarFormattingDemo() {
  const [marks, setMarks] = useState({ bold: true, italic: false, strike: false });
  const [codeStyle, setCodeStyle] = useState("inline");

  const toggle =
    (key: "bold" | "italic" | "strike") =>
    (checked: boolean): void =>
      setMarks((prev) => ({ ...prev, [key]: checked }));

  const markItems = (["bold", "italic", "strike"] as const).map((key) => ({
    id: key,
    type: "checkbox" as const,
    label: { bold: "加粗", italic: "斜体", strike: "删除线" }[key],
    shortcut: { bold: "⌘B", italic: "⌘I", strike: "⌘⇧X" }[key],
    checked: marks[key],
    onCheckedChange: toggle(key),
  }));

  return (
    <Menubar
      menus={[
        {
          id: "format",
          label: "格式",
          items: [
            {
              type: "group",
              id: "marks",
              label: "文本标记",
              items: markItems,
            },
            { type: "separator", id: "sep-code" },
            {
              type: "radio-group",
              id: "code-style",
              value: codeStyle,
              onValueChange: setCodeStyle,
              items: [
                { id: "inline", type: "radio", radioValue: "inline", label: "行内代码" },
                { id: "block", type: "radio", radioValue: "block", label: "代码块" },
              ],
            },
          ],
        },
        INSERT_MENU,
      ]}
    />
  );
}
