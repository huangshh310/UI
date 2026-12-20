"use client";

import { AdvancedDataTable, type AdvancedTableColumn } from "@matt-ui/ui";
import { DEPLOYMENTS_RESPONSE, toDeploymentRows, type DeploymentRow } from "./data";

const COLUMNS: AdvancedTableColumn<DeploymentRow>[] = [
  { id: "service", header: "Service", accessor: (r) => r.service, sortable: true, hideable: false },
  { id: "env", header: "Env", accessor: (r) => r.env },
  {
    id: "commit",
    header: "Commit",
    accessor: (r) => r.commit,
    cell: (r) => <code className="font-mono text-xs text-muted-foreground">{r.commit}</code>,
  },
  { id: "seconds", header: "Duration", accessor: (r) => r.seconds, sortable: true, align: "right" },
];

export default function AdvancedDataTableAdapterDemo() {
  return (
    <AdvancedDataTable
      title="Deployments"
      description="Raw API response converted to rows by an adapter"
      data={DEPLOYMENTS_RESPONSE}
      adapter={toDeploymentRows}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      labels={{
        searchPlaceholder: "Search deployments…",
        densityCompact: "Compact",
        densityNormal: "Normal",
        densityComfortable: "Relaxed",
        columns: "Columns",
        visibleColumns: "Visible columns",
        range: (start, end, total) => `${start}–${end} of ${total}`,
        page: (page, pageCount) => `Page ${page} of ${pageCount}`,
        previousPage: "Previous page",
        nextPage: "Next page",
      }}
    />
  );
}
