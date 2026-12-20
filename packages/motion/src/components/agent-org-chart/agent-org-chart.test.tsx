/** AgentOrgChart 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentOrgChart,
  type AgentOrgChartData,
  type OrgEscalation,
  type OrgNode,
} from "../../index.js";

afterEach(cleanup);

const nodes: OrgNode[] = [
  { id: "lena", kind: "person", name: "林娜", role: "运营负责人" },
  { id: "noah", kind: "person", name: "周诺", role: "支持主管", parent: "lena" },
  {
    id: "triage",
    kind: "agent",
    name: "分诊助手",
    model: "Haiku 5.5",
    status: "working",
    parent: "noah",
    tools: [{ name: "Linear" }, { name: "Slack" }, { name: "Stripe" }, { name: "Notion" }],
  },
  {
    id: "refunds",
    kind: "agent",
    name: "退款助手",
    model: "Sonnet 5.5",
    status: "idle",
    parent: "noah",
    task: "核对订单 #48213 重复扣款",
    tools: [{ name: "Stripe" }],
  },
];

const escalations: OrgEscalation[] = [
  { id: "e1", from: "refunds", label: "是否为订单 #48213 退还 ¥4,600？" },
];

const DATA: AgentOrgChartData = { nodes, escalations };

interface DirectoryResponse {
  members: { uid: string; display: string; manager?: string; bot?: boolean }[];
}

describe("AgentOrgChart", () => {
  it("按汇报关系渲染人物与智能体，自动将升级路由到最近的人类负责人", () => {
    render(<AgentOrgChart title="运营团队" data={DATA} />);

    expect(screen.getByRole("article", { name: "运营团队" })).toBeTruthy();
    expect(screen.getByText("1 项待确认")).toBeTruthy();
    expect(screen.getByText("2 人 · 1/2 运行中")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();

    const tree = screen.getByRole("tree", { name: "运营团队" });
    expect(tree.querySelectorAll('[role="treeitem"]')).toHaveLength(4);
    expect(screen.getByText(/退款助手 请求确认/)).toBeTruthy();
  });

  it("通过 adapter 把自有接口数据转换为组织节点", () => {
    const response: DirectoryResponse = {
      members: [
        { uid: "m1", display: "Mia" },
        { uid: "b1", display: "Scout", manager: "m1", bot: true },
      ],
    };
    render(
      <AgentOrgChart
        data={response}
        adapter={(res: DirectoryResponse) => ({
          nodes: res.members.map((m) => ({
            id: m.uid,
            name: m.display,
            parent: m.manager,
            kind: m.bot ? "agent" : "person",
          })),
        })}
      />,
    );
    expect(screen.getByRole("treeitem", { name: /Mia/ })).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /Scout/ })).toBeTruthy();
    expect(screen.getByText("1 人 · 1/1 运行中")).toBeTruthy();
  });

  it("缺少数据时展示空态，加载与错误态保留标题并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentOrgChart title="团队" labels={{ empty: "还没有成员" }} />);
    expect(screen.getByText("还没有成员")).toBeTruthy();
    expect(screen.queryByRole("tree")).toBeNull();

    rerender(<AgentOrgChart title="团队" status="loading" data={DATA} />);
    expect(screen.getByRole("article", { name: "团队" }).getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByText("1 项待确认")).toBeNull();

    rerender(
      <AgentOrgChart title="团队" status="error" error="目录服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("目录服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("点击带升级请求的负责人卡片自动聚焦批准按钮，并触发批准与回复回调", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(esc: OrgEscalation) => void>();
    const onReply = vi.fn<(esc: OrgEscalation) => void>();

    render(<AgentOrgChart data={DATA} onApprove={onApprove} onReply={onReply} />);

    await user.click(screen.getByRole("treeitem", { name: /周诺/ }));
    const approveBtn = screen.getByRole("button", { name: "批准" });
    expect(document.activeElement).toBe(approveBtn);

    await user.click(screen.getByRole("button", { name: "回复" }));
    expect(onReply).toHaveBeenCalledWith(escalations[0]);

    await user.click(approveBtn);
    expect(onApprove).toHaveBeenCalledWith(escalations[0]);
  });

  it("未提供回调时不渲染审批入口，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    render(
      <AgentOrgChart
        data={DATA}
        labels={{ waitingCount: (n) => `${n} pending`, closeDetail: "Close" }}
      />,
    );
    expect(screen.getByText("1 pending")).toBeTruthy();
    await user.click(screen.getByRole("treeitem", { name: /周诺/ }));
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    expect(screen.queryByRole("button", { name: "回复" })).toBeNull();
  });

  it("受控 selectedId 由外部决定详情的开关", async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn<(id: string | null) => void>();
    const { rerender } = render(
      <AgentOrgChart data={DATA} selectedId="refunds" onSelectedIdChange={onSelectedIdChange} />,
    );
    expect(screen.getByRole("dialog", { name: "退款助手" })).toBeTruthy();

    await user.click(screen.getByRole("treeitem", { name: /分诊助手/ }));
    expect(onSelectedIdChange).toHaveBeenLastCalledWith("triage");
    expect(screen.getByRole("dialog", { name: "退款助手" })).toBeTruthy();

    rerender(
      <AgentOrgChart data={DATA} selectedId="triage" onSelectedIdChange={onSelectedIdChange} />,
    );
    expect(screen.getByRole("dialog", { name: "分诊助手" })).toBeTruthy();

    rerender(<AgentOrgChart data={DATA} selectedId={null} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("支持单 Tab 焦点、方向键在层级间移动以及 Esc 关闭详情并归还焦点", async () => {
    const user = userEvent.setup();
    render(<AgentOrgChart data={DATA} />);

    const items = screen.getAllByRole("treeitem");
    expect(items.filter((el) => el.getAttribute("tabindex") === "0")).toHaveLength(1);

    items[0]!.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /周诺/ }));

    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /周诺/ }));
  });

  it("点击组件外部关闭详情时不抢回焦点", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type="button">外部按钮</button>
        <AgentOrgChart data={DATA} />
      </div>,
    );
    await user.click(screen.getByRole("treeitem", { name: /周诺/ }));
    expect(screen.getByRole("dialog")).toBeTruthy();

    const outside = screen.getByRole("button", { name: "外部按钮" });
    await user.click(outside);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(outside);
  });
});
