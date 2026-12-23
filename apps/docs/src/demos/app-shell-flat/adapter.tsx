"use client";

import { AppShellFlat, type AppShellFlatData } from "@matt-ui/screens";
import { RAW_WORKSPACE_BOOTSTRAP, type RawWorkspaceBootstrap } from "./data";

const adaptBootstrap = (raw: RawWorkspaceBootstrap): AppShellFlatData => ({
  workspace: { name: raw.orgName },
  user: { name: raw.memberName, email: raw.memberEmail },
  navItems: raw.menu.map((item) => ({ id: item.key, label: item.title, count: item.badgeCount })),
  workspaceTools: raw.quickTools.map((tool) => ({
    id: tool.key,
    label: tool.title,
    shortcut: tool.hotkey,
  })),
});

export default function AppShellFlatAdapterDemo() {
  return <AppShellFlat data={RAW_WORKSPACE_BOOTSTRAP} adapter={adaptBootstrap} />;
}
