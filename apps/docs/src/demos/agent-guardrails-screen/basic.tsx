"use client";

import { AgentGuardrailsScreen } from "@matt-ui/screens";
import { AGENT_GUARDRAILS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentGuardrailsScreenBasicDemo() {
  return (
    <AgentGuardrailsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_GUARDRAILS_SAMPLE_DATA}
      onToggleRule={noop}
      onApproveEvent={noop}
      onBlockEvent={noop}
    />
  );
}
