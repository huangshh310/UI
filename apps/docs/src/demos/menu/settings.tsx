"use client";

/**
 * 示例：设置型菜单，复选开关、单选主题、行首图标与导出子菜单。
 */
import { Menu } from "@matt-ui/ui";
import { FileDown, Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";

interface SettingsState {
  theme: string;
  setTheme: (value: string) => void;
  notifications: boolean;
  setNotifications: (checked: boolean) => void;
  autoplay: boolean;
  setAutoplay: (checked: boolean) => void;
}

const checkboxItems = (state: SettingsState) =>
  (["notifications", "autoplay"] as const).map((key) => ({
    type: "checkbox" as const,
    id: key,
    label: key === "notifications" ? "推送通知" : "自动播放视频",
    checked: state[key],
    onCheckedChange: key === "notifications" ? state.setNotifications : state.setAutoplay,
  }));

const buildItems = (state: SettingsState) => [
  ...checkboxItems(state),
  { type: "separator" as const, id: "s1" },
  {
    type: "radio-group" as const,
    id: "theme",
    label: "外观",
    value: state.theme,
    onValueChange: state.setTheme,
    items: [
      { id: "light", label: "浅色", radioValue: "light", icon: <Sun className="size-3.5" /> },
      { id: "dark", label: "深色", radioValue: "dark", icon: <Moon className="size-3.5" /> },
      {
        id: "system",
        label: "跟随系统",
        radioValue: "system",
        icon: <Monitor className="size-3.5" />,
      },
    ],
  },
  { type: "separator" as const, id: "s2" },
  {
    id: "export",
    label: "导出数据",
    icon: <FileDown className="size-3.5" />,
    children: [
      { id: "csv", label: "CSV 表格" },
      { id: "json", label: "JSON 备份" },
    ],
  },
];

export default function MenuSettingsDemo() {
  const [theme, setTheme] = useState("system");
  const [notifications, setNotifications] = useState(true);
  const [autoplay, setAutoplay] = useState(false);

  return (
    <Menu
      labels={{ trigger: "偏好设置" }}
      items={buildItems({
        theme,
        setTheme,
        notifications,
        setNotifications,
        autoplay,
        setAutoplay,
      })}
    />
  );
}
