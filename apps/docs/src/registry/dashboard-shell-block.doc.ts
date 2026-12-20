import type { ComponentDoc } from "./registry.types";

export const DASHBOARD_SHELL_BLOCK_DOC: ComponentDoc = {
  slug: "dashboard-shell-block",
  name: "Dashboard Shell Block",
  description:
    "由侧边栏、CommandMenu、Breadcrumb、KPI Card 与 DataTable 组合的控制台骨架。业务数据由使用者提供并可经 adapter 转换，支持标准发丝框架、内嵌画布与极简侧栏三种布局变体及加载 / 空 / 错误状态。",
  category: "blocks",
  registryName: "dashboard-shell-block",
  usage: `import { DashboardShellBlock, type DashboardShellData } from "@/components/ui/dashboard-shell-block";

interface ClusterSnapshot {
  metrics: { id: string; name: string; count: number; change: string }[];
  services: { id: string; name: string; region: string; status: string; latencyMs: number }[];
}

const toShellData = (res: ClusterSnapshot): DashboardShellData => ({
  kpis: res.metrics.map((m) => ({ id: m.id, label: m.name, value: m.count, delta: m.change, tone: "success" })),
  rows: res.services.map((s) => ({
    id: s.id,
    service: s.name,
    region: s.region,
    status: s.status,
    statusTone: "success",
    latency: \`\${s.latencyMs}ms\`,
  })),
});

export function ConsoleView({ response, isLoading, error, refetch }: {
  response?: ClusterSnapshot;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <DashboardShellBlock
      workspaceName="Ops Cloud"
      workspaceTier="Production"
      variant="inset"
      data={response}
      adapter={toShellData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRefresh={refetch}
      onPrimaryAction={() => openReleaseDrawer()}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "可折叠控制台工作区",
      description:
        "单层 1px 发丝架构边界，内置侧边栏折叠、命令面板跳转、状态筛选胶囊、KPI 指标与实时排序表格。",
      file: "dashboard-shell-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动工作区数据区域的加载骨架、空态与带重试的错误态；侧边栏与顶栏框架保持可见。",
      file: "dashboard-shell-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 传入原始集群响应并通过 adapter 转换为 DashboardShellData，同时演示 formatValue 与 labels 覆盖。",
      file: "dashboard-shell-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "edge",
      name: "极简边缘集群控制台",
      description: '传入 workspaceName、workspaceTier 与 variant="minimal" 定制紧凑边缘控制台。',
      file: "dashboard-shell-block/edge.tsx",
      directory: false,
    },
    {
      slug: "inset",
      name: "内嵌画布与自定义 KPI 指标",
      description:
        '通过 variant="inset" 将主工作区浮起于柔和侧栏槽内，并支持自定义指标与顶部主操作回调。',
      file: "dashboard-shell-block/inset.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DashboardShellData | TSource",
      defaultValue: "—",
      description:
        "控制台数据（navItems、kpis、rows、statusFilters）；缺省且无 children 时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DashboardShellData",
      defaultValue: "—",
      description: "将自有接口结构转换为 DashboardShellData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据或 children 为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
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
    {
      name: "workspaceName",
      type: "ReactNode",
      defaultValue: "labels.workspaceTitle",
      description: "工作区显示名称。",
    },
    {
      name: "workspaceTier",
      type: "ReactNode",
      defaultValue: "—",
      description: "工作区环境或套餐副标签。",
    },
    {
      name: "variant",
      type: '"default" | "inset" | "minimal"',
      defaultValue: '"default"',
      description: "控制台外框与侧边栏视觉布局变体。",
    },
    {
      name: "collapsed",
      type: "boolean",
      defaultValue: "—",
      description: "受控侧边栏折叠状态。",
    },
    {
      name: "defaultCollapsed",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始侧边栏折叠状态。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑密度模式。",
    },
    {
      name: "primaryActionLabel",
      type: "string",
      defaultValue: "labels.primaryAction",
      description: "顶栏右侧主按钮文案。",
    },
    {
      name: "navItems",
      type: "readonly DashboardNavItem[]",
      defaultValue: "data.navItems",
      description: "框架级侧边导航列表，优先于 data.navItems，非成功态仍可见。",
    },
    {
      name: "activeNav",
      type: "string",
      defaultValue: "—",
      description: "受控当前导航分组 ID。",
    },
    {
      name: "defaultActiveNav",
      type: "string",
      defaultValue: "navItems[0].id",
      description: "非受控初始导航分组 ID。",
    },
    {
      name: "statusFilter",
      type: "string",
      defaultValue: "—",
      description: "受控当前状态筛选值。",
    },
    {
      name: "defaultStatusFilter",
      type: "string",
      defaultValue: "labels.allFilter",
      description: "非受控初始状态筛选值。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "Intl.NumberFormat",
      description: "覆盖数字型 KPI、导航计数与延迟的格式化。",
    },
    {
      name: "labels",
      type: "Partial<DashboardShellBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部生成文案与数据状态文案。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "自定义主工作区内容，传入后替换默认 KPI 与表格。",
    },
    {
      name: "onCollapsedChange",
      type: "(collapsed: boolean) => void",
      defaultValue: "—",
      description: "折叠或展开侧边栏时触发。",
    },
    {
      name: "onNavChange",
      type: "(navId: string) => void",
      defaultValue: "—",
      description: "切换侧边导航分组时触发。",
    },
    {
      name: "onStatusFilterChange",
      type: "(status: string) => void",
      defaultValue: "—",
      description: "切换状态筛选胶囊时触发。",
    },
    {
      name: "onPrimaryAction",
      type: "() => void",
      defaultValue: "—",
      description: "点击顶栏主操作按钮回调；未提供时不渲染按钮。",
    },
    {
      name: "onRefresh",
      type: "() => void",
      defaultValue: "—",
      description: "点击顶栏刷新按钮回调；未提供时不渲染按钮，加载态自动禁用。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态重试按钮回调。",
    },
  ],
  accessibility: [
    '折叠按钮具备动态无障碍名称（折叠侧边栏 / 展开侧边栏），当前激活导航项标注 aria-current="page"。',
    "状态筛选胶囊使用 fieldset 与 aria-pressed 表达当前筛选态，数据加载态标注 aria-busy，错误态使用 role=alert 播报。",
  ],
};
