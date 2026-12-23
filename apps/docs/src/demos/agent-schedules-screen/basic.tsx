"use client";

import { AgentSchedulesScreen } from "@matt-ui/screens";
import { AGENT_SCHEDULES_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentSchedulesScreenBasicDemo() {
  return (
    <AgentSchedulesScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_SCHEDULES_SAMPLE_DATA}
      onToggleSchedule={noop}
      onRunNow={noop}
      onCreateSchedule={noop}
    />
  );
}
