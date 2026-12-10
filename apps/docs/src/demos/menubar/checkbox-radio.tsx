"use client";

/**
 * 示例：视图开关（复选）与主题选择（单选组），行首指示器对齐。
 */
import { Menubar } from "@matt-ui/ui";
import { useState } from "react";

export default function MenubarCheckboxRadioDemo() {
  const [theme, setTheme] = useState("system");
  const [minimap, setMinimap] = useState(true);

  return (
    <div className="flex flex-col gap-3">
      <Menubar
        menus={[
          {
            id: "view",
            label: "视图",
            items: [
              {
                type: "checkbox",
                id: "minimap",
                label: "缩略图",
                shortcut: "⌥⌘M",
                checked: minimap,
                onCheckedChange: setMinimap,
              },
              { type: "checkbox", id: "breadcrumbs", label: "面包屑", defaultChecked: true },
              { type: "checkbox", id: "whitespace", label: "显示空白字符" },
              { type: "separator", id: "s1" },
              {
                type: "radio-group",
                id: "theme",
                label: "主题",
                value: theme,
                onValueChange: setTheme,
                items: [
                  { id: "light", label: "浅色", radioValue: "light" },
                  { id: "dark", label: "深色", radioValue: "dark" },
                  { id: "system", label: "跟随系统", radioValue: "system" },
                ],
              },
            ],
          },
        ]}
      />
      <p className="text-xs text-muted-foreground">
        当前主题：{theme === "light" ? "浅色" : theme === "dark" ? "深色" : "跟随系统"}
        {" · "}缩略图：{minimap ? "开" : "关"}
      </p>
    </div>
  );
}
