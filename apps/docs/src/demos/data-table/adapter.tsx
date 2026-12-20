"use client";

import { DataTable, type DataTableColumn } from "@matt-ui/ui";
import { TELEMETRY_API_RESPONSE, toServiceLatencyRows, type ServiceLatencyRow } from "./data";

const COLUMNS: DataTableColumn<ServiceLatencyRow>[] = [
  { id: "service", header: "Service", accessor: (r) => r.service, sortable: true },
  { id: "region", header: "Region", accessor: (r) => r.region, sortable: true },
  {
    id: "p95Ms",
    header: "P95 Latency",
    accessor: (r) => r.p95Ms,
    cell: (r) => <span className="font-mono text-xs tabular-nums">{r.p95Ms} ms</span>,
    sortable: true,
    align: "right",
  },
];

export default function DataTableAdapterDemo() {
  return (
    <DataTable
      title="Service Latency"
      description="Raw API response adapted to table rows"
      data={TELEMETRY_API_RESPONSE}
      adapter={toServiceLatencyRows}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      searchable
      pageSize={3}
      labels={{
        search: "Search services",
        searchPlaceholder: "Filter services…",
        clearSearch: "Clear search",
        compactTotalCount: (count) => `${count} rows`,
        range: (start, end, total) => `${start}–${end} of ${total}`,
        page: (page, pageCount) => `Page ${page} / ${pageCount}`,
        previousPage: "Previous page",
        nextPage: "Next page",
      }}
    />
  );
}
