import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentBoard, type BoardProject, type BoardUpdate } from "../../index.js";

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
const props = { agents, projects, updates, outputs };

describe("AgentBoard", () => {
  it("项目展示最新进度，合并重复连线而保留每次更新的计数", () => {
    render(<AgentBoard {...props} />);
    const people = screen.getByRole("list", { name: "智能体" });
    expect(within(people).getByLabelText(/研发.*2 次更新/)).toBeTruthy();
    expect(screen.getByLabelText(/结算服务.*测试通过/)).toBeTruthy();
    expect(screen.getByLabelText(/文档站.*暂无更新/)).toBeTruthy();
    expect(screen.getByLabelText(/合并请求.*2.*#2/)).toBeTruthy();
    expect(screen.queryByText("修复结算")).toBeNull();
  });
  it("按回车提交指定项目，由外部移除待审状态并追加产出", async () => {
    const user = userEvent.setup();
    const pending = { id: "api", name: "结算服务", needs: { agent: "dev", text: "确认迁移" } };
    const received: BoardProject[] = [];
    const { rerender } = render(
      <AgentBoard {...props} projects={[pending]} onReview={(project) => received.push(project)} />,
    );
    const button = screen.getByRole("button", { name: /审核/ });
    button.focus();
    await user.keyboard("{Enter}");
    expect(received).toEqual([pending]);
    expect(screen.getByText("确认迁移")).toBeTruthy();
    rerender(
      <AgentBoard
        {...props}
        updates={[
          ...updates,
          { id: "4", project: "api", agent: "dev", text: "已合并", output: "pr", ref: "#3" },
        ]}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByLabelText(/合并请求.*3.*#3/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("已合并");
  });
  it("不提供产出时只展示两排，待审项目在只读模式保留说明", () => {
    render(
      <AgentBoard
        agents={agents}
        projects={[{ id: "one", name: "配置", needs: { text: "核对版本" } }]}
        updates={[]}
      />,
    );
    expect(screen.queryByRole("list", { name: "产出" })).toBeNull();
    expect(screen.getByText("核对版本")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("只统计有效项目和智能体的活动，缺少产出时仍更新项目", () => {
    render(
      <AgentBoard
        {...props}
        updates={[
          { id: "x", agent: "other", project: "api", text: "未知智能体" },
          { id: "y", agent: "dev", project: "deleted", text: "已移除项目" },
          { id: "z", agent: "dev", project: "docs", output: "missing", text: "文档已更新" },
        ]}
      />,
    );
    expect(screen.getByLabelText(/研发.*1 次更新/)).toBeTruthy();
    expect(screen.getByLabelText(/合并请求.*0/)).toBeTruthy();
    expect(screen.getByLabelText(/文档站.*文档已更新/)).toBeTruthy();
  });
});
