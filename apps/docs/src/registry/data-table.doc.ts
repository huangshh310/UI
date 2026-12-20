import type { ComponentDoc } from "./registry.types";

export const DATA_TABLE_DOC: ComponentDoc = {
  slug: "data-table",
  name: "Data Table",
  description:
    "声明式数据表格：数据由使用者提供并可经 adapter 转换，支持列排序、全局搜索、分页、行选择、可展开详情子行与加载 / 空 / 错误状态。",
  category: "charts",
  registryName: "data-table",
  usage: `import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

interface Row { id: string; service: string; p95Ms: number; }
interface ApiRes { nodes: { id: string; name: string; p95: number }[]; }

const columns: DataTableColumn<Row>[] = [
  { id: "service", header: "服务", accessor: (r) => r.service, sortable: true },
  { id: "p95Ms", header: "P95", accessor: (r) => r.p95Ms, sortable: true, align: "right" },
];

export function ServiceTable({ response, isLoading, error, refetch, onRowClick }: {
  response?: ApiRes; isLoading: boolean; error?: string; refetch: () => void; onRowClick: (row: Row) => void;
}) {
  return (
    <DataTable
      title="服务节点"
      data={response}
      adapter={(res) => res.nodes.map((n) => ({ id: n.id, service: n.name, p95Ms: n.p95 }))}
      columns={columns}
      getRowId={(row) => row.id}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      searchable
      selectable
      onRowClick={onRowClick}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "data-table-basic",
      name: "可排序与分页数据表",
      description: "支持点击表头切换升/降序、关键字实时过滤与清除、分页与批量勾选。",
      file: "data-table/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态；标题栏在非成功态保持可见。",
      file: "data-table/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口与英文文案",
      description: "data 直接传入原始遥测响应，经 adapter 转换为行数组，并演示 labels 覆盖。",
      file: "data-table/adapter.tsx",
      directory: false,
    },
    {
      slug: "expandable",
      name: "可展开详情子行网格",
      description: "传入 renderSubRow 自动在左侧挂载展开按钮列。",
      file: "data-table/expandable.tsx",
      directory: false,
    },
    {
      slug: "inline-actions",
      name: "内联状态切换与空态/加载态预览",
      description: "在单元格内直接切换展陈状态，并通过工具栏预览正常、空态与加载态。",
      file: "data-table/inline-actions.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "极简斑马纹、行点击与加载态切换",
      description: '展示 variant="minimal"、density="compact"、striped 与行点击回调。',
      file: "data-table/variants.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "无搜索精简只读指标表",
      description: "关闭搜索框与勾选列，仅保留表头排序与语义徽章。",
      file: "data-table/compact.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "data", type: "TData[] | TSource", defaultValue: "—", description: "行数据或源数据。" },
    {
      name: "adapter",
      type: "(source: TSource) => TData[]",
      defaultValue: "—",
      description: "源数据适配函数。",
    },
    {
      name: "columns",
      type: "DataTableColumn<TData>[]",
      defaultValue: "必填",
      description: "声明式列定义。",
    },
    {
      name: "getRowId",
      type: "(row: TData, index: number) => string",
      defaultValue: "行索引",
      description: "行唯一标识。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误信息。" },
    { name: "onRetry", type: "() => void", defaultValue: "—", description: "错误态重试回调。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    { name: "title", type: "ReactNode", defaultValue: "—", description: "表格标题。" },
    { name: "description", type: "ReactNode", defaultValue: "—", description: "表格副标题。" },
    {
      name: "variant",
      type: '"default" | "minimal" | "ghost"',
      defaultValue: '"default"',
      description: "容器风格。",
    },
    {
      name: "density",
      type: '"compact" | "normal" | "comfortable"',
      defaultValue: '"normal"',
      description: "行高密度。",
    },
    { name: "striped", type: "boolean", defaultValue: "false", description: "是否开启斑马纹。" },
    { name: "stickyHeader", type: "boolean", defaultValue: "false", description: "是否吸顶表头。" },
    {
      name: "toolbarActions",
      type: "ReactNode",
      defaultValue: "—",
      description: "工具栏右侧扩展槽。",
    },
    { name: "searchable", type: "boolean", defaultValue: "false", description: "是否显示搜索框。" },
    {
      name: "searchPlaceholder",
      type: "string",
      defaultValue: "labels.searchPlaceholder",
      description: "搜索占位符。",
    },
    { name: "selectable", type: "boolean", defaultValue: "false", description: "是否开启多选列。" },
    { name: "pageSize", type: "number", defaultValue: "5", description: "每页行数。" },
    {
      name: "renderSubRow",
      type: "(row: TData) => ReactNode",
      defaultValue: "—",
      description: "展开行详情渲染。",
    },
    { name: "query", type: "string", defaultValue: "—", description: "受控搜索关键字。" },
    { name: "defaultQuery", type: "string", defaultValue: '""', description: "非受控初始关键字。" },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索关键字变化回调。",
    },
    { name: "sorting", type: "DataTableSorting", defaultValue: "—", description: "受控排序状态。" },
    {
      name: "defaultSorting",
      type: "DataTableSorting",
      defaultValue: "[]",
      description: "非受控初始排序。",
    },
    {
      name: "onSortingChange",
      type: "(sorting: DataTableSorting) => void",
      defaultValue: "—",
      description: "排序变化回调。",
    },
    { name: "selectedRowIds", type: "string[]", defaultValue: "—", description: "受控已选行 ID。" },
    {
      name: "defaultSelectedRowIds",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始已选行 ID。",
    },
    {
      name: "onSelectedRowIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "已选行 ID 变化回调。",
    },
    {
      name: "expandedRowIds",
      type: "string[]",
      defaultValue: "—",
      description: "受控已展开行 ID。",
    },
    {
      name: "defaultExpandedRowIds",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始已展开行 ID。",
    },
    {
      name: "onExpandedRowIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "已展开行 ID 变化回调。",
    },
    {
      name: "pageIndex",
      type: "number",
      defaultValue: "—",
      description: "受控页码（从 0 开始）。",
    },
    {
      name: "defaultPageIndex",
      type: "number",
      defaultValue: "0",
      description: "非受控初始页码。",
    },
    {
      name: "onPageIndexChange",
      type: "(pageIndex: number) => void",
      defaultValue: "—",
      description: "页码变化回调。",
    },
    {
      name: "onSelectionChange",
      type: "(rows: TData[]) => void",
      defaultValue: "—",
      description: "选中行对象数组回调。",
    },
    {
      name: "onRowClick",
      type: "(row: TData) => void",
      defaultValue: "—",
      description: "单行点击回调。",
    },
    {
      name: "labels",
      type: "Partial<DataTableLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部与状态文案。",
    },
  ],
  accessibility: [
    "可排序表头通过 aria-sort 动态声明 ascending / descending 状态，按钮支持键盘触发。",
    "展开子行按钮声明 aria-expanded 与具名 aria-label，支持纯键盘展开与收起。",
    "宽表格滚动容器可被键盘聚焦（tabIndex=0）并具备无障碍名称；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
