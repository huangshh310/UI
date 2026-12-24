import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PlatformSidebar, type PlatformSidebarData } from "../../index.js";

afterEach(cleanup);

const PLATFORM_DATA: PlatformSidebarData = {
  workspace: { name: "智算云平台" },
  modes: [
    { id: "home", label: "主页" },
    { id: "ask", label: "智能问答", agent: true },
  ],
  notifications: { unread: 3 },
  nav: [
    { id: "models", label: "模型仓库", icon: "models", meta: 12 },
    { id: "knowledge", label: "知识库", icon: "knowledge", meta: 6 },
    { id: "deployments", label: "服务部署", icon: "deployments", badge: 1 },
    { id: "agents", label: "智能体", agent: true, meta: 4 },
  ],
  spaces: {
    label: "运行环境",
    items: [
      {
        id: "env-prod",
        label: "生产环境",
        gradient: "ember",
        icon: "rocket",
        status: "live",
        meta: "v2.4",
      },
      {
        id: "env-stage",
        label: "预发环境",
        gradient: "apricot",
        icon: "flask",
        status: "deploying",
        meta: "部署中",
      },
      { id: "env-cloud", label: "专有云集群", gradient: "ocean", icon: "cloud" },
      { id: "env-sandbox", label: "沙箱测试", gradient: "iris", icon: "cube" },
    ],
  },
  usage: { label: "GPU 算力时", value: 0.62, detail: "12 月" },
  links: [
    { id: "docs", label: "开发文档", icon: "docs" },
    { id: "support", label: "技术支持", icon: "support" },
  ],
  user: { name: "陈牧野", detail: "平台管理员" },
};

describe("PlatformSidebar", () => {
  it("渲染工作区、未读通知红点、双视图切换器、环境部署状态与 GPU 算力环", () => {
    const { container } = render(
      <PlatformSidebar data={PLATFORM_DATA} defaultCurrent="env-prod" defaultMode="home" />,
    );

    expect(screen.getByText("智算云平台")).toBeTruthy();
    expect(screen.getByRole("button", { name: "消息通知，3 条未读" })).toBeTruthy();
    expect(container.querySelector("[data-unread-dot]")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "主页" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("62%")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "生产环境，运行正常，v2.4" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("支持双视图 tablist 点击与左右方向键切换，且导航/环境/底部链接共享单一选中态", () => {
    const modes: string[] = [];
    const picked: string[] = [];
    render(
      <PlatformSidebar
        data={PLATFORM_DATA}
        defaultCurrent="env-prod"
        defaultMode="home"
        onModeChange={(id) => modes.push(id)}
        onSelect={(id, meta) => picked.push(`${meta.kind}:${id}`)}
      />,
    );

    const homeTab = screen.getByRole("tab", { name: "主页" });
    fireEvent.keyDown(homeTab, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "智能问答" }).getAttribute("aria-selected")).toBe(
      "true",
    );

    const modelsBtn = screen.getByRole("button", { name: /模型仓库/ });
    fireEvent.click(modelsBtn);
    expect(modelsBtn.getAttribute("aria-current")).toBe("page");

    const docsBtn = screen.getByRole("button", { name: "开发文档" });
    fireEvent.click(docsBtn);
    expect(docsBtn.getAttribute("aria-current")).toBe("page");
    expect(modelsBtn.getAttribute("aria-current")).toBeNull();

    expect(modes).toEqual(["ask"]);
    expect(picked).toEqual(["nav:models", "link:docs"]);
  });

  it("折叠为 56px 窄轨时隐藏双视图切换器并展示环境角标与迷你 GPU 环", () => {
    const { container } = render(
      <PlatformSidebar data={PLATFORM_DATA} defaultCurrent="env-prod" />,
    );

    fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" }));
    expect(container.querySelector("aside")?.getAttribute("data-collapsed")).toBe("true");
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(container.querySelector('[data-space-pip="live"]')).toBeTruthy();
    expect(container.querySelector('[data-space-pip="deploying"]')).toBeTruthy();
    expect(container.querySelector("[data-gpu-card]")).toBeTruthy();
  });

  it("GPU 算力达到 90% 触发粉色高负载标记，并支持 adapter 与错误重试", () => {
    let retries = 0;
    const { container, rerender } = render(
      <PlatformSidebar
        data={{ cluster: "高负载集群", ratio: 0.94 }}
        adapter={(src) => ({
          workspace: { name: src.cluster },
          nav: [{ id: "models", label: "模型仓库", icon: "models" }],
          usage: { label: "GPU 算力时", value: src.ratio },
        })}
      />,
    );

    expect(screen.getByText("高负载集群")).toBeTruthy();
    expect(container.querySelector("[data-gpu-card]")?.getAttribute("data-high")).toBe("true");

    rerender(
      <PlatformSidebar
        data={{ cluster: "高负载集群", ratio: 0.94 }}
        adapter={() => ({ workspace: { name: "高负载集群" }, nav: [] })}
        status="error"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
