import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppShell, AppShellInset, type AppShellData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  user: { name: "林澈", email: "lin@nova.example", initials: "LC" },
  navItems: [
    { id: "chat", label: "新建对话" },
    { id: "folders", label: "文件夹", count: 12 },
    { id: "integrations", label: "集成目录" },
  ],
  projects: [
    { id: "p-q3", label: "Q3 推广计划" },
    { id: "p-brand", label: "品牌资产" },
  ],
  chats: [{ id: "c-1", title: "渠道复盘草稿", projectId: "p-q3", pinned: false }],
  announcements: [
    { id: "a-1", eyebrow: "版本更新", title: "共享文件夹上线", actionLabel: "查看更新日志" },
    { id: "a-2", eyebrow: "版本更新", title: "多标签工作区支持" },
  ],
  gettingStarted: { title: "快速上手", percent: 25, statusText: "继续探索" },
  workspaceMenuItems: [
    { id: "invite", label: "邀请成员", group: "main" },
    { id: "switch", label: "切换工作区", group: "other", hasSubmenu: true },
  ],
  userMenuItems: [
    { id: "settings", label: "偏好设置", group: "main" },
    { id: "logout", label: "退出登录", group: "danger", danger: true },
  ],
  commands: [
    { id: "cmd-new", label: "新建文档", group: "常用", shortcut: "N" },
    { id: "cmd-folders", label: "前往文件夹", group: "导航" },
  ],
  workspaceTabs: [{ id: "t-1", title: "研究标签" }],
  workspaceTools: [
    { id: "terminal", label: "终端", shortcut: "⌃`" },
    { id: "browser", label: "浏览器", shortcut: "⌘⇧B" },
  ],
  suggestedSources: [
    {
      id: "s-1",
      title: "设计变量命名指南",
      domain: "docs.example",
      href: "https://docs.example/tokens",
    },
    { id: "s-bad", title: "非法脚本链接", domain: "unsafe", href: "javascript:alert(1)" },
  ],
};

describe("AppShellInset", () => {
  it("渲染完整三栏数据，支持导航切换、折叠侧栏与项目会话操作", async () => {
    const user = userEvent.setup();
    const onNavChange = vi.fn<(id: string) => void>();
    const onSelectChat = vi.fn<(id: string) => void>();
    const onPinChat = vi.fn<(id: string, pinned: boolean) => void>();

    render(
      <AppShellInset
        data={SAMPLE_DATA}
        onNavChange={onNavChange}
        onSelectChat={onSelectChat}
        onPinChat={onPinChat}
      >
        <div>自定义业务画布</div>
      </AppShellInset>,
    );

    expect(screen.getByText("自定义业务画布")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /文件夹/ }));
    expect(onNavChange).toHaveBeenCalledWith("folders");

    await user.click(screen.getByRole("button", { name: "渠道复盘草稿" }));
    expect(onSelectChat).toHaveBeenCalledWith("c-1");

    await user.click(screen.getByRole("button", { name: "置顶会话" }));
    expect(onPinChat).toHaveBeenCalledWith("c-1", true);

    await user.click(screen.getByRole("button", { name: "折叠侧边栏" }));
    expect(screen.getByRole("button", { name: "展开侧边栏" })).toBeTruthy();
  });

  it("支持命令面板搜索过滤、工作区标签增删、关闭面板与公告逐条关闭", async () => {
    const user = userEvent.setup();
    const onCommandSelect = vi.fn<(id: string, query?: string) => void>();
    const onDismissAnnouncement = vi.fn<(id: string) => void>();

    render(
      <AppShellInset
        data={SAMPLE_DATA}
        onCommandSelect={onCommandSelect}
        onDismissAnnouncement={onDismissAnnouncement}
      />,
    );

    await user.click(screen.getByRole("button", { name: /搜索/ }));
    const searchInput = screen.getByRole("searchbox", { name: "输入命令或搜索…" });
    await user.type(searchInput, "文件夹");
    await user.click(screen.getByRole("button", { name: /前往文件夹/ }));
    expect(onCommandSelect).toHaveBeenCalledWith("cmd-folders", undefined);

    await user.click(screen.getByRole("button", { name: "新标签页" }));
    expect(screen.getAllByRole("tab").length).toBe(2);

    await user.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(onDismissAnnouncement).toHaveBeenCalledWith("a-1");
    expect(screen.getByText("多标签工作区支持")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "关闭工作区面板" }));
    expect(screen.getAllByRole("button", { name: "打开工作区面板" }).length).toBeGreaterThan(0);
  });

  it("拦截非白名单链接协议并支持 adapter、数据状态与自定义文案", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<AppShellInset data={SAMPLE_DATA} />);
    const safeLink = screen.getByRole("link", { name: /设计变量命名指南/ });
    expect(safeLink.getAttribute("href")).toBe("https://docs.example/tokens");
    expect(screen.queryByRole("link", { name: /非法脚本链接/ })).toBeNull();

    rerender(
      <AppShell
        frame="inset"
        data={{ title: "外部接口空间" }}
        adapter={(raw: { title: string }) => ({ workspace: { name: raw.title } })}
        status="error"
        error="加载失败"
        onRetry={onRetry}
        labels={{ retry: "重新拉取" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新拉取" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
