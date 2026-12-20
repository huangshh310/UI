"use client";

/**
 * 示例：AdvancedDataTable 的极简斑马纹变体、默认隐藏列、破坏性批量操作与骨架切换。
 */
import {
  AdvancedDataTable,
  Badge,
  Button,
  type AdvancedTableColumn,
  type AdvancedTableFacet,
} from "@matt-ui/ui";
import { useState } from "react";
import { KEYS, type ApiKeyRow } from "./data";

const COLS: AdvancedTableColumn<ApiKeyRow>[] = [
  {
    id: "name",
    header: "密钥名称",
    accessor: (r) => r.name,
    cell: (r) => <span className="font-medium text-foreground">{r.name}</span>,
    sortable: true,
    hideable: false,
  },
  {
    id: "prefix",
    header: "前缀",
    accessor: (r) => r.prefix,
    cell: (r) => (
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
        {r.prefix}…
      </code>
    ),
  },
  {
    id: "env",
    header: "环境",
    accessor: (r) => r.env,
    cell: (r) => (
      <Badge variant={r.env === "production" ? "success" : "secondary"} dot>
        {r.env === "production" ? "生产" : "预发"}
      </Badge>
    ),
  },
  {
    id: "lastUsed",
    header: "最近使用",
    accessor: (r) => r.lastUsed,
    cell: (r) => <span className="text-muted-foreground">{r.lastUsed}</span>,
  },
  {
    id: "requests",
    header: "24h 调用",
    accessor: (r) => r.requests,
    cell: (r) => <span className="font-mono text-xs">{r.requests.toLocaleString()}</span>,
    sortable: true,
    align: "right",
  },
];

const FACETS: AdvancedTableFacet<ApiKeyRow>[] = [
  {
    id: "env",
    label: "环境",
    getValue: (r) => r.env,
    options: [
      { value: "production", label: "生产" },
      { value: "staging", label: "预发" },
    ],
  },
];

export default function AdvancedDataTableVariantsDemo() {
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<string | null>(null);

  return (
    <div className="flex w-full flex-col gap-2">
      <AdvancedDataTable
        title="API 密钥管理"
        description="Minimal + Striped 变体：默认隐藏“最近使用”列，可通过列显隐毛玻璃弹层按需开启"
        variant="minimal"
        striped
        status={loading ? "loading" : undefined}
        data={KEYS}
        columns={COLS}
        getRowId={(r) => r.id}
        defaultHiddenColumns={["lastUsed"]}
        facets={FACETS}
        onRowClick={(row) => setLog(`正在检查密钥：${row.name}（${row.prefix}）`)}
        batchActions={[
          {
            id: "revoke",
            label: "吊销所选密钥",
            tone: "destructive",
            onAction: (rows) => setLog(`已提交吊销 ${rows.length} 个密钥`),
          },
        ]}
        toolbarActions={
          <Button variant="outline" size="sm" onClick={() => setLoading((v) => !v)}>
            {loading ? "结束加载" : "骨架预览"}
          </Button>
        }
      />
      {log && <p className="m-0 px-1 font-mono text-xs text-muted-foreground">{log}</p>}
    </div>
  );
}
