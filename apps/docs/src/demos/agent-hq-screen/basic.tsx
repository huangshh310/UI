"use client";

import { AgentHqScreen } from "@matt-ui/screens";
import { AGENT_HQ_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentHqScreenBasicDemo() {
  return (
    <AgentHqScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_HQ_SAMPLE_DATA}
      onSelectAgent={noop}
      onSignOff={noop}
    />
  );
}
