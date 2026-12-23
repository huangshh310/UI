"use client";

import { AgentAnalyticsScreen } from "@matt-ui/screens";
import { AGENT_ANALYTICS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentAnalyticsScreenBasicDemo() {
  return (
    <AgentAnalyticsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_ANALYTICS_SAMPLE_DATA}
      onPeriodChange={noop}
      onToggleModelFilter={noop}
      onSelectModel={noop}
    />
  );
}
