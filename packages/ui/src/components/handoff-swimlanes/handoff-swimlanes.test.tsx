import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HandoffSwimlanes, type SwimLane, type SwimTask } from "../../index.js";

const LANES: SwimLane[] = [
  {
    id: "you",
    name: "负责人",
    kind: "person",
    role: "审批人",
    description: "负责发起任务与最终发布签核",
  },
  {
    id: "planner",
    name: "规划",
    kind: "agent",
    role: "任务拆解",
    tone: "blue",
    description: "把需求拆解为并行子任务",
  },
  {
    id: "coder",
    name: "开发",
    kind: "agent",
    role: "编写代码",
    tone: "violet",
    description: "修改计费逻辑并补充单测",
  },
  {
    id: "writer",
    name: "文档",
    kind: "agent",
    role: "变更日志",
    tone: "teal",
    description: "整理本次发布的更新说明",
  },
  {
    id: "reviewer",
    name: "评审",
    kind: "agent",
    role: "代码审查",
    tone: "green",
    description: "核验 PR 边界条件与测试",
  },
  {
    id: "deploy",
    name: "发布平台",
    kind: "tool",
    role: "生产部署",
    description: "执行生产构建与灰度发布",
  },
];

const TASKS: SwimTask[] = [
  { id: "start", lane: "you", kind: "start", title: "发起流程", status: "done", after: [] },
  {
    id: "split",
    lane: "planner",
    title: "拆分子任务",
    status: "done",
    duration: "18s",
    after: ["start"],
    detail: "将账单精度修复拆分为代码与文档两条分支。",
  },
  {
    id: "code",
    lane: "coder",
    title: "修复账单舍入",
    status: "done",
    duration: "2m 40s",
    after: ["split"],
    detail: "改为按整张账单统一舍入，提交 PR #482。",
  },
  {
    id: "docs",
    lane: "writer",
    title: "起草更新日志",
    status: "done",
    duration: "42s",
    after: ["split"],
    detail: "编写面向客户的计费精度修复说明。",
  },
  {
    id: "review",
    lane: "reviewer",
    title: "审查 PR #482",
    status: "done",
    duration: "1m 12s",
    after: ["code"],
    detail: "全部单测与边界精度断言通过。",
  },
  {
    id: "gate",
    lane: "you",
    kind: "gate",
    title: "批准生产部署",
    status: "waiting",
    after: ["docs", "review"],
    detail: "PR #482 与更新日志均已就绪，确认后触发部署。",
  },
  {
    id: "ship",
    lane: "deploy",
    title: "部署至生产",
    status: "queued",
    after: ["gate"],
    detail: "推送生产环境并验证健康检查。",
  },
  { id: "end", lane: "you", kind: "end", title: "流程完成", status: "queued", after: ["ship"] },
];

afterEach(cleanup);

describe("HandoffSwimlanes", () => {
  it("渲染标题、进度计数（仅统计 task 与 gate）、等待审批状态与全部泳道节点", () => {
    const ref = createRef<HTMLElement>();
    render(<HandoffSwimlanes ref={ref} title="发布账单精度修复" lanes={LANES} tasks={TASKS} />);

    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByText("发布账单精度修复")).toBeTruthy();
    // 6 个有效节点（5 task + 1 gate），4 个已完成
    expect(screen.getByText("4 / 6")).toBeTruthy();
    expect(screen.getByText("等待审批")).toBeTruthy();

    // 全部泳道按钮与任务节点均已渲染
    expect(screen.getByRole("button", { name: "开发，编写代码" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /修复账单舍入/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /批准生产部署/ })).toBeTruthy();
  });

  it("点击任务块打开详情浮层，展示耗时、上下游交接关系，并支持 Esc 关闭归还焦点", async () => {
    const onSelect = vi.fn<(task: SwimTask | null) => void>();
    render(<HandoffSwimlanes lanes={LANES} tasks={TASKS} onSelect={onSelect} />);

    const codeBtn = screen.getByRole("button", { name: /修复账单舍入/ });
    await userEvent.click(codeBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("修复账单舍入");
    expect(dialog.textContent).toContain("2m 40s");
    expect(dialog.textContent).toContain("规划");
    expect(dialog.textContent).toContain("评审");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "code" }));

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(codeBtn);
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it("点击审批门节点打开就地审批浮层，可点击批准与拒绝回调", async () => {
    const onApprove = vi.fn<(task: SwimTask) => void>();
    const onReject = vi.fn<(task: SwimTask) => void>();
    render(
      <HandoffSwimlanes lanes={LANES} tasks={TASKS} onApprove={onApprove} onReject={onReject} />,
    );

    await userEvent.click(screen.getByRole("button", { name: /批准生产部署/ }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("文档");
    expect(dialog.textContent).toContain("评审");
    expect(dialog.textContent).toContain("发布平台");

    await userEvent.click(screen.getByRole("button", { name: "批准" }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: "gate" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    // 再次打开测试拒绝回调
    await userEvent.click(screen.getByRole("button", { name: /批准生产部署/ }));
    await userEvent.click(await screen.findByRole("button", { name: "拒绝" }));
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ id: "gate" }));
  });

  it("点击泳道标签展示 2x2 统计网格（任务数、已完成、转入、转出）", async () => {
    render(<HandoffSwimlanes lanes={LANES} tasks={TASKS} />);

    await userEvent.click(screen.getByRole("button", { name: /开发.*编写代码/ }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("智能体");
    expect(dialog.textContent).toContain("修改计费逻辑并补充单测");
    expect(dialog.textContent).toContain("任务数");
    expect(dialog.textContent).toContain("转入交接");
    expect(dialog.textContent).toContain("转出交接");
  });

  it("容错处理：忽略无效泳道与循环依赖，不崩溃且正常渲染有效节点", () => {
    const cyclic: SwimTask[] = [
      { id: "a", lane: "planner", title: "步骤 A", status: "done", after: ["b"] },
      { id: "b", lane: "coder", title: "步骤 B", status: "active", after: ["a"] },
      { id: "ghost", lane: "not-exist", title: "幽灵节点", status: "queued" },
    ];
    render(<HandoffSwimlanes lanes={LANES} tasks={cyclic} />);

    expect(screen.getByRole("button", { name: /步骤 A/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /步骤 B/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /幽灵节点/ })).toBeNull();
    expect(screen.getByText("运行中")).toBeTruthy();
  });
});
