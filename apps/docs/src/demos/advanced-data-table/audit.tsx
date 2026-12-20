"use client";

import { AdvancedDataTable, Badge, type AdvancedTableColumn } from "@matt-ui/ui";
import { AUDIT_ROWS, type AuditRow } from "./data";

const AUDIT_COLS: AdvancedTableColumn<AuditRow>[] = [
  { id: "route", header: "路由", accessor: (r) => r.route, sortable: true, hideable: false },
  { id: "theme", header: "主题", accessor: (r) => r.theme },
  {
    id: "violations",
    header: "axe 违规",
    accessor: (r) => r.violations,
    cell: (r) => (
      <Badge variant="success" dot>
        {r.violations} 违规
      </Badge>
    ),
  },
  { id: "duration", header: "耗时", accessor: (r) => r.duration, align: "right" },
];

export default function AdvancedDataTableAuditDemo() {
  return (
    <div className="w-full">
      <AdvancedDataTable
        title="无障碍巡检报告"
        description="默认紧凑密度展示最近一次 Playwright axe 巡检记录"
        data={AUDIT_ROWS}
        columns={AUDIT_COLS}
        getRowId={(r) => r.id}
        defaultDensity="compact"
        facets={[
          {
            id: "theme",
            label: "主题",
            getValue: (r) => r.theme,
            options: [
              { value: "浅色", label: "浅色" },
              { value: "深色", label: "深色" },
            ],
          },
        ]}
      />
    </div>
  );
}
