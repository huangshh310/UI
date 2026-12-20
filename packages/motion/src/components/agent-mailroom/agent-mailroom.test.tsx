import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentMailroom,
  type AgentMailroomData,
  type MailroomMail,
  type MailroomTeam,
} from "../../index.js";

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

const fixture: AgentMailroomData = { mail, teams };

interface RawTicketFeed {
  queues: { code: string; title: string; bots: { uid: string; label: string }[] }[];
  tickets: {
    key: string;
    sender: string;
    headline: string;
    phase: "new" | "reading" | "routing" | "routed";
    owner?: string;
  }[];
}

afterEach(cleanup);

describe("AgentMailroom", () => {
  it("按状态分桶到收件箱、分拣助手、待你处理与团队看板，并累计团队计数", () => {
    render(<AgentMailroom data={fixture} limit={1} title="测试收发室" />);
    expect(screen.getByRole("heading", { name: "测试收发室" })).toBeTruthy();
    expect(screen.getByText("40 席位年度报价")).toBeTruthy();
    expect(screen.queryByText("能否暂停订阅而非取消？")).toBeNull();
    expect(screen.getByText("还有 1 条待分拣")).toBeTruthy();
    expect(screen.getByText("收不到重置密码链接")).toBeTruthy();
    const youCard = document.querySelector<HTMLElement>("[data-mr-you]")!;
    expect(within(youCard).getByText("特殊合同条款确认")).toBeTruthy();
    expect(screen.getByText("10")).toBeTruthy();
    expect(screen.getByText("14")).toBeTruthy();
  });

  it("支持通过 adapter 转换自有接口数据", () => {
    const raw: RawTicketFeed = {
      queues: [{ code: "ops", title: "运维", bots: [{ uid: "oncall", label: "值班助手" }] }],
      tickets: [
        {
          key: "t1",
          sender: "监控告警",
          headline: "支付网关超时率升高",
          phase: "routed",
          owner: "oncall",
        },
      ],
    };
    render(
      <AgentMailroom
        title="工单分拣"
        data={raw}
        adapter={(source: RawTicketFeed): AgentMailroomData => ({
          teams: source.queues.map((q) => ({
            id: q.code,
            name: q.title,
            agents: q.bots.map((b) => ({ id: b.uid, name: b.label })),
          })),
          mail: source.tickets.map((t) => ({
            id: t.key,
            from: t.sender,
            subject: t.headline,
            state: t.phase,
            to: t.owner,
          })),
        })}
      />,
    );
    expect(screen.getAllByText("支付网关超时率升高").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("运维")).toBeTruthy();
  });

  it("缺省数据进入空态，支持 loading/error 状态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentMailroom title="收发室" labels={{ empty: "暂无分拣队列" }} />,
    );
    expect(screen.getByRole("heading", { name: "收发室" })).toBeTruthy();
    expect(screen.getByText("暂无分拣队列")).toBeTruthy();

    rerender(<AgentMailroom title="收发室" status="loading" />);
    expect(screen.getByRole("heading", { name: "收发室" })).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentMailroom title="收发室" status="error" error="消息通道断开" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("消息通道断开");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("点击请求打开模态弹窗展示正文与归属，Escape 关闭并归还焦点", async () => {
    const user = userEvent.setup();
    const onMailSelect = vi.fn<(item: MailroomMail | null) => void>();
    render(<AgentMailroom data={fixture} onMailSelect={onMailSelect} />);
    const card = screen.getByRole("button", { name: /三月账单重复扣款.*林佳/ });
    await user.click(card);
    const dialog = screen.getByRole("dialog", { name: "三月账单重复扣款" });
    expect(within(dialog).getByText("我的信用卡在 3 月 3 日被扣了两次费用。")).toBeTruthy();
    expect(within(dialog).getByText("重复扣款")).toBeTruthy();
    expect(within(dialog).getByText("退款处理")).toBeTruthy();
    expect(onMailSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: "m1" }));
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(card);
    expect(onMailSelect).toHaveBeenLastCalledWith(null);
  });

  it("支持受控选中状态、labels 与 formatValue 覆盖", async () => {
    const user = userEvent.setup();
    const onSelectedMailIdChange = vi.fn<(id: string | null) => void>();
    const { rerender } = render(
      <AgentMailroom
        data={fixture}
        selectedMailId="m5"
        onSelectedMailIdChange={onSelectedMailIdChange}
        formatValue={(v) => `#${v}`}
        labels={{ inboxTitle: "待分拣队列", fieldReason: "判断理由" }}
      />,
    );
    expect(screen.getByText("待分拣队列")).toBeTruthy();
    expect(screen.getByText("#10")).toBeTruthy();
    const dialog = screen.getByRole("dialog", { name: "特殊合同条款确认" });
    expect(within(dialog).getByText("判断理由")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "关闭窗口" }));
    expect(onSelectedMailIdChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("dialog", { name: "特殊合同条款确认" })).toBeTruthy();

    rerender(
      <AgentMailroom
        data={fixture}
        selectedMailId={null}
        onSelectedMailIdChange={onSelectedMailIdChange}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("点击遮罩层关闭详情弹窗", async () => {
    const user = userEvent.setup();
    render(<AgentMailroom data={fixture} />);
    const youCard = document.querySelector<HTMLElement>("[data-mr-you]")!;
    await user.click(within(youCard).getByRole("button", { name: /特殊合同条款确认/ }));
    expect(screen.getByRole("dialog", { name: "特殊合同条款确认" })).toBeTruthy();
    await user.click(document.querySelector("[data-mailroom-backdrop]")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
