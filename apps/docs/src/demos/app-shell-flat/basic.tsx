"use client";

import { AppShellFlat } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AppShellFlatBasicDemo() {
  return (
    <AppShellFlat
      data={APP_SHELL_SAMPLE_DATA}
      onHeaderTitleClick={noop}
      onShare={noop}
      onMore={noop}
      onNavChange={noop}
      onCommandSelect={noop}
      onToolSelect={noop}
      onToolMore={noop}
      onAnnouncementAction={noop}
      onGettingStartedClick={noop}
    />
  );
}
