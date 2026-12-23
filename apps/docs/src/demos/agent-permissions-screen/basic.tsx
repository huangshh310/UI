"use client";

import { AgentPermissionsScreen } from "@matt-ui/screens";
import { AGENT_PERMISSIONS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentPermissionsScreenBasicDemo() {
  return (
    <AgentPermissionsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_PERMISSIONS_SAMPLE_DATA}
      onChangeAutonomy={noop}
      onToggleRedLine={noop}
      onChangeAppAction={noop}
    />
  );
}
