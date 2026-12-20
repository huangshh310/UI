"use client";

import { DashboardShellBlock } from "@matt-ui/ui";
import { DASHBOARD_SAMPLE_DATA } from "./data";

export default function DashboardShellBlockEdgeDemo() {
  return (
    <DashboardShellBlock
      workspaceName="Acme Edge Cluster"
      workspaceTier="Staging · AP-East"
      variant="minimal"
      compact
      data={DASHBOARD_SAMPLE_DATA}
    />
  );
}
