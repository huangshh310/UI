"use client";

import { AppShellInset } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AppShellInsetBasicDemo() {
  return (
    <AppShellInset
      data={APP_SHELL_SAMPLE_DATA}
      onNavChange={noop}
      onCommandSelect={noop}
      onToolSelect={noop}
      onToolMore={noop}
      onAnnouncementAction={noop}
      onGettingStartedClick={noop}
      onWorkspaceMenuAction={noop}
      onUserMenuAction={noop}
    />
  );
}
