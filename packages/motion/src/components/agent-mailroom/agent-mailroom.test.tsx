import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentMailroom, type MailroomMail, type MailroomTeam } from "../../index.js";

const teams: MailroomTeam[] = [
  {
    id: "billing",
    name: "账单",
    count: 9,
    agents: [
      { id: "refunds", name: "退款处理" },
      { id: "invoices", name: "发票管理" },
    ],
  },
  {
    id: "support",
    name: "支持",
    count: 14,
    agents: [
      { id: "access", name: "账号权限" },
      { id: "bugs", name: "缺陷分拣" },
    ],
  },
];

const mail: MailroomMail[] = [
  {
    id: "m1",
    from: "林佳",
    subject: "三月账单重复扣款",
    source: { label: "Stripe" },
    at: "1m",
    state: "routed",
    to: "refunds",
    why: "重复扣款",
    body: "我的信用卡在 3 月 3 日被扣了两次费用。",
  },
  {
    id: "m2",
    from: "陈宇",
    subject: "收不到重置密码链接",
    source: { label: "Intercom" },
    at: "刚刚",
    state: "reading",
    body: "点击重置密码后邮箱一直没收到邮件。",
  },
  {
    id: "m3",
    from: "周明",
    subject: "能否暂停订阅而非取消？",
    at: "刚刚",
    state: "new",
    body: "项目暂停两个月，希望保留数据。",
  },
  {
    id: "m4",
    from: "王敏",
    subject: "40 席位年度报价",
    at: "2m",
    state: "new",
  },
  {
    id: "m5",
    from: "赵强",
    subject: "特殊合同条款确认",
    at: "4m",
    state: "routed",
    to: "you",
    why: "需要法务确认",
    body: "客户希望修改违约金上限。",
  },
];

afterEach(cleanup);

describe("AgentMailroom", () => {
  it("按状态分桶到收件箱、分拣助手、待你处理与团队看板,并累计团队计数", () => {
    render(<AgentMailroom mail={mail} teams={teams} limit={1} title="测试收发室" />);
    expect(screen.getByRole("group", { name: "测试收发室" })).toBeTruthy();
    expect(screen.getByText("40 席位年度报价")).toBeTruthy();
    expect(screen.queryByText("能否暂停订阅而非取消？")).toBeNull();
    expect(screen.getByText("还有 1 条待分拣")).toBeTruthy();
    expect(screen.getByText("收不到重置密码链接")).toBeTruthy();
    const youCard = document.querySelector<HTMLElement>("[data-mr-you]")!;
    expect(within(youCard).getByText("特殊合同条款确认")).toBeTruthy();
    expect(screen.getByText("10")).toBeTruthy();
    expect(screen.getByText("14")).toBeTruthy();
  });

  it("点击请求打开模态弹窗展示正文与归属,Escape 关闭并归还焦点", async () => {
    const user = userEvent.setup();
    render(<AgentMailroom mail={mail} teams={teams} />);
    const card = screen.getByRole("button", { name: /三月账单重复扣款.*林佳/ });
    await user.click(card);
    const dialog = screen.getByRole("dialog", { name: "三月账单重复扣款" });
    expect(within(dialog).getByText("我的信用卡在 3 月 3 日被扣了两次费用。")).toBeTruthy();
    expect(within(dialog).getByText("重复扣款")).toBeTruthy();
    expect(within(dialog).getByText("退款处理")).toBeTruthy();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(card);
  });

  it("点击遮罩层关闭详情弹窗", async () => {
    const user = userEvent.setup();
    render(<AgentMailroom mail={mail} teams={teams} />);
    const youCard = document.querySelector<HTMLElement>("[data-mr-you]")!;
    await user.click(within(youCard).getByRole("button", { name: /特殊合同条款确认/ }));
    expect(screen.getByRole("dialog", { name: "特殊合同条款确认" })).toBeTruthy();
    await user.click(document.querySelector("[data-mailroom-backdrop]")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
