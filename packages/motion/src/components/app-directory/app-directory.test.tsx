import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppDirectory, type AppDirectoryData, type AppDirectoryItem } from "../../index.js";

const SAMPLE_DATA: AppDirectoryData = {
  title: "应用集成",
  subtitle: "连接团队日常协作工具。",
  learnMoreLabel: "了解更多",
  learnMoreHref: "https://docs.example.com/integrations",
  categories: [
    { id: "essentials", label: "精选推荐", icon: "star" },
    { id: "all", label: "全部应用", icon: "grid" },
    { id: "communication", label: "沟通协作", icon: "communication" },
    { id: "docs", label: "知识文档", icon: "docs" },
  ],
  apps: [
    {
      id: "pulse-chat",
      name: "脉冲频道",
      vendor: "脉冲协作",
      description: "在团队频道内实时接收告警通知。",
      categories: ["communication"],
      essential: true,
      verified: true,
      connected: true,
      glyph: "chat-grid",
    },
    {
      id: "ink-docs",
      name: "墨序文档",
      vendor: "墨序实验室",
      description: "将业务记录双向同步为结构化文档。",
      categories: ["docs"],
      essential: true,
      verified: true,
      glyph: "doc-block",
    },
    {
      id: "cloud-meet",
      name: "云晤会议",
      vendor: "云晤科技",
      description: "从任务记录发起会议并自动归档纪要。",
      categories: ["communication"],
      essential: false,
      verified: true,
      tileTone: "blue",
      glyph: "video-cam",
    },
  ],
};

describe("AppDirectory", () => {
  afterEach(() => {
    cleanup();
  });

  it("渲染导语、已连接计数、分类计数、认证徽章与发现更多卡片，点击查看全部展开全部分类", () => {
    render(<AppDirectory data={SAMPLE_DATA} label="集成目录测试" />);

    expect(screen.getByRole("region", { name: "集成目录测试" })).toBeTruthy();
    expect(screen.getByText("已连接 1 项")).toBeTruthy();
    expect(screen.getByText("脉冲频道")).toBeTruthy();
    expect(screen.getByText("墨序文档")).toBeTruthy();
    expect(screen.queryByText("云晤会议")).toBeNull();
    expect(screen.getByText("+1 款应用")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "查看全部" }));
    expect(screen.getByText("云晤会议")).toBeTruthy();
  });

  it("支持搜索跨分类过滤、无匹配空态清除以及状态筛选菜单", () => {
    render(<AppDirectory data={SAMPLE_DATA} />);

    const search = screen.getByRole("searchbox", { name: "搜索集成应用" });
    fireEvent.change(search, { target: { value: "云晤" } });
    expect(screen.getByText("云晤会议")).toBeTruthy();

    fireEvent.change(search, { target: { value: "不存在的应用名" } });
    expect(screen.getByText("未找到匹配的应用。")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(screen.getByText("脉冲频道")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "筛选" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "已连接" }));
    expect(screen.getByText("脉冲频道")).toBeTruthy();
    expect(screen.queryByText("墨序文档")).toBeNull();
  });

  it("支持连接中异步过渡、已连接计数递增与再次点击立即断开", async () => {
    const onConnectChange = vi.fn<(id: string, next: boolean, app: AppDirectoryItem) => void>();
    render(
      <AppDirectory data={SAMPLE_DATA} connectDelayMs={25} onConnectChange={onConnectChange} />,
    );

    const connectBtn = screen.getByRole("button", { name: "连接 墨序文档" });
    fireEvent.click(connectBtn);
    expect(screen.getByText("连接中…")).toBeTruthy();

    const disconnectBtn = await screen.findByRole("button", { name: "断开 墨序文档 连接" });
    expect(screen.getByText("已连接 2 项")).toBeTruthy();
    expect(onConnectChange).toHaveBeenCalledWith(
      "ink-docs",
      true,
      expect.objectContaining({ id: "ink-docs" }),
    );

    fireEvent.click(disconnectBtn);
    expect(screen.getByText("已连接 1 项")).toBeTruthy();
    expect(onConnectChange).toHaveBeenLastCalledWith(
      "ink-docs",
      false,
      expect.objectContaining({ id: "ink-docs" }),
    );
  });

  it("支持 adapter 数据映射、拦截非法外链协议以及错误重试视图", () => {
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(
      <AppDirectory
        data={{ title: "外部插件中心", unsafeHref: "javascript:alert(1)" }}
        adapter={(src) => ({
          ...SAMPLE_DATA,
          title: src.title,
          learnMoreHref: src.unsafeHref,
        })}
      />,
    );

    expect(screen.getByText("外部插件中心")).toBeTruthy();
    expect(container.querySelector("a")).toBeNull();

    rerender(
      <AppDirectory data={undefined} status="error" error="集成服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByText("集成服务不可用")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
