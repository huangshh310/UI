import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { DashboardShellBlock, type DashboardShellData } from "../../index.js";

beforeAll(() => {
  if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
    Element.prototype.getAnimations = () => [];
  }
});

afterEach(cleanup);

const SAMPLE_DATA: DashboardShellData = {
  navItems: [
    { id: "overview", label: "运行概览", count: 24, matchAll: true },
    { id: "clusters", label: "边缘节点", count: 3 },
    { id: "registry", label: "组件清单", count: 89 },
  ],
  kpis: [
    { label: "活跃部署", value: 24, delta: "+12%", tone: "success" },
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

describe("DashboardShellBlock", () => {
  it("无数据时进入空态，且不渲染默认业务数据与未提供回调的动作按钮", () => {
    render(<DashboardShellBlock workspaceName="Test Console" />);

    expect(screen.getByText("暂无数据")).toBeTruthy();
    expect(screen.getAllByText("Test Console").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "新建" })).toBeNull();
    expect(screen.queryByRole("button", { name: "刷新" })).toBeNull();
  });

  it("渲染用户数据并支持侧边栏折叠、导航切换、状态筛选与动作回调", async () => {
    const user = userEvent.setup();
    const onNavChange = vi.fn<(id: string) => void>();
    const onCollapsedChange = vi.fn<(collapsed: boolean) => void>();
    const onStatusFilterChange = vi.fn<(status: string) => void>();
    const onPrimaryAction = vi.fn<() => void>();
    const onRefresh = vi.fn<() => void>();

    const { container } = render(
      <DashboardShellBlock
        workspaceName="Ops Cloud"
        workspaceTier="Production"
        variant="inset"
        data={SAMPLE_DATA}
        primaryActionLabel="发布新版本"
        onNavChange={onNavChange}
        onCollapsedChange={onCollapsedChange}
        onStatusFilterChange={onStatusFilterChange}
        onPrimaryAction={onPrimaryAction}
        onRefresh={onRefresh}
      />,
    );

    expect(
      container.querySelector('[data-slot="dashboard-shell-block"]')?.getAttribute("data-variant"),
    ).toBe("inset");
    expect(screen.getByText("活跃部署")).toBeTruthy();
    expect(screen.getByText("edge-gateway")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "折叠侧边栏" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "展开侧边栏" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "展开侧边栏" }));
    await user.click(screen.getByRole("button", { name: /边缘节点/ }));
    expect(onNavChange).toHaveBeenCalledWith("clusters");

    await user.click(screen.getByRole("button", { name: "同步中" }));
    expect(onStatusFilterChange).toHaveBeenCalledWith("同步中");
    expect(screen.getByText("docs-worker")).toBeTruthy();
    expect(screen.queryByText("edge-gateway")).toBeNull();

    await user.click(screen.getByRole("button", { name: "发布新版本" }));
    expect(onPrimaryAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "刷新" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter 转换源数据、formatValue 与 labels 覆盖", () => {
    interface RawTelemetry {
      metrics: { title: string; count: number }[];
      nodes: { key: string; name: string; zone: string; ok: boolean; p95: number }[];
    }
    const raw: RawTelemetry = {
      metrics: [{ title: "Requests", count: 1200 }],
      nodes: [{ key: "n1", name: "api-edge", zone: "us-east", ok: true, p95: 18 }],
    };

    render(
      <DashboardShellBlock
        workspaceName="Edge"
        data={raw}
        adapter={(src): DashboardShellData => ({
          kpis: src.metrics.map((m) => ({ label: m.title, value: m.count })),
          rows: src.nodes.map((n) => ({
            id: n.key,
            service: n.name,
            region: n.zone,
            status: n.ok ? "Healthy" : "Down",
            statusTone: n.ok ? "success" : "destructive",
            latency: n.p95,
          })),
        })}
        formatValue={(n) => `${n}u`}
        labels={{
          columnService: "Service",
          columnLatency: "Latency",
          itemCount: (c) => `${c} items`,
          sectionTitle: (nav) => `${nav} instances`,
        }}
      />,
    );

    expect(screen.getByText("1200u")).toBeTruthy();
    expect(screen.getByText("18u")).toBeTruthy();
    expect(screen.getByText("1 items")).toBeTruthy();
    expect(screen.getByText("Service")).toBeTruthy();
  });

  it("支持加载态、错误态、重试回调与受控模式", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onCollapsedChange = vi.fn<(collapsed: boolean) => void>();

    const { rerender } = render(
      <DashboardShellBlock
        workspaceName="Console"
        navItems={SAMPLE_DATA.navItems}
        status="loading"
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />,
    );

    expect(screen.getByText("加载中")).toBeTruthy();
    expect(screen.getByRole("button", { name: /运行概览/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "折叠侧边栏" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "折叠侧边栏" })).toBeTruthy();

    rerender(
      <DashboardShellBlock
        workspaceName="Console"
        navItems={SAMPLE_DATA.navItems}
        status="error"
        error="节点服务超时"
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("节点服务超时")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
