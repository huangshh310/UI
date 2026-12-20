import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentHandoff } from "../../index.js";
import type { AgentHandoffAgent, AgentHandoffData, AgentHandoffGroup } from "../../index.js";

afterEach(cleanup);

const AGENTS: AgentHandoffAgent[] = [
  {
    id: "researcher",
    name: "Researcher",
    model: "Opus 5.5",
    cost: 1.33,
    duration: 12.4,
    status: "working",
    tone: "amber",
    description: "找来源、抽取事实并决定叙事角度。",
    task: "Changelog v2",
  },
  {
    id: "writer",
    name: "Writer",
    model: "GPT-5",
    cost: 0.62,
    status: "working",
    tone: "violet",
    description: "把简报写成团队语气初稿。",
    task: "发布文章草稿",
  },
  {
    id: "reviewer",
    name: "Reviewer",
    model: "Gemini Pro",
    cost: 0.33,
    status: "idle",
    tone: "sky",
    description: "逐条核对结论与来源。",
  },
];

const HANDOFFS: AgentHandoffGroup[] = [
  {
    id: "r-w",
    from: "researcher",
    to: "writer",
    items: [
      { id: "brief", label: "发布简报", kind: "file" },
      { id: "claims", label: "2 条未经核实的结论", kind: "fact", lost: true },
    ],
  },
  {
    id: "w-r",
    from: "writer",
    to: "reviewer",
    items: [{ id: "draft", label: "初稿 v1", kind: "file", detail: "1,240 字" }],
  },
];

const DATA: AgentHandoffData = { agents: AGENTS, handoffs: HANDOFFS };

describe("AgentHandoff", () => {
  it("渲染代理接力链、交接记录与传递/丢失区块", () => {
    render(<AgentHandoff data={DATA} />);

    expect(screen.getByRole("article", { name: /代理接力/ })).toBeTruthy();
    expect(screen.getAllByText("Researcher").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Writer").length).toBeGreaterThan(0);
    expect(screen.getByText("初稿 v1")).toBeTruthy();
    expect(screen.getByText("2 条未经核实的结论")).toBeTruthy();
    expect(screen.getAllByText("随交接传递").length).toBe(2);
    expect(screen.getByText("途中丢失")).toBeTruthy();
    expect(screen.getByText("3 位代理 · 2 次交接")).toBeTruthy();
    // 费用与时长以 tabular-nums 呈现
    expect(screen.getByText("$1.33")).toBeTruthy();
    expect(screen.getByText("12.4s")).toBeTruthy();
  });

  it("为空闲代理分配任务并恢复丢失条目", async () => {
    const user = userEvent.setup();
    const onAssign = vi.fn<(id: string) => void>();
    const onRestore = vi.fn<(id: string) => void>();

    render(<AgentHandoff data={DATA} onAssign={onAssign} onRestore={onRestore} />);
    await user.click(screen.getByRole("button", { name: "分配任务" }));
    expect(onAssign).toHaveBeenCalledWith("reviewer");

    await user.click(screen.getByRole("button", { name: "恢复" }));
    expect(onRestore).toHaveBeenCalledWith("claims");
  });

  it("交接腿头部可折叠展开交接明细", async () => {
    const user = userEvent.setup();
    render(<AgentHandoff data={DATA} />);

    const toggle = screen.getByRole("button", { name: /Researcher\s*Writer/ });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const brief = screen.getByText("发布简报");
    expect(brief).toBeTruthy();
    expect(brief.closest("[hidden]")).toBeNull();

    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(brief.closest("[hidden]")).toBeTruthy();

    await user.click(toggle);
    expect(brief.closest("[hidden]")).toBeNull();
  });

  it("hover 交接腿时高亮该段与两端代理卡片", async () => {
    const user = userEvent.setup();
    render(<AgentHandoff data={DATA} />);

    const leg = document.querySelector("[data-handoff-leg='r-w']") as HTMLElement;
    const researcher = document.querySelector("[data-handoff-agent='researcher'] article");
    expect(leg.querySelector("[data-highlighted]")).toBeNull();

    await user.hover(leg);
    expect(
      leg.querySelector("[data-slot='agent-handoff-leg']")?.getAttribute("data-highlighted"),
    ).toBe("true");
    expect(researcher?.getAttribute("data-highlighted")).toBe("true");
    const writer = document.querySelector("[data-handoff-agent='writer'] article");
    expect(writer?.getAttribute("data-highlighted")).toBe("true");

    await user.unhover(leg);
    expect(
      leg.querySelector("[data-slot='agent-handoff-leg']")?.getAttribute("data-highlighted"),
    ).toBeNull();
  });

  it("终点代理支持 done 完成态徽章", () => {
    render(
      <AgentHandoff
        data={{
          agents: [
            {
              id: "researcher",
              name: "Researcher",
              status: "done",
              description: "已完成全部检索。",
            },
            { id: "writer", name: "Writer", status: "idle", description: "等待初稿。" },
          ],
          handoffs: [
            {
              id: "r-w",
              from: "researcher",
              to: "writer",
              items: [{ id: "brief", label: "发布简报", kind: "file" }],
            },
          ],
        }}
      />,
    );
    expect(screen.getByText("已完成")).toBeTruthy();
  });

  it("未提供回调时不渲染分配与恢复入口", () => {
    render(<AgentHandoff data={DATA} />);
    expect(screen.queryByRole("button", { name: "分配任务" })).toBeNull();
    expect(screen.queryByRole("button", { name: "恢复" })).toBeNull();
  });

  it("通过 adapter 把自有接口数据转换为组件数据模型", () => {
    interface RunResponse {
      steps: { key: string; who: string }[];
    }
    const response: RunResponse = {
      steps: [
        { key: "a", who: "Planner" },
        { key: "b", who: "Coder" },
      ],
    };
    render(
      <AgentHandoff
        data={response}
        adapter={(source: RunResponse) => ({
          agents: source.steps.map((step) => ({
            id: step.key,
            name: step.who,
            status: "idle" as const,
            description: `${step.who} 的职责`,
          })),
          handoffs: [{ id: "a-b", from: "a", to: "b", items: [] }],
        })}
      />,
    );
    expect(screen.getAllByText("Planner").length).toBeGreaterThan(0);
    expect(screen.getByText("2 位代理 · 1 次交接")).toBeTruthy();
    expect(screen.getByText("本次交接没有记录条目。")).toBeTruthy();
  });

  it("缺少数据时展示空态，标题保持可见，状态文案可经 labels 覆盖", () => {
    render(<AgentHandoff title="发布接力" labels={{ empty: "还没有代理参与" }} />);
    expect(screen.getByRole("article", { name: "发布接力" })).toBeTruthy();
    expect(screen.getByText("还没有代理参与")).toBeTruthy();
  });

  it("加载态标记 aria-busy，错误态展示错误信息并回调重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentHandoff status="loading" data={DATA} />);
    expect(screen.getByRole("article", { name: "代理接力" }).getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<AgentHandoff status="error" error="接力服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("接力服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 与格式化函数覆盖内部文案和数值", () => {
    render(
      <AgentHandoff
        data={DATA}
        onAssign={() => {}}
        formatCost={(cost) => `¥${(cost * 7).toFixed(1)}`}
        formatDuration={(seconds) => `${Math.round(seconds)} 秒`}
        labels={{
          assign: "Assign",
          summary: (agents, handoffs) => `${agents} agents / ${handoffs} handoffs`,
          status: { idle: "Idle", working: "Busy", done: "Done" },
        }}
      />,
    );
    expect(screen.getByRole("button", { name: "Assign" })).toBeTruthy();
    expect(screen.getByText("3 agents / 2 handoffs")).toBeTruthy();
    expect(screen.getByText("¥9.3")).toBeTruthy();
    expect(screen.getByText("12 秒")).toBeTruthy();
    expect(screen.getAllByText("Busy").length).toBe(2);
  });
});
