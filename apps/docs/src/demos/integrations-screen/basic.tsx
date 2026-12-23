"use client";

import { IntegrationsScreen } from "@matt-ui/screens";
import { INTEGRATIONS_SAMPLE_DATA, INTEGRATIONS_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function IntegrationsScreenBasicDemo() {
  return (
    <IntegrationsScreen
      shell="inset"
      shellData={INTEGRATIONS_SHELL_DATA}
      data={INTEGRATIONS_SAMPLE_DATA}
      onConnect={noop}
      onConfigure={noop}
      onDisconnect={noop}
      onCategoryChange={noop}
    />
  );
}
