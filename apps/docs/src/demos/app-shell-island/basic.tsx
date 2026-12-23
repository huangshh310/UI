"use client";

import { AppShellIsland } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AppShellIslandBasicDemo() {
  return (
    <AppShellIsland
      data={APP_SHELL_SAMPLE_DATA}
      onNavChange={noop}
      onToolSelect={noop}
      onAnnouncementAction={noop}
      onGettingStartedClick={noop}
    />
  );
}
