import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_INTEGRATIONS,
  IntegrationPicker,
  type IntegrationPickerData,
} from "../../index.js";

afterEach(cleanup);

interface HubCatalogResponse {
  workspaceName: string;
  services: {
    key: string;
    label: string;
    host: string;
    group: string;
    summary: string;
    highlights: string[];
    enabled: boolean;
  }[];
}

describe("IntegrationPicker", () => {
  it("支持按名称、分类、域名检索且不匹配描述，并支持 Escape 清空与关闭、ArrowLeft 返回", async () => {
    const user = userEvent.setup();
    let backCalls = 0;
    let closeCalls = 0;

    render(
      <IntegrationPicker
        data={{ appName: "Nova Studio", integrations: DEFAULT_INTEGRATIONS }}
        onBack={() => {
          backCalls += 1;
        }}
        onClose={() => {
          closeCalls += 1;
        }}
      />,
    );

    const search = screen.getByLabelText("搜索集成服务");

    await user.type(search, "边缘部署");
    expect(screen.getByRole("button", { name: /边缘部署平台/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /任务看板/ })).toBeNull();

    await user.keyboard("{Escape}");
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: /任务看板/ })).toBeTruthy();

    await user.type(search, "支付与订阅");
    expect(screen.getByRole("button", { name: /账单结算网关/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /团队知识库/ })).toBeNull();

    await user.keyboard("{Escape}");
    await user.type(search, "crm.nova.example");
    expect(screen.getByRole("button", { name: /客户关系中心/ })).toBeTruthy();

    await user.keyboard("{Escape}");
    await user.type(search, "增量构建");
    expect(screen.getByText("未找到匹配“增量构建”的集成")).toBeTruthy();
    expect(screen.getByText("选择一项集成以查看连接能力")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect((search as HTMLInputElement).value).toBe("");

    await user.keyboard("{ArrowLeft}");
    expect(backCalls).toBe(1);

    await user.keyboard("{Escape}");
    expect(closeCalls).toBe(1);
  });

  it("支持 ArrowDown/ArrowUp 循环移动与 Enter 切换连接态，同步底栏计数且不重排分组", async () => {
    const user = userEvent.setup();
    const toggleEvents: Array<{ id: string; connected: boolean }> = [];
    const exploreIds: string[] = [];

    render(
      <IntegrationPicker
        data={{ appName: "Nova Studio", integrations: DEFAULT_INTEGRATIONS }}
        onToggle={(id, connected) => {
          toggleEvents.push({ id, connected });
        }}
        onExplore={(id) => {
          exploreIds.push(id);
        }}
      />,
    );

    expect(screen.getByText("已连接 3 / 10 项")).toBeTruthy();

    const search = screen.getByLabelText("搜索集成服务");
    await user.click(search);

    await user.keyboard("{ArrowUp}");
    expect(
      screen.getByRole("heading", { level: 3, name: "Nova Studio + 敏捷冲刺协作" }),
    ).toBeTruthy();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("heading", { level: 3, name: "Nova Studio + 任务看板" })).toBeTruthy();

    await user.keyboard("{Enter}");
    expect(toggleEvents).toEqual([{ id: "tasks", connected: false }]);
    expect(screen.getByText("已连接 2 / 10 项")).toBeTruthy();

    const connectedSection = screen.getByRole("region", { name: "已连接" });
    expect(within(connectedSection).getByRole("button", { name: /任务看板/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "查看集成详情" }));
    expect(exploreIds).toEqual(["tasks"]);
  });

  it("action=connect 模式隐藏开关并通过底部主按钮切换连接状态", async () => {
    const user = userEvent.setup();
    const toggleEvents: Array<{ id: string; connected: boolean }> = [];

    render(
      <IntegrationPicker
        data={{ appName: "Nova Studio", integrations: DEFAULT_INTEGRATIONS }}
        defaultSelected="crm"
        action="connect"
        surface="classic"
        onToggle={(id, connected) => {
          toggleEvents.push({ id, connected });
        }}
      />,
    );

    expect(screen.queryByRole("switch")).toBeNull();
    expect(
      screen.getByRole("heading", { level: 3, name: "Nova Studio + 客户关系中心" }),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "连接集成" }));
    expect(toggleEvents).toEqual([{ id: "crm", connected: true }]);
    expect(screen.getByText("已连接 4 / 10 项")).toBeTruthy();
    expect(screen.getByRole("button", { name: "断开连接" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "断开连接" }));
    expect(toggleEvents[1]).toEqual({ id: "crm", connected: false });
    expect(screen.getByText("已连接 3 / 10 项")).toBeTruthy();
  });

  it("支持 adapter 转换及 loading、empty、error 状态与快捷键聚焦", async () => {
    const user = userEvent.setup();
    let retryCount = 0;

    const payload: HubCatalogResponse = {
      workspaceName: "Nova Cloud",
      services: [
        {
          key: "metrics",
          label: "指标监控台",
          host: "metrics.nova.example",
          group: "可观测性",
          summary: "汇总延迟分位数与告警事件。",
          highlights: ["实时聚合错误率", "按服务下钻慢查询", "告警状态同步回传"],
          enabled: true,
        },
      ],
    };

    const adapter = (src: HubCatalogResponse): IntegrationPickerData => ({
      appName: src.workspaceName,
      integrations: src.services.map((svc) => ({
        id: svc.key,
        name: svc.label,
        domain: svc.host,
        category: svc.group,
        description: svc.summary,
        features: svc.highlights,
        connected: svc.enabled,
      })),
    });

    const { rerender } = render(<IntegrationPicker data={payload} adapter={adapter} />);

    expect(screen.getByRole("heading", { level: 3, name: "Nova Cloud + 指标监控台" })).toBeTruthy();
    expect(screen.getByText("已连接 1 / 1 项")).toBeTruthy();

    fireEvent.keyDown(window, { key: "/", metaKey: true });
    expect(document.activeElement).toBe(screen.getByLabelText("搜索集成服务"));

    rerender(<IntegrationPicker title="集成中心" status="loading" />);
    const region = screen.getByRole("region", { name: "集成中心" });
    expect(region.getAttribute("aria-busy")).toBe("true");

    rerender(
      <IntegrationPicker
        title="集成中心"
        data={{ integrations: [] }}
        labels={{ empty: "当前空间未配置任何集成" }}
      />,
    );
    expect(screen.getByText("当前空间未配置任何集成")).toBeTruthy();

    rerender(
      <IntegrationPicker
        title="集成中心"
        status="error"
        error="集成目录拉取超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("集成目录拉取超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
