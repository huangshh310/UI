"use client";

import { AgentStepInspectorScreen } from "@matt-ui/screens";
import { AGENT_STEP_INSPECTOR_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentStepInspectorScreenBasicDemo() {
  return (
    <AgentStepInspectorScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_STEP_INSPECTOR_SAMPLE_DATA}
      onAskWhy={noop}
      onRerunItem={noop}
    />
  );
}
