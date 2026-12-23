"use client";

import { AgentsDirectoryScreen } from "@matt-ui/screens";
import { AGENTS_DIRECTORY_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentsDirectoryScreenBasicDemo() {
  return (
    <AgentsDirectoryScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENTS_DIRECTORY_SAMPLE_DATA}
      onSelectAgent={noop}
      onCreateAgent={noop}
    />
  );
}
