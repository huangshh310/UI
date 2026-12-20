"use client";

import { Menu, type MenuItemNode } from "@matt-ui/ui";
import {
  ChevronDown,
  CreditCard,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { useState } from "react";

const THEME_LABELS: Record<string, string> = {
  system: "跟随系统",
  light: "浅色",
  dark: "深色",
};

const AccountHeaderBlock = () => (
  <div className="flex items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
      林
    </span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium text-foreground">林致远</p>
      <p className="truncate text-xs text-muted-foreground">lin@matt.dev</p>
    </div>
    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
      Pro
    </span>
  </div>
);

const buildThemeSubmenu = (theme: string, onThemeChange: (val: string) => void): MenuItemNode => ({
  id: "appearance",
  label: `外观主题 · ${THEME_LABELS[theme]}`,
  icon: <Monitor className="size-4" />,
  children: [
    {
      type: "radio-group",
      id: "account-theme",
      value: theme,
      closeOnClick: true,
      onValueChange: onThemeChange,
      items: [
        {
          id: "system",
          label: "跟随系统",
          radioValue: "system",
          icon: <Monitor className="size-3.5" />,
        },
        { id: "light", label: "浅色", radioValue: "light", icon: <Sun className="size-3.5" /> },
        { id: "dark", label: "深色", radioValue: "dark", icon: <Moon className="size-3.5" /> },
      ],
    },
  ],
});

const buildAccountItems = (
  theme: string,
  onThemeChange: (val: string) => void,
  onAction: (msg: string) => void,
): MenuItemNode[] => [
  {
    id: "workspace",
    label: "工作区设置",
    description: "成员角色、单点登录与审计策略",
    icon: <Settings className="size-4" />,
    shortcut: "⌘,",
    onSelect: () => onAction("打开工作区设置"),
  },
  {
    id: "keys",
    label: "API 密钥",
    description: "签发与轮换服务端访问令牌",
    icon: <KeyRound className="size-4" />,
    onSelect: () => onAction("管理 API 密钥"),
  },
  {
    id: "billing",
    label: "用量与账单",
    description: "查看本月额度消耗与发票记录",
    icon: <CreditCard className="size-4" />,
    onSelect: () => onAction("查看用量与账单"),
  },
  { type: "separator", id: "sep-1" },
  buildThemeSubmenu(theme, onThemeChange),
  { type: "separator", id: "sep-2" },
  {
    id: "logout",
    label: "退出登录",
    icon: <LogOut className="size-4" />,
    destructive: true,
    onSelect: () => onAction("已触发退出登录"),
  },
];

export default function MenuAccountHeaderDemo() {
  const [theme, setTheme] = useState("system");
  const [lastAction, setLastAction] = useState("点击头像按钮查看富内容下拉菜单");

  const items = buildAccountItems(
    theme,
    (val) => {
      setTheme(val);
      setLastAction(`外观主题切换为「${THEME_LABELS[val]}」`);
    },
    setLastAction,
  );

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <Menu
        surface="clean"
        align="start"
        className="w-64"
        header={<AccountHeaderBlock />}
        items={items}
        trigger={
          <button
            type="button"
            className="inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground shadow-2xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
              林
            </span>
            <span>林致远</span>
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </button>
        }
      />
      <p className="text-xs text-muted-foreground">{lastAction}</p>
    </div>
  );
}
