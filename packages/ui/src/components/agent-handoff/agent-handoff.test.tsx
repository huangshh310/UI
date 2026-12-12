import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentHandoff } from "../../index.js";
import type { AgentHandoffAgent, AgentHandoffGroup } from "../../index.js";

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

describe("AgentHandoff", () => {
  it("渲染代理接力链、交接记录与传递/丢失区块", () => {
    render(<AgentHandoff agents={AGENTS} handoffs={HANDOFFS} />);

    expect(screen.getByRole("region", { name: /代理接力/ })).toBeTruthy();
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

    render(
      <AgentHandoff
        agents={AGENTS}
        handoffs={HANDOFFS}
        onAssign={onAssign}
        onRestore={onRestore}
      />,
    );
    await user.click(screen.getByRole("button", { name: "分配任务" }));
    expect(onAssign).toHaveBeenCalledWith("reviewer");

    await user.click(screen.getByRole("button", { name: "恢复" }));
    expect(onRestore).toHaveBeenCalledWith("claims");
  });

  it("交接腿头部可折叠展开交接明细", async () => {
    const user = userEvent.setup();
    render(<AgentHandoff agents={AGENTS} handoffs={HANDOFFS} />);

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
    render(<AgentHandoff agents={AGENTS} handoffs={HANDOFFS} />);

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
        agents={[
          {
            id: "researcher",
            name: "Researcher",
            status: "done",
            description: "已完成全部检索。",
          },
          { id: "writer", name: "Writer", status: "idle", description: "等待初稿。" },
        ]}
        handoffs={[
          {
            id: "r-w",
            from: "researcher",
            to: "writer",
            items: [{ id: "brief", label: "发布简报", kind: "file" }],
          },
        ]}
      />,
    );
    expect(screen.getByText("已完成")).toBeTruthy();
  });
});
