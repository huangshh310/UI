import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentOpsSidebar, type AgentOpsActiveMeta, type AgentOpsSidebarData } from "../../index.js";

const SAMPLE_BUCKETS = Array.from({ length: 24 }, (_, hour) => ({
  hour,
  runs: hour === 9 ? 17 : hour === 23 ? 11 : (hour % 7) + 4,
  hasRetry: hour === 9,
  isCurrent: hour === 23,
}));

const SAMPLE_DATA: AgentOpsSidebarData = {
  workspace: { name: "星枢工作台" },
  navItems: [
    { id: "find", label: "查找智能体", icon: "search", shortcut: "/", selectable: false },
    { id: "agents", label: "智能体目录", icon: "agents", count: 8 },
    { id: "runs", label: "运行记录", icon: "runs" },
    { id: "approvals", label: "人工审批", icon: "approvals", count: 2, badge: true },
    { id: "schedules", label: "定时调度", icon: "schedules", count: 5 },
  ],
  pinnedAgents: [
    {
      id: "lead-qualifier",
      name: "线索分级助手",
      enabled: true,
      busy: true,
      runsCount: 221,
      markTone: "blue",
      tools: [
        { id: "mail", label: "邮件网关", tone: "mail" },
        { id: "crm", label: "客户档案", tone: "crm" },
        { id: "chat", label: "协作频道", tone: "chat" },
      ],
    },
    {
      id: "invoice-logger",
      name: "账单归档助手",
      enabled: false,
      runsCount: 41,
      markTone: "teal",
      tools: [
        { id: "billing", label: "支付账单", tone: "billing" },
        { id: "docs", label: "知识文档", tone: "docs" },
      ],
    },
  ],
  activity: {
    healthLabel: "运行正常",
    healthTone: "ok",
    totalRuns: 232,
    retryCount: 1,
    buckets: SAMPLE_BUCKETS,
  },
  user: {
    name: "林澈",
    role: "运维负责人",
    avatar: "https://cdn.example.com/linche.jpg",
  },
};

describe("AgentOpsSidebar", () => {
  afterEach(() => {
    cleanup();
  });

  it("渲染工作区、导航项、置顶智能体、24 小时汇总及头像加载失败回退首字母", () => {
    const { container } = render(<AgentOpsSidebar data={SAMPLE_DATA} label="运维侧栏测试" />);

    expect(screen.getByRole("complementary", { name: "运维侧栏测试" })).toBeTruthy();
    expect(screen.getByText("星枢工作台")).toBeTruthy();
    expect(screen.getByText("人工审批")).toBeTruthy();
    expect(screen.getByText("221 次运行")).toBeTruthy();
    expect(screen.getByText("已暂停")).toBeTruthy();
    expect(screen.getByText("232 次运行")).toBeTruthy();
    expect(screen.getByText("1 次重试")).toBeTruthy();

    const img = container.querySelector('img[src="https://cdn.example.com/linche.jpg"]');
    if (!img) throw new Error("missing avatar image");
    fireEvent.error(img);
    expect(container.querySelector('img[src="https://cdn.example.com/linche.jpg"]')).toBeNull();
    expect(screen.getAllByText("林澈").length).toBe(2);
  });

  it("支持导航与智能体选中联动，快捷查找不篡改当前激活页", () => {
    const onActiveChange = vi.fn<(id: string, meta: AgentOpsActiveMeta) => void>();
    const onQuickFind = vi.fn<() => void>();
    render(
      <AgentOpsSidebar
        data={SAMPLE_DATA}
        defaultActiveId="lead-qualifier"
        onActiveChange={onActiveChange}
        onQuickFind={onQuickFind}
      />,
    );

    const leadBtn = screen.getByRole("button", { name: "线索分级助手" });
    expect(leadBtn.getAttribute("aria-current")).toBe("page");

    fireEvent.click(screen.getByRole("button", { name: /查找智能体/ }));
    expect(onQuickFind).toHaveBeenCalledTimes(1);
    expect(leadBtn.getAttribute("aria-current")).toBe("page");

    const approvalsBtn = screen.getByRole("button", { name: /人工审批/ });
    fireEvent.click(approvalsBtn);
    expect(approvalsBtn.getAttribute("aria-current")).toBe("page");
    expect(onActiveChange).toHaveBeenCalledWith("approvals", { kind: "nav", label: "人工审批" });
  });

  it("支持置顶智能体独立启停开关切换以及侧栏折叠窄轨模式", () => {
    const onToggleAgent = vi.fn<(id: string, enabled: boolean) => void>();
    const onActiveChange = vi.fn<(id: string, meta: AgentOpsActiveMeta) => void>();
    const { container } = render(
      <AgentOpsSidebar
        data={SAMPLE_DATA}
        defaultActiveId="lead-qualifier"
        onToggleAgent={onToggleAgent}
        onActiveChange={onActiveChange}
      />,
    );

    const invoiceSwitch = screen.getByRole("switch", { name: "启用账单归档助手" });
    fireEvent.click(invoiceSwitch);
    expect(onToggleAgent).toHaveBeenCalledWith("invoice-logger", true);
    expect(onActiveChange).not.toHaveBeenCalled();
    expect(screen.getByText("41 次运行")).toBeTruthy();

    const collapseBtn = screen.getByRole("button", { name: "收起侧边栏" });
    fireEvent.click(collapseBtn);
    const aside = container.querySelector("aside");
    if (!aside) throw new Error("missing aside root");
    expect(aside.getAttribute("data-collapsed")).toBe("true");
    expect(screen.getByRole("button", { name: "展开侧边栏" })).toBeTruthy();
  });

  it("支持 24 小时直方图键盘方向键漫游提示与 adapter 空态及错误重试", () => {
    const { container } = render(<AgentOpsSidebar data={SAMPLE_DATA} />);
    const retryBar = container.querySelector('button[data-bar-index="9"]');
    if (!retryBar) throw new Error("missing retry bar");
    fireEvent.focus(retryBar);
    expect(screen.getByText("09:00–10:00")).toBeTruthy();
    expect(screen.getByText("含自动重试")).toBeTruthy();

    fireEvent.keyDown(retryBar, { key: "ArrowRight" });
    expect(screen.getByText("10:00–11:00")).toBeTruthy();
    fireEvent.keyDown(retryBar, { key: "Escape" });
    expect(container.querySelector("[data-aos-tooltip]")).toBeNull();

    const onRetry = vi.fn<() => void>();
    render(
      <AgentOpsSidebar
        data={{ org: "外部运维中心" }}
        adapter={(src) => ({
          workspace: { name: src.org },
          navItems: [],
          pinnedAgents: [],
        })}
        status="error"
        error="运维接口连接超时"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("运维接口连接超时")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
