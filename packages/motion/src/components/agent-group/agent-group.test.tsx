import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AgentGroup,
  type AgentGroupData,
  type GroupAgent,
  type GroupMessage,
} from "../../index.js";

afterEach(cleanup);

const LEAD: GroupAgent = {
  id: "orchestrator",
  name: "主控编排",
  color: "var(--ui-palette-blue)",
};

const AGENTS: readonly GroupAgent[] = [
  { id: "research", name: "竞品调研", task: "汇总主流套餐梯度", state: "done" },
  { id: "naming", name: "方案命名", task: "敲定三档版本名称", state: "done" },
  { id: "billing", name: "年付开关", task: "校验年付折扣联动", state: "done" },
  { id: "chart", name: "对比图表", task: "生成功能矩阵对照表", state: "working" },
  { id: "citation", name: "来源引用", task: "标注公开价格页出处", state: "queued" },
  { id: "l10n", name: "多语校对", task: "核对双语货币格式", state: "queued" },
];

const MESSAGE: GroupMessage = {
  from: "chart",
  to: "orchestrator",
  text: "功能矩阵对照表已完成 80%，正在核对企业版配额行。",
};

const SAMPLE_DATA: AgentGroupData = {
  title: "定价页发布",
  lead: LEAD,
  agents: AGENTS,
  message: MESSAGE,
};

interface ExternalTaskBatch {
  heading: string;
  owner: { uid: string; label: string };
  workers: readonly { uid: string; label: string; desc: string; phase: GroupAgent["state"] }[];
  latest?: { sender: string; receiver: string; body: string };
}

describe("AgentGroup", () => {
  it("折叠态胶囊渲染重叠头像、+3 溢出与完整无障碍摘要", () => {
    const { container } = render(<AgentGroup data={SAMPLE_DATA} />);

    const pill = screen.getByRole("button", {
      name: "定价页发布：主控编排统领 6 名子智能体，1 名工作中，3 名已完成。展开智能体组",
    });
    expect(pill.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelectorAll('[data-slot="agp-avatar"]')).toHaveLength(4);
    expect(screen.getByText("+3")).toBeTruthy();
  });

  it("点击胶囊展开并聚焦关闭按钮，展示 6 名子智能体三态与最新协作消息", () => {
    const { container } = render(<AgentGroup data={SAMPLE_DATA} />);

    const pill = screen.getByRole("button", { name: /定价页发布/ });
    fireEvent.click(pill);

    const group = screen.getByRole("group", { name: "定价页发布" });
    const closeBtn = within(group).getByRole("button", { name: "收起智能体组" });
    expect(document.activeElement).toBe(closeBtn);

    expect(within(group).getByText("主控编排 统领 6 名子智能体")).toBeTruthy();
    expect(within(group).getByText("1 名工作中")).toBeTruthy();

    const rows = container.querySelectorAll('[data-slot="agp-agent-row"]');
    expect(rows).toHaveLength(6);
    expect(
      container.querySelectorAll('[data-slot="agp-state-glyph"][data-state="done"]'),
    ).toHaveLength(3);
    expect(
      container.querySelectorAll('[data-slot="agp-state-glyph"][data-state="working"]'),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('[data-slot="agp-state-glyph"][data-state="queued"]'),
    ).toHaveLength(2);
    expect(container.querySelector('[data-slot="agp-task-working"]')?.textContent).toBe(
      "生成功能矩阵对照表",
    );

    const msgCard = container.querySelector('[data-slot="agp-message-card"]');
    expect(msgCard?.textContent).toContain("对比图表");
    expect(msgCard?.textContent).toContain("主控编排");
    expect(msgCard?.textContent).toContain(MESSAGE.text);
  });

  it("按 Escape 收起展开卡片并将焦点归还胶囊按钮", () => {
    const history: boolean[] = [];
    render(<AgentGroup data={SAMPLE_DATA} onOpenChange={(next) => history.push(next)} />);

    fireEvent.click(screen.getByRole("button", { name: /定价页发布/ }));
    const closeBtn = screen.getByRole("button", { name: "收起智能体组" });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(closeBtn, { key: "Escape" });

    const pill = screen.getByRole("button", { name: /定价页发布/ });
    expect(document.activeElement).toBe(pill);
    expect(history).toEqual([true, false]);
  });

  it("钳制 max 在 2..6 范围，并支持无子智能体提示与超 8 项滚动列表", () => {
    const { container, rerender } = render(<AgentGroup data={SAMPLE_DATA} max={1} />);
    expect(container.querySelectorAll('[data-slot="agp-avatar"]')).toHaveLength(2);
    expect(screen.getByText("+5")).toBeTruthy();

    rerender(<AgentGroup data={SAMPLE_DATA} max={10} />);
    expect(container.querySelectorAll('[data-slot="agp-avatar"]')).toHaveLength(6);
    expect(screen.getByText("+1")).toBeTruthy();

    rerender(<AgentGroup title="空子组" lead={LEAD} agents={[]} defaultOpen open />);
    expect(screen.getByText("主控编排 暂未分派子智能体")).toBeTruthy();

    const nineAgents: GroupAgent[] = Array.from({ length: 9 }, (_, idx) => ({
      id: `worker-${idx + 1}`,
      name: `执行员 ${idx + 1}`,
      task: `处理分片 ${idx + 1}`,
      state: idx === 0 ? "working" : "queued",
    }));
    rerender(<AgentGroup title="大规模编组" lead={LEAD} agents={nineAgents} open />);
    const list = container.querySelector('[data-slot="agp-agent-list"]');
    expect(list?.getAttribute("tabindex")).toBe("0");
  });

  it("支持通过 adapter 映射外部负载，以及空态、加载态与错误态点击重试", () => {
    let retries = 0;
    const raw: ExternalTaskBatch = {
      heading: "季度复盘编组",
      owner: { uid: "chief", label: "复盘主管" },
      workers: [
        { uid: "metrics", label: "指标核验", desc: "拉取核心留存曲线", phase: "working" },
        { uid: "deck", label: "汇报整理", desc: "汇总关键结论", phase: "done" },
      ],
      latest: { sender: "metrics", receiver: "chief", body: "留存口径已与数仓一致。" },
    };

    const { rerender } = render(
      <AgentGroup
        data={raw}
        adapter={(src) => ({
          title: src.heading,
          lead: { id: src.owner.uid, name: src.owner.label },
          agents: src.workers.map((w) => ({
            id: w.uid,
            name: w.label,
            task: w.desc,
            state: w.phase,
          })),
          message: src.latest
            ? { from: src.latest.sender, to: src.latest.receiver, text: src.latest.body }
            : undefined,
        })}
        defaultOpen
      />,
    );

    expect(screen.getByRole("group", { name: "季度复盘编组" })).toBeTruthy();
    expect(screen.getByText("拉取核心留存曲线")).toBeTruthy();
    expect(screen.getAllByText("指标核验")).toHaveLength(2);
    expect(screen.getByText("留存口径已与数仓一致。")).toBeTruthy();

    rerender(<AgentGroup />);
    expect(screen.getByText("暂无智能体组数据")).toBeTruthy();

    rerender(<AgentGroup status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentGroup
        status="error"
        error="协作频道连接中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("协作频道连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
