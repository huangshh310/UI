import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AutomationSidebar, type AutomationSidebarData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: AutomationSidebarData = {
  workspace: { name: "星流自动化", plan: "专业版" },
  create: { label: "新建工作流" },
  nav: [
    { id: "home", label: "首页", icon: "home" },
    { id: "workflows", label: "工作流", icon: "workflows", meta: 12 },
    { id: "runs", label: "运行记录", icon: "runs", badge: 2, live: true },
    { id: "runs", label: "重复条目应忽略", icon: "runs" },
  ],
  flows: {
    label: "置顶工作流",
    items: [
      {
        id: "flow-lead",
        label: "线索同步至客户库",
        apps: [
          { id: "mail", label: "邮件", tone: "mail" },
          { id: "crm", label: "客户库", tone: "crm" },
        ],
        runs: ["ok", "unknown-state", "ok", "failed", "ok", "running"],
      },
      {
        id: "flow-agent",
        label: "工单邮件智能分拣",
        agent: true,
        runs: ["ok", "ok", "running"],
      },
      {
        id: "flow-paused",
        label: "账单发票定时对账",
        apps: [{ id: "billing", label: "账单", tone: "billing" }],
        paused: true,
      },
    ],
  },
  usage: {
    label: "任务运行额度",
    used: 8420,
    limit: 10000,
    detail: "1 月 1 日重置",
    action: { label: "升级方案" },
  },
  user: { name: "周明远", detail: "自动化负责人" },
};

describe("AutomationSidebar", () => {
  it("渲染工作区、导航计数、运行条无障碍摘要并过滤非法状态与重复条目", () => {
    render(<AutomationSidebar data={SAMPLE_DATA} defaultCurrent="flow-lead" />);

    expect(screen.getByText("星流自动化")).toBeTruthy();
    expect(screen.getByText("专业版")).toBeTruthy();
    expect(screen.queryByText("重复条目应忽略")).toBeNull();

    const runsBtn = screen.getByRole("button", { name: "运行记录，运行中，2" });
    expect(runsBtn).toBeTruthy();

    const leadBtn = screen.getByRole("button", {
      name: "线索同步至客户库，最近运行：3 次成功，1 次失败，1 次运行中",
    });
    expect(leadBtn.getAttribute("aria-current")).toBe("page");
    expect(leadBtn.querySelectorAll("[data-run-status]").length).toBe(5);

    expect(screen.getByRole("button", { name: "账单发票定时对账，已暂停" })).toBeTruthy();
  });

  it("点击导航与工作流切换当前激活项并触发 onSelect 回调", () => {
    const picked: string[] = [];
    render(
      <AutomationSidebar
        data={SAMPLE_DATA}
        defaultCurrent="flow-lead"
        onSelect={(id, meta) => picked.push(`${meta.kind}:${id}:${meta.label}`)}
      />,
    );

    const navBtn = screen.getByRole("button", { name: "工作流，12" });
    fireEvent.click(navBtn);
    expect(navBtn.getAttribute("aria-current")).toBe("page");

    const agentBtn = screen.getByRole("button", {
      name: "工单邮件智能分拣，最近运行：2 次成功，1 次运行中",
    });
    fireEvent.click(agentBtn);
    expect(agentBtn.getAttribute("aria-current")).toBe("page");
    expect(picked).toEqual(["nav:workflows:工作流", "flow:flow-agent:工单邮件智能分拣"]);
  });

  it("支持 272px 与 56px 窄轨折叠展开并隐藏额度卡片", () => {
    const states: boolean[] = [];
    const { container } = render(
      <AutomationSidebar data={SAMPLE_DATA} onCollapsedChange={(next) => states.push(next)} />,
    );

    const aside = container.querySelector("aside");
    expect(aside?.getAttribute("data-collapsed")).toBeNull();
    expect(screen.getByText("任务运行额度")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" }));
    expect(aside?.getAttribute("data-collapsed")).toBe("true");
    expect(screen.queryByText("任务运行额度")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "展开侧边栏" }));
    expect(aside?.getAttribute("data-collapsed")).toBeNull();
    expect(screen.getByText("任务运行额度")).toBeTruthy();
    expect(states).toEqual([true, false]);
  });

  it("高额度达到 90% 触发高水位标记，并支持 adapter 与错误重试", () => {
    interface RawPayload {
      org: string;
      usedRuns: number;
      maxRuns: number;
    }
    const raw: RawPayload = { org: "外接工作区", usedRuns: 9500, maxRuns: 10000 };
    const { container, rerender } = render(
      <AutomationSidebar
        data={raw}
        adapter={(src) => ({
          workspace: { name: src.org },
          nav: [{ id: "home", label: "首页", icon: "home" }],
          usage: { label: "月度额度", used: src.usedRuns, limit: src.maxRuns },
        })}
      />,
    );

    expect(screen.getByText("外接工作区")).toBeTruthy();
    expect(container.querySelector("[data-usage-bar]")?.getAttribute("data-high")).toBe("true");

    let retries = 0;
    rerender(
      <AutomationSidebar
        data={raw}
        adapter={(src) => ({
          workspace: { name: src.org },
          nav: [],
        })}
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
