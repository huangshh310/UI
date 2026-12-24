import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SupportSidebar, type SupportSidebarData } from "../../index.js";

afterEach(cleanup);

const SUPPORT_DATA: SupportSidebarData = {
  workspace: { name: "星客服工作台" },
  nav: [
    { id: "inbox", label: "收件箱", icon: "inbox", badge: 12 },
    { id: "inbox", label: "重复队列应忽略", icon: "inbox" },
    { id: "mentions", label: "提及我的", icon: "mentions", dot: true },
    { id: "drafts", label: "智能体草稿", agent: true, busy: true, meta: 6 },
  ],
  groups: [
    {
      id: "views",
      label: "会话视图",
      items: [
        {
          id: "all-conv",
          label: "全部会话",
          icon: "chat",
          children: [
            { id: "open", label: "待处理", icon: "open", meta: 24 },
            { id: "snoozed", label: "已延后", icon: "snoozed", meta: 8 },
          ],
        },
      ],
    },
    {
      id: "team",
      label: "在线团队",
      items: [
        { id: "m1", label: "林知夏", person: { presence: "online" }, meta: 4 },
        { id: "m2", label: "异常状态人", person: { presence: "invalid-status" } },
      ],
    },
  ],
  sla: { label: "首次响应", value: "中位 4 分钟", onTime: 41, atRisk: 3, breached: -5 },
  user: { name: "宋清禾", detail: "客服主管" },
};

describe("SupportSidebar", () => {
  it("渲染去重队列、过滤非法在线态、保护负数 SLA 并激活默认收件箱", () => {
    const { container } = render(<SupportSidebar data={SUPPORT_DATA} defaultCurrent="inbox" />);

    expect(screen.getByText("星客服工作台")).toBeTruthy();
    expect(screen.queryByText("重复队列应忽略")).toBeNull();
    expect(screen.getByRole("button", { name: "收件箱，12" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(container.querySelectorAll("[data-presence]").length).toBe(1);
    expect(screen.getByText("0 已超时")).toBeTruthy();
  });

  it("支持子树独立折叠、分组折叠与跨区单选激活", () => {
    const picked: string[] = [];
    render(
      <SupportSidebar
        data={SUPPORT_DATA}
        defaultCurrent="inbox"
        onSelect={(id, meta) => picked.push(`${meta.kind}:${id}`)}
      />,
    );

    const twistBtn = screen.getByRole("button", { name: "收起全部会话" });
    fireEvent.click(twistBtn);
    expect(screen.queryByText("待处理")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "展开全部会话" }));
    const openBtn = screen.getByRole("button", { name: "待处理，24" });
    fireEvent.click(openBtn);
    expect(openBtn.getAttribute("aria-current")).toBe("page");

    fireEvent.click(screen.getByRole("button", { name: "在线团队" }));
    expect(screen.queryByText("林知夏")).toBeNull();
    expect(picked).toEqual(["child:open"]);
  });

  it("支持 56px 窄轨折叠并隐藏 SLA 卡片与子树", () => {
    const { container } = render(<SupportSidebar data={SUPPORT_DATA} defaultCurrent="inbox" />);

    fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" }));
    expect(container.querySelector("aside")?.getAttribute("data-collapsed")).toBe("true");
    expect(container.querySelector("[data-sla-card]")).toBeNull();
    expect(container.querySelector("[data-sps-tree]")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "展开侧边栏" }));
    expect(container.querySelector("[data-sla-card]")).toBeTruthy();
  });

  it("支持 adapter 外部数据转换与错误重试", () => {
    let retries = 0;
    const { rerender } = render(
      <SupportSidebar
        data={{ desk: "售后中心" }}
        adapter={(src) => ({
          workspace: { name: src.desk },
          nav: [{ id: "inbox", label: "工单收件箱", icon: "inbox", badge: 5 }],
        })}
      />,
    );
    expect(screen.getByText("售后中心")).toBeTruthy();

    rerender(
      <SupportSidebar
        data={{ desk: "售后中心" }}
        adapter={(src) => ({ workspace: { name: src.desk }, nav: [] })}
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
