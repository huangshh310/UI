import type { DashboardKpiItem, DashboardNavItem, DashboardShellData } from "@matt-ui/ui";
import { Activity, Layers, Server } from "lucide-react";

export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  {
    id: "overview",
    label: "运行概览",
    count: "24",
    matchAll: true,
    icon: <Activity aria-hidden="true" className="size-3.5 shrink-0" />,
  },
  {
    id: "clusters",
    label: "边缘节点",
    count: "3",
    icon: <Server aria-hidden="true" className="size-3.5 shrink-0" />,
  },
  {
    id: "registry",
    label: "组件清单",
    count: "89",
    icon: <Layers aria-hidden="true" className="size-3.5 shrink-0" />,
  },
];

export const DASHBOARD_SAMPLE_DATA: DashboardShellData = {
  navItems: DASHBOARD_NAV_ITEMS,
  kpis: [
    { label: "活跃部署", value: "24", delta: "+12%", tone: "success" },
    { label: "平均延迟", value: "16ms", delta: "-4ms", tone: "success" },
    { label: "可用率", value: "99.98%", delta: "SLA", tone: "secondary" },
  ],
  rows: [
    {
      id: "1",
      service: "edge-gateway",
      region: "东京",
      status: "健康",
      statusTone: "success",
      latency: "14ms",
      group: "overview",
    },
    {
      id: "2",
      service: "registry-cdn",
      region: "新加坡",
      status: "健康",
      statusTone: "success",
      latency: "19ms",
      group: "registry",
    },
    {
      id: "3",
      service: "docs-worker",
      region: "法兰克福",
      status: "同步中",
      statusTone: "secondary",
      latency: "28ms",
      group: "clusters",
    },
  ],
};

export const CUSTOM_INSET_KPIS: DashboardKpiItem[] = [
  { label: "边缘函数调用", value: "4.8M", delta: "+18%", tone: "success" },
  { label: "缓存命中率", value: "98.4%", delta: "+0.6%", tone: "success" },
  { label: "当前构建队列", value: "2", delta: "空闲", tone: "secondary" },
];

export interface ClusterApiResponse {
  sections: { slug: string; title: string; total: number; all?: boolean }[];
  summary: { key: string; name: string; value: number; change: string; ok: boolean }[];
  instances: {
    uid: string;
    name: string;
    pop: string;
    state: "healthy" | "syncing";
    p95Ms: number;
    section: string;
  }[];
}

export const CLUSTER_API_RESPONSE: ClusterApiResponse = {
  sections: [
    { slug: "all", title: "All services", total: 18, all: true },
    { slug: "edge", title: "Edge POPs", total: 6 },
  ],
  summary: [
    { key: "req", name: "Requests / min", value: 48200, change: "+9%", ok: true },
    { key: "err", name: "Error count", value: 12, change: "-4", ok: true },
    { key: "pop", name: "Active POPs", value: 6, change: "Nominal", ok: false },
  ],
  instances: [
    {
      uid: "svc-1",
      name: "router-iad",
      pop: "us-east-1",
      state: "healthy",
      p95Ms: 11,
      section: "edge",
    },
    {
      uid: "svc-2",
      name: "cache-fra",
      pop: "eu-central-1",
      state: "syncing",
      p95Ms: 24,
      section: "edge",
    },
  ],
};

export const toDashboardShellData = (res: ClusterApiResponse): DashboardShellData => ({
  navItems: res.sections.map((s) => ({
    id: s.slug,
    label: s.title,
    count: s.total,
    matchAll: s.all,
  })),
  kpis: res.summary.map((item) => ({
    id: item.key,
    label: item.name,
    value: item.value,
    delta: item.change,
    tone: item.ok ? "success" : "secondary",
  })),
  rows: res.instances.map((row) => ({
    id: row.uid,
    service: row.name,
    region: row.pop,
    status: row.state === "healthy" ? "Healthy" : "Syncing",
    statusTone: row.state === "healthy" ? "success" : "secondary",
    latency: row.p95Ms,
    group: row.section,
  })),
});
