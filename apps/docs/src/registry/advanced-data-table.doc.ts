/**
 * Advanced Data Table 的文档数据。
 */
import { ADVANCED_DATA_TABLE_API } from "./advanced-data-table.api";
import type { ComponentDoc } from "./registry.types";

export const ADVANCED_DATA_TABLE_DOC: ComponentDoc = {
  slug: "advanced-data-table",
  name: "Advanced Data Table",
  description:
    "支持多选分面筛选、毛玻璃列显隐弹层、行密度切换、斑马纹、批量动作栏与 CSV 导出的高级数据表格。行数据由使用者提供并可经 adapter 转换，搜索、密度、列显隐、筛选、排序、行选择与分页均支持受控与非受控，内置加载 / 空 / 错误状态。",
  category: "charts",
  registryName: "advanced-data-table",
  usage: `import {
  AdvancedDataTable,
  type AdvancedTableColumn,
} from "@/components/ui/advanced-data-table";
import { useState } from "react";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface DeploymentsResponse {
  items: { id: string; service: string; env: string; duration_ms: number }[];
}

interface Deployment {
  id: string;
  service: string;
  env: string;
  seconds: number;
}

const toRows = (res: DeploymentsResponse): Deployment[] =>
  res.items.map((row) => ({ ...row, seconds: Math.round(row.duration_ms / 1000) }));

const columns: AdvancedTableColumn<Deployment>[] = [
  { id: "service", header: "服务", accessor: (r) => r.service, sortable: true },
  { id: "env", header: "环境", accessor: (r) => r.env },
  { id: "seconds", header: "耗时 (s)", accessor: (r) => r.seconds, align: "right" },
];

export function Deployments({ response, isLoading, error, refetch, rollback }: {
  response?: DeploymentsResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  rollback: (ids: string[]) => void;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  return (
    <AdvancedDataTable
      title="部署记录"
      data={response}
      adapter={toRows}
      columns={columns}
      getRowId={(row) => row.id}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      pageIndex={pageIndex}
      onPageIndexChange={setPageIndex}
      batchActions={[
        { id: "rollback", label: "回滚所选", onAction: (rows) => rollback(rows.map((r) => r.id)) },
      ]}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "advanced-data-table-basic",
      name: "分面筛选与列控制表格",
      description: "支持多选分面弹层筛选、毛玻璃列显隐弹窗、紧凑/标准/宽松密度切换与批量动作。",
      file: "advanced-data-table/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动表格区域的加载骨架、空态与带重试的错误态；标题与工具栏在各状态下保持可见。",
      file: "advanced-data-table/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "data 传入后端原始响应，adapter 转换为行数据，同时演示 labels 覆盖为英文。",
      file: "advanced-data-table/adapter.tsx",
      directory: false,
    },
    {
      slug: "studio-inventory",
      name: "作品档案多维数据网格",
      description: "结合媒介与状态双分面、defaultHiddenColumns、斑马纹、CSV 导出与批量归档动作。",
      file: "advanced-data-table/studio-inventory.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "极简斑马纹、默认隐藏列与破坏性批操作",
      description:
        '展示 variant="minimal"、striped、defaultHiddenColumns、行点击与 status="loading" 骨架预览。',
      file: "advanced-data-table/variants.tsx",
      directory: false,
    },
    {
      slug: "audit",
      name: "紧凑密度无障碍巡检表",
      description: '以 defaultDensity="compact" 配合主题分面筛选展示双主题巡检结果。',
      file: "advanced-data-table/audit.tsx",
      directory: false,
    },
  ],
  api: ADVANCED_DATA_TABLE_API,
  accessibility: [
    "列显隐毛玻璃弹层自动管理焦点与 Escape 关闭，内部复选框完整支持空格键切换。",
    "分面筛选与密度按钮均通过 aria-pressed 明确声明当前选中态，密度切换组带 role=group 名称，统一单层清晰焦点环。",
    "表格滚动区域可键盘聚焦并以 title 或 labels.table 命名；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "所有排序、滚动、清除搜索与勾选操作均可纯键盘完成。",
  ],
};
