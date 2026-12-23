"use client";

import { AppShellInset, type AppShellData } from "@matt-ui/screens";
import { RAW_WORKSPACE_BOOTSTRAP, type RawWorkspaceBootstrap } from "./data";

const adaptBootstrap = (raw: RawWorkspaceBootstrap): AppShellData => ({
  workspace: { name: raw.orgName },
  user: { name: raw.memberName, email: raw.memberEmail },
  navItems: raw.menu.map((item) => ({ id: item.key, label: item.title, count: item.badgeCount })),
  workspaceTools: raw.quickTools.map((tool) => ({
    id: tool.key,
    label: tool.title,
    shortcut: tool.hotkey,
  })),
});

export default function AppShellInsetAdapterDemo() {
  return (
    <AppShellInset
      data={RAW_WORKSPACE_BOOTSTRAP}
      adapter={adaptBootstrap}
      labels={{ emptySlotTitle: "已通过 adapter 接入业务工作区" }}
    />
  );
}
