import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentOrgChart, type OrgEscalation, type OrgNode } from "../../index.js";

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

describe("AgentOrgChart", () => {
  it("按汇报关系渲染人物与智能体，自动将升级路由到最近的人类负责人", () => {
    render(<AgentOrgChart title="运营团队" nodes={nodes} escalations={escalations} />);

    expect(screen.getByText("运营团队")).toBeTruthy();
    expect(screen.getByText("1 项待确认")).toBeTruthy();
    expect(screen.getByText("2 人 · 1/2 运行中")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();

    const tree = screen.getByRole("tree");
    expect(tree.querySelectorAll('[role="treeitem"]')).toHaveLength(4);
    expect(screen.getByText(/退款助手 请求确认/)).toBeTruthy();
  });

  it("点击带升级请求的负责人卡片自动聚焦批准按钮，并触发批准与回复回调", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(esc: OrgEscalation) => void>();
    const onReply = vi.fn<(esc: OrgEscalation) => void>();

    render(
      <AgentOrgChart
        nodes={nodes}
        escalations={escalations}
        onApprove={onApprove}
        onReply={onReply}
      />,
    );

    const noahCard = screen.getByRole("treeitem", { name: /周诺/ });
    await user.click(noahCard);

    const approveBtn = screen.getByRole("button", { name: "批准" });
    expect(document.activeElement).toBe(approveBtn);

    await user.click(screen.getByRole("button", { name: "回复" }));
    expect(onReply).toHaveBeenCalledWith(escalations[0]);

    await user.click(approveBtn);
    expect(onApprove).toHaveBeenCalledWith(escalations[0]);
  });

  it("支持单 Tab 焦点、方向键在层级间移动以及 Esc 关闭详情并归还焦点", async () => {
    const user = userEvent.setup();
    render(<AgentOrgChart nodes={nodes} escalations={escalations} />);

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
});
