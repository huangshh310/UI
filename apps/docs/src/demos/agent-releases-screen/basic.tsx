"use client";

import { AgentReleasesScreen } from "@matt-ui/screens";
import { AGENT_RELEASES_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentReleasesScreenBasicDemo() {
  return (
    <AgentReleasesScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_RELEASES_SAMPLE_DATA}
      onSelectRelease={noop}
      onPromoteRelease={noop}
      onRollbackRelease={noop}
      onReviewGate={noop}
    />
  );
}
