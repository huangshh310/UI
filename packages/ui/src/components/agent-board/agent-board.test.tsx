import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentBoard,
  type AgentBoardData,
  type BoardProject,
  type BoardSelection,
  type BoardUpdate,
} from "../../index.js";

afterEach(cleanup);

const agents = [
  { id: "dev", name: "研发" },
  { id: "qa", name: "验证" },
];
const projects = [
  { id: "api", name: "结算服务" },
  { id: "docs", name: "文档站" },
];
const outputs = [{ id: "pr", name: "合并请求" }];
const updates: BoardUpdate[] = [
  { id: "1", agent: "dev", project: "api", text: "准备变更", output: "pr", ref: "#1" },
  { id: "2", agent: "dev", project: "api", text: "修复结算", output: "pr", ref: "#2" },
  { id: "3", agent: "qa", project: "api", text: "测试通过" },
];
const boardData: AgentBoardData = { agents, projects, updates, outputs };

describe("AgentBoard", () => {
  it("项目展示最新进度，合并重复连线而保留每次更新的计数", () => {
    render(<AgentBoard data={boardData} />);
    const people = screen.getByRole("list", { name: "智能体" });
    expect(within(people).getByLabelText(/研发.*2 次更新/)).toBeTruthy();
    expect(screen.getByLabelText(/结算服务.*测试通过/)).toBeTruthy();
    expect(screen.getByLabelText(/文档站.*暂无更新/)).toBeTruthy();
    expect(screen.getByLabelText(/合并请求.*2 项.*#2/)).toBeTruthy();
    expect(screen.queryByText("修复结算")).toBeNull();
  });

  it("支持 adapter 转换业务接口数据并覆盖 labels 与 formatValue", () => {
    interface RawBoard {
      workers: { uid: string; title: string }[];
      repos: { slug: string; label: string }[];
      events: { seq: string; actor: string; repo: string; note: string }[];
    }
    const raw: RawBoard = {
      workers: [{ uid: "w1", title: "Coder" }],
      repos: [{ slug: "core", label: "Core SDK" }],
      events: [{ seq: "e1", actor: "w1", repo: "core", note: "Shipped patch" }],
    };
    const adapter = (source: RawBoard): AgentBoardData => ({
      agents: source.workers.map((w) => ({ id: w.uid, name: w.title, status: "working" })),
      projects: source.repos.map((r) => ({ id: r.slug, name: r.label })),
      updates: source.events.map((e) => ({
        id: e.seq,
        agent: e.actor,
        project: e.repo,
        text: e.note,
      })),
    });

    render(
      <AgentBoard
        title="Workflow Graph"
        data={raw}
        adapter={adapter}
        formatValue={(v) => `#${v}`}
        labels={{
          rows: { agents: "Workers", projects: "Repos", outputs: "Outputs" },
          updateCount: (n) => `${n} updates`,
        }}
      />,
    );
    expect(screen.getByText("Workflow Graph")).toBeTruthy();
    expect(screen.getByRole("list", { name: "Workers" })).toBeTruthy();
    expect(screen.getByLabelText(/Coder.*#1 updates/)).toBeTruthy();
  });

  it("在加载、空态与错误态下保持标题可见，并支持 onRetry 重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<AgentBoard title="研发看板" status="loading" />);
    expect(screen.getByText("研发看板")).toBeTruthy();
    expect(container.querySelector('[data-slot="agent-board"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<AgentBoard title="研发看板" status="empty" />);
    expect(screen.getByText("研发看板")).toBeTruthy();
    expect(screen.getByText("暂无看板数据")).toBeTruthy();

    rerender(<AgentBoard title="研发看板" status="error" error="看板同步失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("看板同步失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控选中状态与 onSelectedChange 回调", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn<(selection: BoardSelection | null) => void>();
    render(
      <AgentBoard
        data={boardData}
        selected={{ row: "projects", index: 0 }}
        onSelectedChange={onSelectedChange}
      />,
    );
    const projectCard = screen.getByLabelText(/结算服务/);
    expect(projectCard.getAttribute("data-active")).toBe("true");
    await user.tab();
    expect(onSelectedChange).toHaveBeenCalledWith({ row: "agents", index: 0 });
  });

  it("按回车提交指定项目，由外部移除待审状态并追加产出", async () => {
    const user = userEvent.setup();
    const pending: BoardProject = {
      id: "api",
      name: "结算服务",
      needs: { agent: "dev", text: "确认迁移" },
    };
    const onReview = vi.fn<(project: BoardProject) => void>();
    const { rerender } = render(
      <AgentBoard data={{ ...boardData, projects: [pending] }} onReview={onReview} />,
    );
    const button = screen.getByRole("button", { name: /审核/ });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onReview).toHaveBeenCalledWith(pending);
    expect(screen.getByText("确认迁移")).toBeTruthy();

    rerender(
      <AgentBoard
        data={{
          ...boardData,
          updates: [
            ...updates,
            { id: "4", project: "api", agent: "dev", text: "已合并", output: "pr", ref: "#3" },
          ],
        }}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByLabelText(/合并请求.*3 项.*#3/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("已合并");
  });

  it("不提供产出时只展示两排，待审项目在只读模式保留说明", () => {
    render(
      <AgentBoard
        data={{
          agents,
          projects: [{ id: "one", name: "配置", needs: { text: "核对版本" } }],
          updates: [],
        }}
      />,
    );
    expect(screen.queryByRole("list", { name: "产出" })).toBeNull();
    expect(screen.getByText("核对版本")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("只统计有效项目和智能体的活动，缺少产出时仍更新项目", () => {
    render(
      <AgentBoard
        data={{
          ...boardData,
          updates: [
            { id: "x", agent: "other", project: "api", text: "未知智能体" },
            { id: "y", agent: "dev", project: "deleted", text: "已移除项目" },
            { id: "z", agent: "dev", project: "docs", output: "missing", text: "文档已更新" },
          ],
        }}
      />,
    );
    expect(screen.getByLabelText(/研发.*1 次更新/)).toBeTruthy();
    expect(screen.getByLabelText(/合并请求.*0 项/)).toBeTruthy();
    expect(screen.getByLabelText(/文档站.*文档已更新/)).toBeTruthy();
  });
});
