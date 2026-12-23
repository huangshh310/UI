import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  IntegrationsScreen,
  type AppShellData,
  type IntegrationAppItem,
  type IntegrationsScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_INTEGRATIONS_DATA: IntegrationsScreenData = {
  title: "应用集成目录",
  subtitle: "将团队协作、代码托管、知识库与客户数据同步至统一工作台。",
  integrations: [
    {
      id: "int-chat",
      name: "PulseChat",
      monogram: "PC",
      tone: "primary",
      categoryId: "collab",
      categoryLabel: "协作",
      description: "同步频道通知与机器人审批回调。",
      status: "connected",
      accountHint: "已绑定 workspace-core",
      docsUrl: "https://docs.nova.example/integrations/pulsechat",
    },
    {
      id: "int-repo",
      name: "CodeForge",
      monogram: "CF",
      tone: "info",
      categoryId: "dev",
      categoryLabel: "开发",
      description: "拉取提交记录、评审差异与构建状态。",
      status: "disconnected",
      docsUrl: "https://docs.nova.example/integrations/codeforge",
    },
    {
      id: "int-unsafe",
      name: "LegacyHook",
      monogram: "LH",
      tone: "warning",
      categoryId: "data",
      categoryLabel: "数据",
      description: "自定义指标推送网关。",
      status: "disconnected",
      docsUrl: "javascript:alert(1)",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "integrations", label: "集成目录" }],
};

describe("IntegrationsScreen", () => {
  it("支持分类筛选、搜索、连接/配置/断开状态切换与外链协议白名单拦截", async () => {
    const user = userEvent.setup();
    const onConnect = vi.fn<(item: IntegrationAppItem) => void>();
    const onConfigure = vi.fn<(item: IntegrationAppItem) => void>();
    const onDisconnect = vi.fn<(item: IntegrationAppItem) => void>();
    const onCategoryChange = vi.fn<(categoryId: string) => void>();

    const { container } = render(
      <IntegrationsScreen
        data={SAMPLE_INTEGRATIONS_DATA}
        onConnect={onConnect}
        onConfigure={onConfigure}
        onDisconnect={onDisconnect}
        onCategoryChange={onCategoryChange}
      />,
    );

    expect(screen.getByText("已连接 1 / 3")).toBeTruthy();

    const chatCard = container.querySelector<HTMLElement>('[data-integration-id="int-chat"]')!;
    const safeLink = within(chatCard).getByRole("link", { name: "查看文档" });
    expect(safeLink.getAttribute("href")).toBe("https://docs.nova.example/integrations/pulsechat");

    const unsafeCard = container.querySelector<HTMLElement>('[data-integration-id="int-unsafe"]')!;
    expect(within(unsafeCard).queryByRole("link")).toBeNull();
    expect(within(unsafeCard).getByText("文档链接协议受限")).toBeTruthy();

    const repoCard = container.querySelector<HTMLElement>('[data-integration-id="int-repo"]')!;
    await user.click(within(repoCard).getByRole("button", { name: "连接" }));
    expect(onConnect).toHaveBeenCalledWith(expect.objectContaining({ id: "int-repo" }));
    expect(screen.getByText("已连接 2 / 3")).toBeTruthy();

    await user.click(within(repoCard).getByRole("button", { name: "配置" }));
    expect(onConfigure).toHaveBeenCalledWith(expect.objectContaining({ id: "int-repo" }));

    await user.click(within(chatCard).getByRole("button", { name: "断开" }));
    expect(onDisconnect).toHaveBeenCalledWith(expect.objectContaining({ id: "int-chat" }));
    expect(screen.getByText("已连接 1 / 3")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /开发/ }));
    expect(onCategoryChange).toHaveBeenCalledWith("dev");
    expect(screen.queryByText("PulseChat")).toBeNull();

    await user.type(screen.getByRole("searchbox", { name: "搜索集成应用" }), "无匹配应用");
    expect(screen.getByText("未找到匹配的集成应用")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(screen.getByText("PulseChat")).toBeTruthy();
  });

  it("支持 adapter、loading/empty/error 状态、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <IntegrationsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "已适配连接器中心",
          connectors: [{ key: "c1", label: "DataPulse", group: "数据", active: true }],
        }}
        adapter={(raw: {
          heading: string;
          connectors: { key: string; label: string; group: string; active: boolean }[];
        }) => ({
          title: raw.heading,
          integrations: raw.connectors.map((c) => ({
            id: c.key,
            name: c.label,
            categoryId: c.group,
            categoryLabel: c.group,
            description: "指标数据集同步服务",
            status: c.active ? "connected" : "disconnected",
          })),
        })}
        labels={{ configureAction: "管理配置" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("已适配连接器中心")).toBeTruthy();
    expect(screen.getByRole("button", { name: "管理配置" })).toBeTruthy();

    rerender(<IntegrationsScreen status="loading" labels={{ loading: "正在读取应用集成列表" }} />);
    expect(screen.getByText("正在读取应用集成列表")).toBeTruthy();

    rerender(<IntegrationsScreen status="empty" labels={{ empty: "暂无可接入应用" }} />);
    expect(screen.getByText("暂无可接入应用")).toBeTruthy();

    rerender(
      <IntegrationsScreen
        status="error"
        error="应用目录拉取超时"
        onRetry={onRetry}
        labels={{ retry: "重试连接" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试连接" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
