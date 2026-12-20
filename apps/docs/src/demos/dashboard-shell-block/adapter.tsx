"use client";

import { DashboardShellBlock } from "@matt-ui/ui";
import { CLUSTER_API_RESPONSE, toDashboardShellData } from "./data";

const compactFmt = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function DashboardShellBlockAdapterDemo() {
  return (
    <DashboardShellBlock
      workspaceName="Edge Telemetry"
      workspaceTier="Global"
      data={CLUSTER_API_RESPONSE}
      adapter={toDashboardShellData}
      formatValue={(value) => compactFmt.format(value)}
      labels={{
        allFilter: "All",
        statusFilterLabel: "Filter by status",
        columnService: "Service",
        columnRegion: "POP",
        columnStatus: "Status",
        columnLatency: "P95 (ms)",
        sectionTitle: (nav) => `${nav} · Instances`,
        itemCount: (count) => `${count} items`,
        commandTrigger: "Jump to…",
        commandHeading: "Console",
      }}
    />
  );
}
